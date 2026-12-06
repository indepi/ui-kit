import { createI18n } from 'vue-i18n';
import messages from './messages';

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * i18n propio del kit. Se usa mientras la app no registre el suyo con
 * `installQuasarKit(app, { i18n })`.
 */
const ownI18n = createI18n({
  locale: 'es-AR',
  fallbackLocale: 'es-AR',
  legacy: false,
  messages: messages as any,
});

let hostI18n: any = null;

const isObject = (v: unknown): v is Record<string, any> =>
  !!v && typeof v === 'object' && !Array.isArray(v);

/** Mezcla `base` con `override`; en caso de conflicto gana `override`. */
function deepMerge(base: any, override: any): any {
  const out = { ...base };
  for (const k of Object.keys(override ?? {})) {
    out[k] =
      isObject(out[k]) && isObject(override[k])
        ? deepMerge(out[k], override[k])
        : override[k];
  }
  return out;
}

/**
 * Registra el i18n de la app anfitriona: le agrega los mensajes del kit
 * (sin pisar los que la app ya tenga) y pasa a usarlo para traducir.
 */
export function setHostI18n(i18n: any) {
  hostI18n = i18n;
  for (const [locale, kitMessages] of Object.entries(messages)) {
    const existing = i18n.global.getLocaleMessage(locale) ?? {};
    i18n.global.setLocaleMessage(locale, deepMerge(kitMessages, existing));
  }
}

const active = () => hostI18n ?? ownI18n;

/** Fachada con la misma forma que `i18n.global.t` de vue-i18n, resuelta en cada llamada. */
export const i18n = {
  global: {
    t: (...args: any[]) => (active().global.t as any)(...args),
  },
  get instance() {
    return active();
  },
};

export { ownI18n, messages };
