import { AppError } from "../utils/app-error.js";

export function autorizarRoles(...rolesPermitidos) {
  return (req, _res, next) => {
    if (!req.user || !rolesPermitidos.includes(req.user.rol)) {
      throw new AppError(
        "No tienes permisos para realizar esta acción",
        403,
        "FORBIDDEN",
      );
    }
    next();
  };
}
