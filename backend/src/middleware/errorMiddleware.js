import { env } from "../config/env.js";
import { apiResponse } from "../utils/apiResponse.js";

export const notFoundHandler = (req, _res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";

  res.status(statusCode).json(
    apiResponse({
      success: false,
      message,
      data:
        env.nodeEnv === "development"
          ? {
              stack: err.stack,
              details: err.details || null
            }
          : { details: err.details || null }
    })
  );
};
