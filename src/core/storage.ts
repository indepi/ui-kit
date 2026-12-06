import { Core } from './core';
import AES from 'crypto-js/aes';
import ENC_UTF8 from 'crypto-js/enc-utf8';

export class Storage {
  private core: Core;
  private passphrase: string;

  constructor(core: Core) {
    this.core = core;
    this.passphrase =
      'quasar-kit-default-passphrase-change-me';
  }

  /** Cambia la clave con la que se cifran los datos locales. Hacelo antes de core.init(). */
  setPassphrase(passphrase: string) {
    this.passphrase = passphrase;
  }

  private encryptWithPassword(xSource: string, xPwd: string) {
    return AES.encrypt(xSource, xPwd).toString();
  }

  private decryptWithPassword(xEncryptedStr: string, xPwd: string) {
    const vDecryptedBytes = AES.decrypt(xEncryptedStr, xPwd);
    let vRes = null;
    try {
      vRes = vDecryptedBytes.toString(ENC_UTF8);
    } catch (vErr) {
      console.warn('unable to decrypt (wrong password?)', vErr);
    }

    return vRes;
  }

  async save(xKey: string, xValue: string) {
    const vEncryptedStr = this.encryptWithPassword(xValue, this.passphrase);
    localStorage.setItem(xKey, vEncryptedStr);
  }

  async load(xKey: string) {
    const vEncrytedStr: string | null = localStorage.getItem(xKey);
    if (vEncrytedStr) {
      const vRes = this.decryptWithPassword(vEncrytedStr, this.passphrase);
      return vRes;
    }

    return null;
  }

  async saveToSecured(key: string, value: string) {
    const encryptedStr = this.encryptWithPassword(value, this.passphrase);
    this.core.cookies.set(key, encryptedStr, 50);
  }

  async loadFromSecured(key: string) {
    const encrytedStr: string | null = this.core.cookies.get(key);
    if (encrytedStr) {
      const r = this.decryptWithPassword(encrytedStr, this.passphrase);
      return r;
    }

    return undefined;
  }
}
