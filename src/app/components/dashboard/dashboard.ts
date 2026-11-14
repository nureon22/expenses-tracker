import { Component, inject } from '@angular/core';
import { FlexyIcon } from 'flexy';
import { TransactionService } from '../../services/transaction-service';

@Component({
  imports: [FlexyIcon, FlexyIcon],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  readonly transaction = inject(TransactionService);
  readonly dashboard = this.transaction.getComputedDashboard();
}
