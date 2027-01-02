export function sanitizarUsuario(usuario) {
  if (!usuario) return null;
  const { password: _omitido, ...usuarioSeguro } = usuario;
  return usuarioSeguro;
}
