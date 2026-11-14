import { DestroyRef, inject, Service, signal } from '@angular/core';
import * as fireAuth from 'firebase/auth';
import { auth, db } from '../../firebase.config';

@Service()
export class FirebaseService {
  private readonly destroyRef = inject(DestroyRef);

  readonly user = signal<fireAuth.User | null>(null);
  readonly auth = auth;
  readonly db = db;

  constructor() {
    const unsubscribeAuth = fireAuth.onAuthStateChanged(this.auth, (user) => {
      this.user.set(user);
    });

    this.destroyRef.onDestroy(() => {
      unsubscribeAuth();
    });
  }

  /** Login with email and password then return true if the login is successful */
  async login(email: string, password: string): Promise<boolean> {
    try {
      const credential = await fireAuth.signInWithEmailAndPassword(this.auth, email, password);
      this.user.set(credential.user);
      return true;
    } catch {
      return false;
    }
  }

  async signup(email: string, password: string) {
    fireAuth.createUserWithEmailAndPassword(this.auth, email, password);
  }

  async logout() {
    if (this.auth.currentUser) {
      try {
        await fireAuth.signOut(this.auth);
        console.log('Successfully signed out');
      } catch (err) {
        console.error('Failed to logout!', err);
      }
    }
  }
}
