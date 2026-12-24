export function validar(esquemas = {}) {
  return (req, _res, next) => {
    const validado = {
      body: req.body,
      params: req.params,
      query: req.query,
    };

    if (esquemas.body) {
      validado.body = esquemas.body.parse(req.body);
    }

    if (esquemas.params) {
      validado.params = esquemas.params.parse(req.params);
    }

    if (esquemas.query) {
      validado.query = esquemas.query.parse(req.query);
    }

    req.validated = validado;
    next();
  };
}
