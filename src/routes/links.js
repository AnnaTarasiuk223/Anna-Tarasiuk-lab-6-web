const express = require("express");
const { db } = require("../db");
const { ApiError } = require("../middleware/errorHandler");
const {
  validateUrl,
  validateAlias,
  generateShortCode,
  formatLink,
} = require("../utils/validation");

const router = express.Router();
const MAX_COLLISION_RETRIES = 5;

function getBaseUrl(req) {
  return process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
}

router.post("/", async (req, res) => {
  const { originalUrl, alias } = req.body || {};

  const urlCheck = validateUrl(originalUrl);
  if (!urlCheck.valid) {
    throw new ApiError(400, "VALIDATION_ERROR", urlCheck.message);
  }

  const aliasCheck = validateAlias(alias);
  if (!aliasCheck.valid) {
    throw new ApiError(400, "VALIDATION_ERROR", aliasCheck.message);
  }

  const baseUrl = getBaseUrl(req);

  if (aliasCheck.value) {
    try {
      const created = await db.one(
        `INSERT INTO links (code, original_url)
         VALUES ($1, $2)
         RETURNING code, original_url, clicks, created_at`,
        [aliasCheck.value, urlCheck.value]
      );
      return res
        .status(201)
        .location(`/api/links/${created.code}`)
        .json(formatLink(created, baseUrl));
    } catch (err) {
      if (err.code === "23505") {
        throw new ApiError(
          409,
          "ALIAS_CONFLICT",
          "Запропонований alias уже використовується"
        );
      }
      throw err;
    }
  }

  for (let attempt = 0; attempt < MAX_COLLISION_RETRIES; attempt += 1) {
    const code = generateShortCode();
    try {
      const created = await db.one(
        `INSERT INTO links (code, original_url)
         VALUES ($1, $2)
         RETURNING code, original_url, clicks, created_at`,
        [code, urlCheck.value]
      );
      return res
        .status(201)
        .location(`/api/links/${created.code}`)
        .json(formatLink(created, baseUrl));
    } catch (err) {
      if (err.code === "23505") {
        continue;
      }
      throw err;
    }
  }

  throw new ApiError(
    500,
    "CODE_GENERATION_FAILED",
    "Не вдалося згенерувати унікальний короткий код"
  );
});

router.get("/", async (req, res) => {
  const rows = await db.any(
    `SELECT code, original_url, clicks, created_at
     FROM links
     ORDER BY created_at DESC`
  );
  const baseUrl = getBaseUrl(req);
  res.status(200).json(rows.map((row) => formatLink(row, baseUrl)));
});

router.get("/:code", async (req, res) => {
  const row = await db.oneOrNone(
    `SELECT code, original_url, clicks, created_at
     FROM links
     WHERE code = $1`,
    [req.params.code]
  );

  if (!row) {
    throw new ApiError(404, "NOT_FOUND", "Коротке посилання не знайдено");
  }

  res.status(200).json(formatLink(row, getBaseUrl(req)));
});

router.patch("/:code", async (req, res) => {
  const { originalUrl } = req.body || {};
  const urlCheck = validateUrl(originalUrl);
  if (!urlCheck.valid) {
    throw new ApiError(400, "VALIDATION_ERROR", urlCheck.message);
  }

  const updated = await db.oneOrNone(
    `UPDATE links
     SET original_url = $1
     WHERE code = $2
     RETURNING code, original_url, clicks, created_at`,
    [urlCheck.value, req.params.code]
  );

  if (!updated) {
    throw new ApiError(404, "NOT_FOUND", "Коротке посилання не знайдено");
  }

  res.status(200).json(formatLink(updated, getBaseUrl(req)));
});

router.delete("/:code", async (req, res) => {
  const deleted = await db.oneOrNone(
    `DELETE FROM links
     WHERE code = $1
     RETURNING code`,
    [req.params.code]
  );

  if (!deleted) {
    throw new ApiError(404, "NOT_FOUND", "Коротке посилання не знайдено");
  }

  res.status(204).send();
});

module.exports = router;
