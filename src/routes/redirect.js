const express = require("express");
const { db } = require("../db");
const { ApiError } = require("../middleware/errorHandler");
const { ALIAS_REGEX } = require("../utils/validation");

const router = express.Router();

router.get("/:code", async (req, res, next) => {
  const { code } = req.params;
  if (!ALIAS_REGEX.test(code)) {
    return next();
  }

  const row = await db.oneOrNone(
    `UPDATE links
     SET clicks = clicks + 1
     WHERE code = $1
     RETURNING original_url`,
    [code]
  );

  if (!row) {
    throw new ApiError(404, "NOT_FOUND", "Коротке посилання не знайдено");
  }

  return res.redirect(302, row.original_url);
});

module.exports = router;
