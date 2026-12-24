export class AppError extends Error {
  constructor(
    mensaje,
    statusCode = 500,
    code = "INTERNAL_ERROR",
    details = null,
  ) {
    super(mensaje);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
