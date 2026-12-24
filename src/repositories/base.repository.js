export function crearRepositorioBase(almacen, nombreArchivo) {
  return {
    async listarTodos() {
      return almacen.leer(nombreArchivo);
    },

    async buscarPorId(id) {
      const registros = await almacen.leer(nombreArchivo);
      return registros.find((item) => item.id === id) ?? null;
    },

    async crear(registro) {
      return almacen.actualizar(nombreArchivo, (registros) => {
        registros.push(registro);
        return registro;
      });
    },

    async actualizar(id, cambios) {
      return almacen.actualizar(nombreArchivo, (registros) => {
        const indice = registros.findIndex((item) => item.id === id);
        if (indice === -1) return null;

        registros[indice] = { ...registros[indice], ...cambios };
        return registros[indice];
      });
    },

    async eliminar(id) {
      return almacen.actualizar(nombreArchivo, (registros) => {
        const indice = registros.findIndex((item) => item.id === id);
        if (indice === -1) return false;

        registros.splice(indice, 1);
        return true;
      });
    },
  };
}
