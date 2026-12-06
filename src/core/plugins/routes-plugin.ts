export class RoutesPlugin {
  async adjustRoute(route: string): Promise<string | null> {
    // En función del tipo de un parámetro de ENV?/QUERY la app puede actuar al inicio de diferentes maneras
    // Por ejemplo, si quiero una modalidad (T2) con un único tenant:
    // - al ingresar, se determina los tenants del usuario
    // - si tiene un tenant, se va al home del mismo
    // - si no tiene un tenant se crea uno con el nombre por defecto, se crea uno de tipo T2, se va al home del mismo
    return null;
  }
}
