import { Core } from './core';
import { FirebaseUtils } from './firebase.utils';

interface User {
  id: string;
  uid: string;
  name: string | null;
  description: string | null;
  image?: string | null;
  accessToken: string | null;
  refreshToken: string | null;
}

export class Auth {
  private currentUser?: User | null;
  private users: Array<User> = [];

  private core: Core;

  private firebaseUtils: FirebaseUtils;

  constructor(core: Core) {
    this.core = core;
    this.firebaseUtils = new FirebaseUtils();
  }

  async init() {
    await this.load();
    if (this.core.config.getAuthMode() == 'firebase') {
      await this.initFirebase();
    }
    console.info('auth initialized');
  }

  getCurrentUser() {
    return this.currentUser;
  }

  addUser(user: User) {
    // Elimina por las dudas el usuario si existe
    this.users = this.users.filter((u) => {
      return u.id != user.id;
    });

    this.users.push(user);
    this.switchToUser(user.id);
  }

  async clearCurrentUser() {
    const userToClear = this.getCurrentUser();

    if (userToClear) {
      console.debug('clearing current user');
      this.users = this.users.filter((u) => {
        return u.id != userToClear.id;
      });

      this.currentUser = null;
      await this.save();
    }
  }

  async check() {
    const currentUser = this.getCurrentUser();

    if (currentUser == null) {
      console.debug('no user session found');
      return false;
    }

    if (this.core.config.getAuthMode() == 'classic') {
      // MODO CLASSIC
      console.debug('checking classic session');

      const r = await this.core.api
        .getWithoutAuthCheck('/auth/check')
        .catch((e) => {
          console.error(e);
          return false;
        });

      if (!r) {
        console.debug('invalid session');
      } else {
        return true;
      }
    } else if (this.core.config.getAuthMode() == 'firebase') {
      // MODO FIREBASE
      const r = await this.firebaseUtils.getCurrentUser();
      if (r) {
        currentUser.accessToken = r.token;
        return true;
      }
    } else if (this.core.config.getAuthMode() == 'drul') {
      // MODO DRUL
      console.debug('checking drul session');

      const r = await this.core.api
        .getWithoutAuthCheck('/nx/session/validate')
        .catch((e) => {
          console.error(e);
          return false;
        });

      if (!r) {
        console.debug('invalid session');
      } else {
        return true;
      }
    }

    return false;
  }

  private async save() {
    const authData = {
      users: this.users,
      currentUserId: this.currentUser?.id,
    };

    const authDataString = JSON.stringify(authData);
    await this.core.storage.saveToSecured('APP_AUTH_DATA', authDataString);
    console.debug('auth data saved');
  }

  private async load() {
    const authDataString =
      await this.core.storage.loadFromSecured('APP_AUTH_DATA');
    if (authDataString) {
      const authData = JSON.parse(authDataString);
      if (authData) {
        this.users = authData.users;

        this.switchToUser(authData.currentUserId);
        console.debug('auth data loaded', this.users, authData.currentUserId);
      }
    }
  }

  async switchToUser(userId: string) {
    const user = this.users.find((u) => {
      return u.id == userId;
    });
    if (user != null) {
      this.currentUser = user;
      await this.save();
      console.debug('switched to user ' + user.id);
    }
  }

  async login(user: string, password: string) {
    if (this.core.config.getAuthMode() == 'drul') {
      const params = {
        user: user,
        password: password,
      };

      const r = await this.core.api.post('/nx/session/login', params);

      /*const vSessionId = xResponse.result.sid;
      const vUserDescription = xResponse.result.description;
      const vEmail = xResponse.result.email;
      const vImage = xResponse.result.image;
      const vRoles = xResponse.result.roles;*/

      if (r) {
        if (r.status == 'ERROR') {
          throw r.details;
        }

        const u: User = {
          id: r.result.id,
          uid: r.result.sid,
          name: r.result.name,
          description: r.result.description,
          accessToken: null,
          refreshToken: null,
        };

        this.addUser(u);

        return true;
      }

      return false;
    } else if (this.core.config.getAuthMode() == 'classic') {
      const params = {
        username: user,
        password: password,
      };

      const r = await this.core.api.post('/auth/login', params);

      if (r) {
        const u: User = {
          id: r.id,
          uid: r.uid,
          name: r.name,
          description: r.description,
          accessToken: r.accessToken,
          refreshToken: r.refreshToken,
        };

        this.addUser(u);

        return true;
      }

      return false;
    } else {
      return await this.firebaseSignIn(user, password);
    }
  }

  private async firebaseSignIn(user: string, password: string) {
    const result = await this.firebaseUtils.signInWithEmail(user, password);

    if (result) {
      const r = await this.firebaseUtils.getCurrentUser();

      if (r) {
        const u = r.user;

        if (u) {
          const appUser: User = {
            id: u.uid,
            uid: u.uid,
            name: u.email,
            description: u.displayName,
            image: u.photoUrl,
            accessToken: r.token,
            refreshToken: '?',
          };

          this.addUser(appUser);

          return appUser;
        }
      }
    }
  }

  async googleSignIn() {
    const result = await this.firebaseUtils.signInWithGoogle();

    if (result) {
      const cu = await this.firebaseUtils.getCurrentUser();
      return await this.buildUser(cu);
    }
  }

  async isAppleEvalMode() {
    return await this.core.api.getWithoutAuthCheck('/apple-emode');
  }

  private async buildUser(userInfo: any): Promise<User | null> {
    if (userInfo) {
      const user = userInfo.user;
      const token = userInfo.token;

      if (this.core.ui.isIOS()) {
        // Solo para IOS, verificamos que el usuario esté registrado
        const r = await this.core.api.getWithoutAuthCheck(
          '/auth/check-user/' + user.email,
        );

        if (!r) {
          throw 'auth/unregistered-user';
        }
      }

      const appUser: User = {
        id: user.uid,
        uid: user.uid,
        name: user.email,
        description: user.displayName,
        image: user.photoUrl,
        accessToken: token,
        refreshToken: '?',
      };

      this.addUser(appUser);

      return userInfo;
    }

    return null;
  }

  async appleSignIn() {
    const result = await this.firebaseUtils.signInWithApple();

    if (result) {
      const cu = await this.firebaseUtils.getCurrentUser();
      return await this.buildUser(cu);
    }
  }

  async deleteUser() {
    await this.firebaseUtils.deleteUser();

    await this.logout();
  }

  async logout() {
    if (this.core.config.getAuthMode() == 'drul') {
      await this.core.api.get('/session/invalidate');
    } else if (this.core.config.getAuthMode() == 'classic') {
      console.warn('FALTA');
    } else {
      await this.firebaseUtils.signOut();
    }

    this.clearCurrentUser();
  }

  private async initFirebase() {
    const firebaseConfig = this.core.config.getFirebaseConfig();
    if (firebaseConfig) {
      await this.firebaseUtils.init(firebaseConfig);

      const r = await this.firebaseUtils.getCurrentUser();

      if (r) {
        const u = r.user;
        console.debug('firebase user found', u);

        if (u) {
          const appUser: User = {
            id: u.uid,
            uid: u.uid,
            name: u.email,
            description: u.displayName,
            image: u.photoUrl,
            accessToken: r.token,
            refreshToken: '?',
          };

          this.addUser(appUser);
        }
      }
    }
  }
}
