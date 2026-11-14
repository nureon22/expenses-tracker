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
    if (this.filter()) {
      return this.transactionService.getFiltered(this.filter(), this.limit());
    } else {
      return this.transactionService.getAll(this.limit());
    }
  }

  addTransaction(data: TransactionData) {
    this.transactionService.add(data);
  }

  editTransaction(id: string) {
    const data = this.transactionService.get(id)!;
    data.amount = Math.abs(data.amount);
    this.shared.openEditTransaction(id, data);
  }

  deleteTransaction(id: string) {
    this.transactionService.delete(id);
  }

  toLocaleDateString(value: unknown): string {
    return convertToDate(value).toLocaleDateString();
  }
}
