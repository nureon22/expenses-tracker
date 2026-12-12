import { Component, computed, inject, input, numberAttribute, viewChild } from '@angular/core';
import { FlexyButton, FlexyIcon, FlexyMenu, FlexyMenuItem, FlexyMenuTriggerFor } from 'flexy';
import { convertToDate } from '../../../utilities';
import { SharedService } from '../../services/shared-service';
import { TransactionData, TransactionService } from '../../services/transaction-service';
import { Filters } from '../filters/filters';

@Component({
  imports: [FlexyIcon, FlexyButton, FlexyMenu, FlexyMenuItem, FlexyMenuTriggerFor, Filters],
  selector: 'app-transactions',
  styleUrl: './transactions.css',
  templateUrl: './transactions.html',
})
export class Transactions {
  readonly limit = input<number>(0, { transform: numberAttribute });
  readonly transactionService = inject(TransactionService);
  readonly shared = inject(SharedService);

  readonly filters: [string, string][] = [
    ['thisweek', 'This Week'],
    ['thismonth', 'This Month'],
    ['last7days', 'Last 7 Days'],
    ['last30days', 'Last 30 Days'],
  ];
  readonly filtersComp = viewChild(Filters);
  readonly selectedFilter = computed(() => this.filtersComp()?.selectedFilter() || '');

  ngOnInit() {}

  getAllTransactions() {
    const limit = this.limit();
    const filter = this.selectedFilter();

    if (limit) {
      return this.transactionService.getAll(limit);
    }

    const after = new Date();

    switch (filter) {
      case 'last7days':
        after.setTime(after.getTime() - 86400e3 * 7);
        break;
      case 'last30days':
        after.setTime(after.getTime() - 86400e3 * 30);
        break;
      case 'thisweek':
        after.setTime(after.getTime() - (after.getDay() + 1) * 86400e3);
        break;
      case 'thismonth':
        after.setDate(1);
        break;
      default:
        after.setTime(0);
    }

    after.setHours(0, 0, 0);

    return this.transactionService.getFilteredByDate(after, new Date(), limit);
  }

  addTransaction(data: TransactionData) {
    this.transactionService.add(data);
  }

  editTransaction(id: string) {
    const data = this.transactionService.get(id)!;
    this.shared.openEditTransaction(id, data);
  }

  deleteTransaction(id: string) {
    this.transactionService.delete(id);
  }

  toLocaleDateString(value: unknown): string {
    return convertToDate(value).toLocaleDateString();
  }
}
