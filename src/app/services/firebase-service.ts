import { DestroyRef, inject, isDevMode, Service, signal } from '@angular/core';
import type { Analytics } from 'firebase/analytics';
import type { FirebaseApp } from 'firebase/app';
import type { User } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { firebaseConfig } from '../../firebase.config';
import type { Auth } from 'firebase/auth';

@Service()
export class FirebaseService {
  private readonly destroyRef = inject(DestroyRef);

  readonly user = signal<User | null>(null);

  constructor() {
    void (async () => {
      const { onAuthStateChanged } = await this.importAuth();
      const auth = await this.getAuth();

      if (!isDevMode()) {
        // initialize google analytics
        this.initAnalytics();
      }

      const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
        this.user.set(user);
      });

      this.destroyRef.onDestroy(() => {
        unsubscribeAuth();
      });
    })();
  }

  // private _firebaseAppImport

  private _app: Promise<FirebaseApp> | undefined;
  private _auth: Promise<Auth> | undefined;
  private _firestore: Promise<Firestore> | undefined;
  private _analytics: Promise<Analytics> | undefined;

  async importApp() {
    return import('firebase/app');
  }

  async importAuth() {
    return import('firebase/auth');
  }

  async importFirestore() {
    return import('firebase/firestore');
  }

  async importAnalytics() {
    return import('firebase/analytics');
  }

  async getApp() {
    if (!this._app) {
      this._app = this.importApp().then(({ initializeApp }) => initializeApp(firebaseConfig));
    }
    return await this._app;
  }

  async getAuth() {
    if (!this._auth) {
      this._auth = Promise.all([this.getApp(), this.importAuth()]).then(([app, { getAuth }]) =>
        getAuth(app),
      );
    }
    return this._auth;
  }

  async getFirestore() {
    if (!this._firestore) {
      this._firestore = Promise.all([this.getApp(), this.importFirestore()]).then(
        ([app, { getFirestore }]) => getFirestore(app),
      );
    }
    return this._firestore;
  }

  async initAnalytics() {
    if (!this._analytics) {
      this._analytics = Promise.all([this.getApp(), this.importAnalytics()]).then(
        ([app, { getAnalytics }]) => getAnalytics(app),
      );
    }
    return this._analytics;
  }

  /** Login with email and password then return true if the login is successful */
  async login(email: string, password: string): Promise<boolean> {
    const { signInWithEmailAndPassword } = await this.importAuth();
    const auth = await this.getAuth();

    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      this.user.set(credential.user);
      return true;
    } catch {
      return false;
    }
  }

  async signup(email: string, password: string) {
    const { createUserWithEmailAndPassword } = await this.importAuth();
    const auth = await this.getAuth();

    createUserWithEmailAndPassword(auth, email, password);
  }

  async logout() {
    const { signOut } = await this.importAuth();
    const auth = await this.getAuth();

    if (auth.currentUser) {
      try {
        await signOut(auth);
        console.log('Successfully signed out');
      } catch (err) {
        console.error('Failed to logout!', err);
      }
    }
  }
}
