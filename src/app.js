const fs = require("fs");
const path = require("path");
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yaml");

const { db } = require("./db");
const linksRouter = require("./routes/links");
const redirectRouter = require("./routes/redirect");
const {
  jsonSyntaxErrorHandler,
  notFoundHandler,
  errorHandler,
} = require("./middleware/errorHandler");

const app = express();

const openapiPath = path.join(__dirname, "..", "openapi.yaml");
const openapiDocument = YAML.parse(fs.readFileSync(openapiPath, "utf8"));

app.use(express.json());
app.use(jsonSyntaxErrorHandler);

app.get("/health", async (req, res) => {
  try {
    await db.one("SELECT 1 AS ok");
    return res.status(200).json({ status: "ok", database: "connected" });
  } catch {
    return res.status(503).json({ status: "error", database: "disconnected" });
  }
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapiDocument));
app.use("/api/links", linksRouter);
app.use("/", redirectRouter);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
