import {
  Dialog,
  Loading,
  LoadingBar,
  Notify,
  QDialog,
  QDialogOptions,
  QLoadingShowOptions,
  QNotifyCreateOptions,
  Screen,
  date,
  setCssVar,
} from 'quasar';
import { Platform } from 'quasar';
import { StatusBar } from '@capacitor/status-bar';
import { Browser } from '@capacitor/browser';
import { Core } from './core';
import ConfirmDialog from '../components/ConfirmDialog.vue';
import { Theme } from './config';
import { Capacitor } from '@capacitor/core';
import { EdgeToEdge } from '@capawesome/capacitor-android-edge-to-edge-support';

import { i18n } from '../i18n/index';
const $t = i18n.global.t;

export class UI {
  private core: Core;
  private dialogs: QDialog[];
  private outlinedInputs: boolean;

  constructor(core: Core) {
    this.core = core;
    this.dialogs = [];
    this.outlinedInputs = false;
  }

  async init() {
    this.initLoadingBar();
    this.applyDefaultTheme();
    this.setLocale();

    console.info('ui initialized');
  }

  private setLocale() {
    //globals.i18n?.global.locale.value = this.core.config.getLocale();
  }

  private initLoadingBar() {
    const backendURL = this.core.config.getBackendURL();
    // Configuración de la barra de carga
    LoadingBar.setDefaults({
      color: 'secondary',
      hijackFilter(url: string) {
        // Sólo se muestra la barra de carga cuando se consume algo de la API!
        return false; //url.startsWith(backendURL);
      },
    });
  }

  startLoading(msg?: string) {
    const params = {
      message: msg,
    } as QLoadingShowOptions;
    Loading.show(params);
  }

  stopLoading() {
    Loading.hide();
  }

  pushDialog(dialog: QDialog) {
    this.dialogs.push(dialog);
  }

  popDialog() {
    this.dialogs.pop();
  }

  dialogVisible() {
    return this.dialogs.length > 0;
  }

  closeAllDialogs() {
    this.dialogs.forEach((d) => {
      d.hide();
    });
  }

  closeCurrentDialog() {
    const d = this.dialogs.pop();
    d?.hide();
  }

  showDialog(dialogSpec: QDialogOptions) {
    return Dialog.create(dialogSpec);
  }

  confirm(title: string, details: string, icon: string) {
    return this.showDialog({
      component: ConfirmDialog,
      componentProps: {
        title: title,
        details: details,
        icon: icon,
      },
    }).onOk(() => {
      this.closeCurrentDialog();
    });
  }

  confirmByQuestion(title: string, details: string, question: string) {
    return this.showDialog({
      component: ConfirmDialog,
      componentProps: {
        title: title,
        details: details,
        question: question,
        questionHint: $t('toConfirmWrite') + ': ' + question,
      },
    }).onOk(() => {
      this.closeCurrentDialog();
    });
  }

  async showLoadingFeedbackFor(f: () => unknown, msg?: string) {
    this.startLoading(msg);

    try {
      const r = await f();
      return r;
    } catch (e) {
      this.notifyError('' + e);
    } finally {
      this.stopLoading();
    }
  }

  notifySuccess(msg: string, details?: string) {
    const params = {
      progress: true,
      message: msg,
      color: 'positive',
      icon: 'check',
      caption: details,
      position: Screen.gt.sm ? 'bottom-left' : 'top',
    } as QNotifyCreateOptions;

    Notify.create(params);
  }

  hideSplashScreen() {
    const splash = document.getElementById('splash-screen');
    if (splash) {
      splash.classList.add('hide');
      setTimeout(() => splash.remove(), 400);
    }
  }

  updateSplashScreenStatus(status: string) {
    const splashStatus = document.getElementById('splash-screen-status');
    if (splashStatus) {
      splashStatus.innerHTML = status;
    }
  }

  notifyError(msg: string, details?: string) {
    const translatedMsg = this.core.errorsPlugin.translate(msg);
    const params = {
      progress: true,
      message: translatedMsg,
      color: 'negative',
      icon: 'error',
      caption: details,
      position: Screen.gt.sm ? 'bottom-left' : 'top',
    } as QNotifyCreateOptions;

    Notify.create(params);
  }

  useOutlinedInputs() {
    return this.outlinedInputs;
  }

  applyTheme(theme: Theme) {
    setCssVar('primary', theme.primary);
    setCssVar('secondary', theme.secondary);
    setCssVar('accent', theme.accent);
    setCssVar('positive', theme.positive);
    setCssVar('negative', theme.negative);
    setCssVar('info', theme.info);
    setCssVar('warning', theme.warning);

    if (theme.favicon) {
      this.changeFavicon(theme.favicon);
    }

    this.changePageTitle(theme.title);

    if (
      Capacitor.getPlatform() === 'android' ||
      Capacitor.getPlatform() === 'ios'
    ) {
      const isStatusBarPluginAvailable =
        Capacitor.isPluginAvailable('StatusBar');

      if (isStatusBarPluginAvailable && theme.primary != '') {
        StatusBar.setBackgroundColor({ color: theme.primary });
      }

      const isEdgeToEdgePluginAvailable =
        Capacitor.isPluginAvailable('EdgeToEdge');
      if (isEdgeToEdgePluginAvailable && theme.primary != '') {
        EdgeToEdge.setBackgroundColor({ color: theme.primary });
      }
    }
  }

  async openPage(url: string) {
    if (this.isMobilePlatform()) {
      await Browser.open({ url: url });
    } else {
      window.open(url);
    }
    //
  }

  isMobilePlatform(): boolean {
    return Platform.is.ios || Platform.is.android;
  }

  isIOS(): boolean {
    return Platform.is.ios;
  }

  isSmallScreen(): boolean {
    return !Screen.gt.sm;
  }

  applyDefaultTheme() {
    const theme = this.core.config.getTheme();
    if (theme) {
      this.applyTheme(theme);
    }
  }

  changePageTitle(title: string) {
    document.title = title;
  }

  changeFavicon(name: string) {
    // Ajusta todos los hrefs!
    const vFavicon = document.getElementById('favicon');
    const vFavicon128 = document.getElementById('favicon128');
    const vFavicon96 = document.getElementById('favicon96');
    const vFavicon32 = document.getElementById('favicon32');
    const vFavicon16 = document.getElementById('favicon16');

    const vFaviconNamePrefix = 'icons/' + name + '/favicon';

    if (vFavicon) {
      (vFavicon as HTMLLinkElement).href = vFaviconNamePrefix + '.ico';
      (vFavicon128 as HTMLLinkElement).href =
        vFaviconNamePrefix + '-128x128.png';
      (vFavicon96 as HTMLLinkElement).href = vFaviconNamePrefix + '-96x96.png';
      (vFavicon32 as HTMLLinkElement).href = vFaviconNamePrefix + '-32x32.png';
      (vFavicon16 as HTMLLinkElement).href = vFaviconNamePrefix + '-16x16.png';
    }
  }

  formatDate(d: Date) {
    return date.formatDate(d, 'DD/MM/YYYY');
  }

  formatDateHour(d: Date) {
    return date.formatDate(d, 'DD/MM/YYYY HH:mm');
  }

  formatMoney(value: string | number, symbol: string = ''): string {
    const number = typeof value === 'string' ? parseFloat(value) : value;

    if (isNaN(number)) {
      return symbol ? `${symbol} 0,00` : '0,00';
    }

    const formatted = number
      .toFixed(2) // dos decimales
      .replace('.', ',') // cambia punto decimal por coma
      .replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // separador de miles

    return symbol ? `${symbol} ${formatted}` : formatted;
  }
}
