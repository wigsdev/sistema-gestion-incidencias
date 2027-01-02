export function crearControladorAuth(servicioAuth) {
  return {
    async registrar(req, res) {
      const usuario = await servicioAuth.registrar(req.validated.body);
      res.status(201).json({ success: true, data: usuario });
    },

    async iniciarSesion(req, res) {
      const resultado = await servicioAuth.iniciarSesion(req.validated.body);
      res.status(200).json({ success: true, data: resultado });
    },

    perfil(req, res) {
      res.status(200).json({ success: true, data: req.user });
    },
  };
}
