import { Routes } from '@angular/router';
import { OverviewPage } from './pages/overview-page/overview-page';
import { ReportsPage } from './pages/reports-page/reports-page';
import { TransactionsPage } from './pages/transactions-page/transactions-page';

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
  {
    path: 'reports',
    component: ReportsPage,
  },
];
