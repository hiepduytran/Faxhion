class AppError extends Error {
  statusCode: number;
  error: string;
  isOperational: boolean;

  constructor(statusCode: number, message: string, error = "Error") {
    super(message);
    this.statusCode = statusCode;
    this.error = error;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = { AppError };
