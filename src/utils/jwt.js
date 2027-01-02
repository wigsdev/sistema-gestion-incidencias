import jwt from "jsonwebtoken";

export function firmarToken(payload, { secret, expiresIn }) {
  return jwt.sign(payload, secret, { expiresIn });
}

export function verificarToken(token, secret) {
  return jwt.verify(token, secret);
}
