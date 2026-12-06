import { API } from './api';
import { Auth } from './auth';
import { Config } from './config';
import { Cookies } from './cookies';
import { DateUtils } from './date.utils';
import { GeoUtils } from './geo.utils';
import { ErrorsPlugin } from './plugins/errors-plugin';
import { HttpHeadersPlugin } from './plugins/http-headers-plugin';
import { MoneyPlugin } from './plugins/money-plugin';
import { RoutesPlugin } from './plugins/routes-plugin';
import { Rules } from './rules';
import { Storage } from './storage';
import { UI } from './ui';

import { i18n } from '../i18n/index';

const $t = i18n.global.t;

interface VersionInfo {
  version: string;
  build: string;
}

export class Core {
  config: Config;
  auth: Auth;
  api: API;
  storage: Storage;
  cookies: Cookies;
  rules: Rules;
  ui: UI;
  dateUtils: DateUtils;
  geoUtils: GeoUtils;
  errorsPlugin: ErrorsPlugin;
  moneyPlugin: MoneyPlugin;
  httpHeadersPlugin: HttpHeadersPlugin;
  routesPlugin: RoutesPlugin;

  versionInfo: VersionInfo | null;
  /** URL de version.json; null para no leerlo. */
  versionUrl: string | null = '/version.json';

  private initialized: boolean;
  private globals: Map<string, unknown>;

  constructor() {
    this.initialized = false;
    this.storage = new Storage(this);
    this.cookies = new Cookies(this);
    this.auth = new Auth(this);
    this.config = new Config(this);
    this.api = new API(this);
    this.rules = new Rules();
    this.ui = new UI(this);
    this.dateUtils = new DateUtils();
    this.geoUtils = new GeoUtils();

    this.errorsPlugin = new ErrorsPlugin();
    this.moneyPlugin = new MoneyPlugin();
    this.httpHeadersPlugin = new HttpHeadersPlugin();
    this.routesPlugin = new RoutesPlugin();

    this.globals = new Map();
    this.versionInfo = null;
  }

  setGlobalObject(key: string, value: unknown) {
    this.globals.set(key, value);
  }

  getGlobalObject(key: string) {
    return this.globals.get(key);
  }

  clearGlobalObjects() {
    this.globals = new Map();
  }

  getVersion() {
    return this.versionInfo?.version;
  }

  async init() {
    if (!this.initialized) {
      console.info('=== starting app ===');

      this.ui.updateSplashScreenStatus($t('startingApp'));

      await this.ui.init();

      this.ui.updateSplashScreenStatus($t('initializingConfig'));
      await this.config.init();
      if (this.versionUrl) {
        this.versionInfo = await fetch(this.versionUrl)
          .then((r) => r.json())
          .catch(() => null);
      }

      this.ui.updateSplashScreenStatus($t('initializingAuth'));
      await this.auth.init();

      this.ui.updateSplashScreenStatus($t('initializingPlugins'));
      await this.moneyPlugin.init();

      this.ui.updateSplashScreenStatus($t('appReady'));

      console.info('====================');
      this.initialized = true;
      this.ui.hideSplashScreen();
    }
  }
}

export const core = new Core();
