import { Core } from './core';

export class Cookies {
  private core: Core;

  constructor(core: Core) {
    this.core = core;
  }

  get(key: string): string | null {
    const name = key + '=';
    const documentCookies = document.cookie.split(';');

    for (let i = 0; i < documentCookies.length; i++) {
      let c = documentCookies[i];
      while (c.charAt(0) == ' ') {
        c = c.substring(1);
      }
      if (c.indexOf(name) == 0) {
        return c.substring(name.length, c.length);
      }
    }

    return null;
  }

  set(key: string, value: string, expirationDays = 5) {
    const d = new Date();
    d.setTime(d.getTime() + expirationDays * 24 * 60 * 60 * 1000);

    const expires = 'expires=' + d.toUTCString();
    document.cookie =
      key + '=' + value + ';' + expires + ';path=/;SameSite=Strict;';
  }
}
