import { Routes } from '@angular/router';
import { OverviewPage } from './pages/overview-page/overview-page';
import { TransactionsPage } from './pages/transactions-page/transactions-page';
import { LoginPage } from './pages/login-page/login-page';

export const routes: Routes = [
  {
    path: '',
    loadComponent: async () => {
      const { OverviewPage } = await import('./pages/overview-page/overview-page');
      return { default: OverviewPage };
    },
  },
  {
    path: 'transactions',
    loadComponent: async () => {
      const { TransactionsPage } = await import('./pages/transactions-page/transactions-page');
      return { default: TransactionsPage };
    },
  },
  {
    path: 'overview',
    loadComponent: async () => {
      const { OverviewPage } = await import('./pages/overview-page/overview-page');
      return { default: OverviewPage };
    },
  },
];
