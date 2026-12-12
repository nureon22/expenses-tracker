import { Service, signal } from '@angular/core';
import { TransactionData } from './transaction-service';

@Service()
export class SharedService {
  readonly isSidebarCollapsed = signal(matchMedia('(max-width: 800px)').matches);
  readonly preferredTheme = signal<'dark' | 'light'>(
    matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  );

  readonly editingTransactionData = signal<TransactionData | undefined>(undefined);
  readonly editingTransactionId = signal<string | undefined>(undefined);

  readonly isTransactionFormOpened = signal(false);
  readonly isLoginFormOpened = signal(false);

  openNewTransaction() {
    this.editingTransactionId.set(undefined);
    this.editingTransactionData.set(undefined);
    this.isTransactionFormOpened.set(true);
  }

  openEditTransaction(id: string, data: TransactionData) {
    this.editingTransactionData.set(data);
    this.editingTransactionId.set(id);
    this.isTransactionFormOpened.set(true);
  }

  closeNewTransaction() {
    this.isTransactionFormOpened.set(false);
  }

  openLoginForm() {
    this.isLoginFormOpened.set(true);
  }

  closeLoginForm() {
    this.isLoginFormOpened.set(false);
  }
}
