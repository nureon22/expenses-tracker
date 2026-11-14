import { Component } from '@angular/core';
import { Dashboard } from '../../components/dashboard/dashboard';
import { Transactions } from '../../components/transactions/transactions';

@Component({
  imports: [Dashboard, Transactions],
  selector: 'app-overview-page',
  styleUrl: './overview-page.css',
  templateUrl: './overview-page.html',
})
export class OverviewPage {}
