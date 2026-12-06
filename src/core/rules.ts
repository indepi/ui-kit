import { i18n } from '../i18n/index';

const t = i18n.global.t;

const EMAIL_PATTERN =
  /^(?=[a-zA-Z0-9@._%+-]{6,254}$)[a-zA-Z0-9._%+-]{1,64}@(?:[a-zA-Z0-9-]{1,63}\.){1,8}[a-zA-Z]{2,63}$/;

const CUIT_PATTERN = /^(20|23|27|30|33)([0-9]{9}|-[0-9]{8}-[0-9]{1})$/g;

const PHONE_PATTERN = /^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s\./0-9]*$/g;

export class Rules {
  isValidEmail(email: string) {
    return EMAIL_PATTERN.test(email);
  }

  email(email: string) {
    return EMAIL_PATTERN.test(email) || t('invalidEmail');
  }
  isValidURL(url: string) {
    try {
      const parsedURL = new URL(url);
      return (
        (parsedURL.protocol === 'http:' || parsedURL.protocol === 'https:') &&
        !!parsedURL.hostname
      );
    } catch {
      return false;
    }
  }
  url(url: string) {
    return this.isValidURL(url) || t('invalidURL');
  }
  phone(phone: string) {
    return PHONE_PATTERN.test(phone) || t('invalidPhoneNumber');
  }
  CUIT(cuit: string) {
    return CUIT_PATTERN.test(cuit) || t('invalidCUIT');
  }
  required(value: string) {
    return !!value || t('required');
  }

  validateEmail(email: string) {
    return EMAIL_PATTERN.test(email);
  }

  validateURL(url: string) {
    return this.isValidURL(url);
  }

  validatePhoneNumber(phone: string) {
    return PHONE_PATTERN.test(phone);
  }
}
