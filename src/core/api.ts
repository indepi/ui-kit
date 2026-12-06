import { Core } from './core';
import axios, { AxiosRequestConfig } from 'axios';
import globals from './globals';
//import { i18n } from '../i18n/index';
//const t = i18n.global.t;

export class API {
  private core: Core;

  constructor(core: Core) {
    this.core = core;

    // Configuramos la intercepción de errores por defecto así nos evitamos poner catchs por todos lados
    axios.interceptors.response.use(
      (r) => r,
      async (e) => {
        if (e.response?.status === 403) {
          console.warn('forbidden resource during API call');
          globals.router?.push(globals.routes.forbidden);
        } else if (e.response?.status === 401) {
          // Al invocar a la API nos encontramos con un error 401 (Unauthorized), por lo que indefectiblemente tenemos que ir a /auth
          console.warn('invalid session during API call');
          this.core.ui.closeAllDialogs();

          const check = await this.core.auth.check(); // Pero antes intentamos recuperar la sesión e ir a /home

          if (check) {
            globals.router?.push(globals.routes.home);
          } else {
            globals.router?.push(globals.routes.auth);
          }
        } else if (e.config?.rawErrors) {
          return Promise.reject(e.response?.data ?? e);
        } else {
          return Promise.reject(e.response.data.message);
        }
      },
    );

    // Ver https://medium.com/@vladkens/automatic-parsing-of-date-strings-in-rest-protocol-with-typescript-cf43554bd157
    axios.interceptors.response.use((rep) => {
      this.core.dateUtils.processJSONDates(rep.data);
      return rep;
    });
  }

  /**
   * Realiza una invocación de tipo GET al backend
   */
  async get(path: string) {
    await this.authCheck();

    const url = this.core.config.getBackendURL() + path;

    const headers = this.buildHeaders();

    const r = await axios.get(url, {
      headers,
    });

    return r.data;
  }

  async getWithoutAuthCheck(path: string) {
    const url = this.core.config.getBackendURL() + path;

    const headers = this.buildHeaders();

    const r = await axios.get(url, {
      headers,
    });

    return r.data;
  }

  /**
   * Realiza una invocación de tipo POST al backend
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async post(path: string, params: any, rawErrors = false) {
    await this.authCheck();
    const url = this.core.config.getBackendURL() + path;

    const headers = this.buildHeaders();

    const r = await axios.post(url, params, {
      headers,
      rawErrors,
    } as AxiosRequestConfig);

    return r.data;
  }

  /**
   * Realiza una invocación de tipo PATCH al backend
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async patch(path: string, params: any) {
    await this.authCheck();
    const url = this.core.config.getBackendURL() + path;

    const headers = this.buildHeaders();

    const r = await axios.patch(url, params, {
      headers,
    });

    return r.data;
  }

  /**
   * Realiza una invocación de tipo DELETE al backend
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async delete(path: string) {
    await this.authCheck();
    const url = this.core.config.getBackendURL() + path;

    const headers = this.buildHeaders();

    const r = await axios.delete(url, {
      headers,
    });

    return r.data;
  }

  /**
   * Realiza una invocación de tipo PUT al backend
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async put(path: string, params: any) {
    await this.authCheck();
    const url = this.core.config.getBackendURL() + path;
    const headers = this.buildHeaders();

    const r = await axios.put(url, params, {
      headers,
    });

    return r.data;
  }

  async upload(
    path: string,
    file: File,
    description: string,
    tags: string,
    entityId: string,
    entityType: string,
  ) {
    await this.authCheck();

    const formData = new FormData();
    formData.append('file', file);
    formData.append('description', description);
    formData.append('tags', tags);
    formData.append('entityId', entityId);
    formData.append('entityType', entityType);

    const url = this.core.config.getBackendURL() + path;
    const headers = this.buildUploadHeaders();

    const r = await axios.post(url, formData, {
      headers,
    });

    return r.data;
  }

  private async authCheck() {
    await this.core.auth.check();
  }

  private buildHeaders() {
    let jwt = undefined;
    let sid = undefined;

    if (this.core.auth.getCurrentUser() != null) {
      jwt = this.core.auth.getCurrentUser()?.accessToken;
      sid = this.core.auth.getCurrentUser()?.uid;
    }

    let contentType = 'application/json';

    if (this.core.config.getAuthMode() == 'drul') {
      contentType = 'application/x-www-form-urlencoded';
    }

    let headers = {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache, no-store',
      sid,
      Authorization: 'Bearer ' + jwt,
    };

    const extraHeaders = this.core.httpHeadersPlugin.getHeaders();
    if (extraHeaders != null) {
      headers = { ...headers, ...extraHeaders };
    }

    return headers;
  }

  private buildUploadHeaders() {
    let jwt = undefined;
    let sid = undefined;

    if (this.core.auth.getCurrentUser() != null) {
      jwt = this.core.auth.getCurrentUser()?.accessToken;
      sid = this.core.auth.getCurrentUser()?.uid;
    }

    let headers = {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cache-Control': 'no-cache, no-store',
      sid,
      Authorization: 'Bearer ' + jwt,
    };

    const extraHeaders = this.core.httpHeadersPlugin.getHeaders();
    if (extraHeaders != null) {
      headers = { ...headers, ...extraHeaders };
    }

    return headers;
  }
}
