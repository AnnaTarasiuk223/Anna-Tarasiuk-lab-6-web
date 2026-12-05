class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function jsonSyntaxErrorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      error: "Некоректний формат JSON у тілі запиту",
      code: "INVALID_JSON",
    });
  }
  return next(err);
}

function notFoundHandler(req, res) {
  res.status(404).json({
    error: "Маршрут не знайдено",
    code: "NOT_FOUND",
  });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof ApiError) {
    const payload = {
      error: err.message,
      code: err.code,
    };
    if (err.details && err.details.length > 0) {
      payload.details = err.details;
    }
    return res.status(err.status).json(payload);
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({
    error: "Внутрішня помилка сервера",
    code: "INTERNAL_ERROR",
  });
}

module.exports = {
  ApiError,
  jsonSyntaxErrorHandler,
  notFoundHandler,
  errorHandler,
};
