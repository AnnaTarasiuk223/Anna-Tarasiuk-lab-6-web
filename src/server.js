require("dotenv").config();

const app = require("./app");
const { pgp } = require("./db");

const PORT = Number(process.env.PORT) || 8080;

const server = app.listen(PORT, () => {
  console.log(`URL Shortener server running on port ${PORT}`);
  console.log(`Swagger UI available at http://localhost:${PORT}/api-docs`);
});

async function shutdown(signal) {
  console.log(`Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    pgp.end();
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
