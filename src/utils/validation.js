const crypto = require("crypto");

const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const CODE_LENGTH = 6;
const MAX_URL_LENGTH = 2048;
const ALIAS_REGEX = /^[A-Za-z0-9_-]{3,32}$/;
const RESERVED_CODES = new Set(["health", "api", "api-docs", "favicon.ico"]);

function validateUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return { valid: false, message: "Поле originalUrl є обов'язковим" };
  }

  const trimmed = rawUrl.trim();
  if (trimmed.length > MAX_URL_LENGTH) {
    return {
      valid: false,
      message: `Довжина URL не повинна перевищувати ${MAX_URL_LENGTH} символів`,
    };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, message: "Поле originalUrl має бути коректною URL-адресою" };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      valid: false,
      message: "Дозволені лише протоколи http:// або https://",
    };
  }

  return { valid: true, value: parsed.toString() };
}

function validateAlias(rawAlias) {
  if (rawAlias === undefined || rawAlias === null) {
    return { valid: true, value: null };
  }

  if (typeof rawAlias !== "string") {
    return { valid: false, message: "Поле alias має бути рядком" };
  }

  const trimmed = rawAlias.trim();
  if (!ALIAS_REGEX.test(trimmed)) {
    return {
      valid: false,
      message:
        "Поле alias повинно містити від 3 до 32 символів: латинські літери, цифри, '-' або '_'",
    };
  }

  if (RESERVED_CODES.has(trimmed.toLowerCase())) {
    return {
      valid: false,
      message: `Alias '${trimmed}' зарезервовано системою`,
    };
  }

  return { valid: true, value: trimmed };
}

function generateShortCode(length = CODE_LENGTH) {
  let result = "";
  for (let i = 0; i < length; i += 1) {
    result += ALPHABET[crypto.randomInt(0, ALPHABET.length)];
  }
  return result;
}

function formatLink(row, baseUrl) {
  const normalizedBase = (baseUrl || "http://localhost:8080").replace(/\/+$/, "");
  return {
    code: row.code,
    shortUrl: `${normalizedBase}/${row.code}`,
    originalUrl: row.original_url,
    clicks: row.clicks,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

module.exports = {
  ALIAS_REGEX,
  RESERVED_CODES,
  validateUrl,
  validateAlias,
  generateShortCode,
  formatLink,
};
