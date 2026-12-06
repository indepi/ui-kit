import type { App } from 'vue';
import { core } from './core/core';
import globals from './core/globals';
import type { Router } from 'vue-router';
import type { Core } from './core/core';
import { ownI18n, setHostI18n } from './i18n';

export interface QuasarKitOptions {
  /** i18n (vue-i18n, modo composition) de la app. Si falta, el kit instala el suyo. */
  i18n?: unknown;
  /** Router de la app (lo usa el API para redirigir ante 401/403). */
  router?: Router;
  /** Rutas de redirección ante errores de sesión/permisos. */
  routes?: Partial<typeof globals.routes>;
  /** Origen de la configuración: URL (por defecto 'cfg/config.json') u objeto. */
  config?: string | Record<string, unknown>;
  /** URL de version.json; null para no leerlo. */
  versionUrl?: string | null;
  /** Clave de cifrado del almacenamiento local. */
  storagePassphrase?: string;
  /** Apaga console.* en producción. */
  silenceConsoleInProduction?: boolean;
  /** Reemplazos de los plugins de negocio (errores, monedas, headers, rutas). */
  plugins?: Partial<
    Pick<Core, 'errorsPlugin' | 'moneyPlugin' | 'httpHeadersPlugin' | 'routesPlugin'>
  >;
}

/**
 * Conecta el kit con la app. Llamar desde un boot file de Quasar (o antes de `app.mount`).
 * No arranca nada: luego se invoca `core.init()` cuando la app esté lista.
 */
export function installQuasarKit(app: App, options: QuasarKitOptions = {}) {
  if (options.i18n) {
    setHostI18n(options.i18n);
  } else {
    app.use(ownI18n);
  }

  if (options.router) globals.router = options.router;
  if (options.routes) Object.assign(globals.routes, options.routes);
  if (options.config) core.config.setSource(options.config);
  if (options.versionUrl !== undefined) core.versionUrl = options.versionUrl;
  if (options.storagePassphrase) core.storage.setPassphrase(options.storagePassphrase);
  if (options.plugins) Object.assign(core, options.plugins);

  if (options.silenceConsoleInProduction && process.env.NODE_ENV === 'production') {
    for (const m of ['log', 'warn', 'error', 'info', 'debug'] as const) {
      console[m] = () => {};
    }
  }

  app.config.globalProperties.$core = core;
  return core;
}

