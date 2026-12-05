const pgPromise = require("pg-promise");

const pgp = pgPromise();

const connectionString =
  process.env.DATABASE_URL ||
  `postgres://${process.env.POSTGRES_USER || "shortener"}:${
    process.env.POSTGRES_PASSWORD || "shortener"
  }@${process.env.POSTGRES_HOST || "db"}:${process.env.POSTGRES_PORT || 5432}/${
    process.env.POSTGRES_DB || "url_shortener"
  }`;

const db = pgp(connectionString);

module.exports = { db, pgp };
