import { Routes } from '@angular/router';
import { OverviewPage } from './pages/overview-page/overview-page';
import { TransactionsPage } from './pages/transactions-page/transactions-page';
import { LoginPage } from './pages/login-page/login-page';

export const routes: Routes = [
  {
    path: '',
    component: OverviewPage,
  },
  {
    path: 'transactions',
    component: TransactionsPage,
  },
  {
    path: 'overview',
    component: OverviewPage,
  },
];
