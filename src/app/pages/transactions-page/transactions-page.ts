import { Component, inject } from '@angular/core';
import { Transactions } from '../../components/transactions/transactions';

@Component({
  imports: [Transactions],
  selector: 'app-transactions-page',
  styleUrl: './transactions-page.css',
  templateUrl: './transactions-page.html',
})
export class TransactionsPage {}
