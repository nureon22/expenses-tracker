import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './components/sidebar/sidebar';
import { Topbar } from './components/topbar/topbar';
import { TransactionForm } from './components/transaction-form/transaction-form';
import { FirebaseService } from './services/firebase-service';
import { SharedService } from './services/shared-service';
import { TransactionService } from './services/transaction-service';
import { FlexyOverlay, FlexyProgressbar } from 'flexy';
import { LoginForm } from './components/login-form/login-form';

@Component({
  imports: [
    FlexyOverlay,
    FlexyProgressbar,
    TransactionForm,
    RouterOutlet,
    Sidebar,
    Topbar,
    LoginForm,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  readonly shared = inject(SharedService);
  readonly firebase = inject(FirebaseService);
  readonly transaction = inject(TransactionService);

  readonly isloading = signal(true);

  ngOnInit(): void {
    setTimeout(() => this.isloading.set(false));
  }
}
