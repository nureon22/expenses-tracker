import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, maxLength, minLength, required } from '@angular/forms/signals';
import { FlexyButton, FlexyFormfield, FlexyInput, FlexyLabel } from 'flexy';
import { FirebaseService } from '../../services/firebase-service';
import { SharedService } from '../../services/shared-service';

@Component({
  imports: [FlexyButton, FlexyFormfield, FlexyInput, FlexyLabel, FormField],
  selector: 'app-login-form',
  styleUrl: './login-form.css',
  templateUrl: './login-form.html',
})
export class LoginForm {
  readonly firebase = inject(FirebaseService);
  readonly shared = inject(SharedService);

  readonly loginFormModel = signal({
    email: '',
    password: '',
  });

  readonly loginForm = form(this.loginFormModel, (schemaPath) => {
    required(schemaPath.email, { message: 'Please fill your email address' });
    email(schemaPath.email, { message: 'Please enter a valid email address' });

    required(schemaPath.password, { message: 'Please fill your password' });
    minLength(schemaPath.password, 8, {
      message: 'Password is too short, it must be at least 8 characters long',
    });
    maxLength(schemaPath.password, 128, { message: 'Password is too long' });
  });

  async onSubmit(event: Event) {
    event.preventDefault();

    const successed = await this.firebase.login(
      this.loginFormModel().email,
      this.loginFormModel().password,
    );

    if (successed) {
      alert('Successfully login as ' + this.firebase.user()?.email);
      this.shared.closeLoginForm();
    } else {
      alert('Failed to login');
    }
  }

  logout() {
    this.firebase.logout();
  }
}
