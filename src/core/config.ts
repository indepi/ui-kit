import { Core } from './core';

type AuthMode = 'classic' | 'firebase' | 'drul';

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId: string;
}

export interface Theme {
  logo: string;
  primary: string;
  secondary: string;
  accent: string;
  positive: string;
  negative: string;
  info: string;
  warning: string;
  title: string;
  favicon?: string;
}

const DEFAULT_THEME: Theme = {
  logo: 'logo',
  primary: '',
  secondary: '',
  accent: '',
  positive: '',
  negative: '',
  info: '',
  warning: '',
  title: '',
};

export type SupportedLocale = 'en-US' | 'es-AR' | 'es-ES' | 'pt-BR';

const DEFAULT_LOCALE = 'es-AR' as SupportedLocale;

export class Config {
  private core: Core;

  private backendURL: string;
  private publicURL: string | null;
  private locale: SupportedLocale;
  private authMode: AuthMode;
  private appMode: string;
  private testing: boolean;
  private firebaseConfig?: FirebaseConfig;
  private theme: Theme;
  private googleMapsAPIKey: string | null;
  private source: string | Record<string, any> = 'cfg/config.json';

  constructor(core: Core) {
    this.core = core;
    this.backendURL = '';
    this.publicURL = null;
    this.locale = DEFAULT_LOCALE;
    this.authMode = 'classic';
    this.appMode = 'default';
    this.theme = DEFAULT_THEME;
    this.testing = false;
    this.googleMapsAPIKey = null;
  }

  /**
   * Define de dónde se lee la configuración: una URL (por defecto 'cfg/config.json')
   * o directamente un objeto con el mismo formato.
   */
  setSource(source: string | Record<string, any>) {
    this.source = source;
  }

  async init() {
    await this.reload();
    console.info('config initialized');
  }

  async reload() {
    let config: Record<string, any>;
    if (typeof this.source === 'string') {
      console.debug(`loading config from ${this.source}...`);
      config = await (await fetch(this.source)).json();
    } else {
      config = this.source;
    }

    this.backendURL = config.BACKEND_URL;
    this.authMode = config.AUTH_MODE ?? 'classic';

    if (config.APP_MODE) {
      this.appMode = config.APP_MODE;
    }

    if (config.TESTING) {
      this.testing = config.TESTING;
    }

    if (config.LOCALE) {
      this.locale = config.LOCALE;
    }

    this.publicURL = config.PUBLIC_URL;

    if (config.GOOGLE_MAPS_API_KEY) {
      this.googleMapsAPIKey = config.GOOGLE_MAPS_API_KEY;
    }

    if (this.authMode == 'firebase') {
      const firebaseConfig = {
        apiKey: config.FIREBASE.API_KEY,
        authDomain: config.FIREBASE.AUTH_DOMAIN,
        projectId: config.FIREBASE.PROJECT_ID,
        storageBucket: config.FIREBASE.STORAGE_BUCKET,
        messagingSenderId: config.FIREBASE.MESSAGING_SENDER_ID,
        appId: config.FIREBASE.APP_ID,
        measurementId: config.FIREBASE.MEASUREMENT_ID,
      } as FirebaseConfig;

      this.firebaseConfig = firebaseConfig;
    }

    this.theme = config.THEME ?? DEFAULT_THEME;
  }

  getBackendURL() {
    return this.backendURL;
  }

  getAuthMode() {
    return this.authMode;
  }

  getAppMode() {
    return this.appMode;
  }

  isTesting() {
    return this.testing;
  }

  getLocale() {
    return this.locale;
  }

  getTheme(): Theme {
    return this.theme;
  }

  getFirebaseConfig() {
    return this.firebaseConfig;
  }

  getGoogleMapsAPIKey() {
    return this.googleMapsAPIKey;
  }

  getPublicURL() {
    if (this.publicURL) {
      return this.publicURL;
    } else {
      const windowsLocations = window.location;
      return windowsLocations.protocol + '//' + windowsLocations.host;
    }
  }
}
