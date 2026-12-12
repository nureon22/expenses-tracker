import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import {
  FlexyButton,
  FlexyChip,
  FlexyChipListbox,
  FlexyIcon,
  FlexyMenu,
  FlexyMenuItem,
  FlexyMenuTriggerFor,
} from 'flexy';
import {
  FilterTypes,
  TransactionData,
  TransactionService,
} from '../../services/transaction-service';
import { SharedService } from '../../services/shared-service';
import { convertToDate } from '../../../utilities';

enum Filters {
  thisweek = 'This week',
  thismonth = 'This month',
  last7days = 'Last 7 days',
  last30days = 'Last 30 days',
}

@Component({
  imports: [
    FlexyIcon,
    FlexyButton,
    FlexyChipListbox,
    FlexyChip,
    FlexyMenu,
    FlexyMenuItem,
    FlexyMenuTriggerFor,
    FormField,
  ],
  selector: 'app-transactions',
  styleUrl: './transactions.css',
  templateUrl: './transactions.html',
})
export class Transactions {
  readonly limit = input<number>(0, { transform: numberAttribute });
  readonly transactionService = inject(TransactionService);
  readonly shared = inject(SharedService);

  readonly filterForm = form(signal<{ filter: FilterTypes }>({ filter: 'thismonth' }));

  readonly filter = computed<FilterTypes>(() => this.filterForm().value().filter);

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
        after.setTime(after.getTime() - after.getDay() * 86400e3);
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
