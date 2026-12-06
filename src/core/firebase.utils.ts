import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { initializeApp } from 'firebase/app';
import { Capacitor } from '@capacitor/core';
import { FirebaseConfig } from './config';
import {
  initializeAuth,
  indexedDBLocalPersistence,
  getAuth,
} from 'firebase/auth';

export class FirebaseUtils {
  async init(config: FirebaseConfig) {
    console.debug('initializing firebase', config);

    const fbApp = initializeApp(config);

    let auth = null;

    if (Capacitor.isNativePlatform()) {
      auth = initializeAuth(fbApp, {
        persistence: [indexedDBLocalPersistence],
      });
    } else {
      auth = getAuth();
    }

    // Esperamos a que carge los datos de usuario
    await auth.authStateReady();
  }

  async resetPassword(email: string) {
    return await FirebaseAuthentication.sendPasswordResetEmail({
      email,
    });
  }

  async signInWithEmail(email: string, password: string) {
    const r = await FirebaseAuthentication.signInWithEmailAndPassword({
      email,
      password,
    });

    return r.user;
  }

  async signInWithGoogle() {
    const r = await FirebaseAuthentication.signInWithGoogle();
    return r.user;
  }

  async signInWithApple() {
    const r = await FirebaseAuthentication.signInWithApple();
    return r.user;
  }

  async signOut() {
    console.debug('firebase sign out');
    await FirebaseAuthentication.signOut();
  }

  async deleteUser() {
    await FirebaseAuthentication.deleteUser();
  }

  async registerWithGoogle() {
    const r = await FirebaseAuthentication.signInWithGoogle();

    // Cerramos la sesión... sólo nos interesaba el mail!
    await this.signOut();

    if (r) {
      return r.user;
    }
  }

  async getCurrentUser() {
    const r = await FirebaseAuthentication.getCurrentUser();

    if (r.user) {
      const accessToken = await FirebaseAuthentication.getIdToken();
      return { token: accessToken.token, user: r.user };
    }

    return null;
  }
}
