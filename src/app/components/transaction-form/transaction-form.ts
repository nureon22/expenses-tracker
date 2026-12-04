import { Component, inject, input, OnInit, signal } from '@angular/core';
import {
  applyWhen,
  form,
  FormField,
  max,
  maxDate,
  min,
  minDate,
  readonly,
  required,
  schema,
  validate,
} from '@angular/forms/signals';
import {
  FlexyButton,
  FlexyFormfield,
  FlexyInput,
  FlexyLabel,
  FlexyOption,
  FlexySelect,
} from 'flexy';
import { SharedService } from '../../services/shared-service';
import { TransactionData, TransactionService } from '../../services/transaction-service';

const TIMEZONE_OFFSET = new Date().getTimezoneOffset() * 60e3;

function getCurrentDate(offset: number = 0) {
  const date = new Date();
  date.setHours(1, 0, 0);
  date.setTime(date.getTime() - offset);
  return date;
}

@Component({
  imports: [
    FormField,
    FlexyLabel,
    FlexyButton,
    FlexyInput,
    FlexyFormfield,
    FlexyOption,
    FlexySelect,
  ],
  selector: 'app-transaction-form',
  styleUrl: './transaction-form.css',
  templateUrl: './transaction-form.html',
})
export class TransactionForm implements OnInit {
  readonly data = input<TransactionData>();
  readonly id = input<string>();

  readonly transaction = inject(TransactionService);
  readonly shared = inject(SharedService);

  readonly formModel = signal({
    date: getCurrentDate(TIMEZONE_OFFSET),
    category: 'General',
    description: '',
    amount: NaN,
  });

  readonly form = form(this.formModel, (schemaPath) => {
    required(schemaPath.amount, { message: 'Amount field is required' });
    required(schemaPath.category, { message: 'Category field is required' });
    required(schemaPath.date, { message: 'Date field is required' });
    required(schemaPath.description, { message: 'Description field is required' });

    min(schemaPath.amount, 0, { message: "Amount cannot be lower than '0'" });

    applyWhen(
      schemaPath,
      () => this.id() === undefined,
      (schemaPath) => {
        minDate(schemaPath.date, getCurrentDate(TIMEZONE_OFFSET + 86400e3 * 7));
        maxDate(schemaPath.date, getCurrentDate(TIMEZONE_OFFSET), {
          message: "future date isn't allowed",
        });
      },
    );

    applyWhen(
      schemaPath,
      () => this.id() !== undefined,
      (schemaPath) => {
        readonly(schemaPath.date);
      },
    );
  });

  ngOnInit(): void {
    const data = this.data();

    if (data) {
      this.formModel.set({
        ...data,
        amount: Math.abs(data.amount),
        date: new Date(data.date.getTime() - TIMEZONE_OFFSET),
      });
    }
  }

  close() {
    this.shared.closeNewTransaction();

    // Reset form initial values after closing the form
    this.formModel.update((form) => {
      return {
        amount: NaN,
        category: 'General',
        date: getCurrentDate(86400e3),
        description: '',
      };
    });
  }

  async onSubmit(event: Event) {
    event.preventDefault();

    let formData = this.formModel();

    if (formData.category !== 'Income') {
      formData.amount = -formData.amount;
    }

    const data: TransactionData = { ...formData, date: new Date(formData.date) };
    data.date.setHours(0, 0, 0);

    const id = this.id();

    if (id) {
      this.transaction.update(id, data);
    } else {
      this.transaction.add(data);
    }

    this.close();
  }
}
