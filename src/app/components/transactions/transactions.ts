import { Component, computed, inject, input, numberAttribute, viewChild } from '@angular/core';
import { FlexyButton, FlexyIcon, FlexyMenu, FlexyMenuItem, FlexyMenuTriggerFor } from 'flexy';
import { convertToDate } from '../../../utilities';
import { SharedService } from '../../services/shared-service';
import { TransactionData, TransactionService } from '../../services/transaction-service';
import { Filters, SupportedFilters } from '../filters/filters';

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

  readonly filters: SupportedFilters[] = [
    'This Week',
    'This Month',
    'Last 7 Days',
    'Last 30 Days',
    'Custom',
  ];
  readonly filtersComp = viewChild(Filters);
  readonly selectedFilter = computed(() => this.filtersComp()?.selectedFilter() || '');

  ngOnInit() {}

  getAllTransactions() {
    const limit = this.limit();
    const after = this.filtersComp()?.after();
    const before = this.filtersComp()?.before();

    if (limit) {
      return this.transactionService.getAll(limit);
    } else if (after && before) {
      return this.transactionService.getFilteredByDate(after, before, 0);
    } else {
      return this.transactionService.getAll(5);
    }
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
