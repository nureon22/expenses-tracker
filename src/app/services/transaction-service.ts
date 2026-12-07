import { computed, DestroyRef, inject, Service, signal } from '@angular/core';
import type { Unsubscribe } from 'firebase/firestore';
import type { DocumentData } from 'firebase/firestore';
import { convertToDate } from '../../utilities';
import { FirebaseService } from './firebase-service';

export const COLLECTION_NAME = 'Transactions';

export interface TransactionData {
  amount: number;
  category: string;
  date: Date;
  description: string;
  server?: {
    updatedAt?: number | null;
    createdAt?: number | null;
  };
}

export type FilterTypes = 'last7days' | 'last30days' | 'thisweek' | 'thismonth' | 'all';

export type TransactionEntry = [id: string, data: TransactionData];

function mapTransactionDoc(data: DocumentData): TransactionData {
  return {
    amount: Number(data['amount']),
    category: String(data['category'] ?? ''),
    date: convertToDate(data['date']),
    description: String(data['description'] ?? ''),
    server: {
      updatedAt: data['server']?.['updatedAt'] || null,
      createdAt: data['server']?.['createdAt'] || null,
    },
  };
}

@Service()
export class TransactionService {
  readonly firebase = inject(FirebaseService);

  private readonly records = signal(new Map<string, TransactionData>());
  private readonly destroyRef = inject(DestroyRef);

  private readonly entries = computed(() => {
    const records = Array.from(this.records().entries());

    records.sort(([, first], [, second]) => {
      let firstDate = first.date.getTime();
      let firstCreatedAt = first.server?.createdAt;
      let secondDate = second.date.getTime();
      let secondCreatedAt = second.server?.createdAt;

      firstDate = Math.floor(firstDate / 86400e3) * 86400e3;
      secondDate = Math.floor(secondDate / 86400e3) * 86400e3;

      if (secondDate !== firstDate) {
        return secondDate - firstDate;
      }
      if (firstCreatedAt && secondCreatedAt) {
        return secondCreatedAt - firstCreatedAt;
      }
      return 0;
    });

    return records;
  });

  getComputedDashboard(filter: FilterTypes = 'thismonth') {
    return computed(() => {
      let [income, expenses, balance] = [0, 0, 0, 0];

      const filtered = this.getFiltered(filter);

      for (const [, { amount }] of filtered) {
        if (amount > 0) {
          income += amount;
        } else if (amount < 0) {
          expenses += Math.abs(amount);
        }
      }

      balance = income - expenses;

      return { income, balance, expenses, count: filtered.length };
    });
  }

  constructor() {
    (async () => {
      const { onAuthStateChanged } = await this.firebase.importAuth();
      const { query, collection, where, onSnapshot } = await this.firebase.importFirestore();

      const auth = await this.firebase.getAuth();
      const db = await this.firebase.getFirestore();

      let unsubscribeSnapshot: Unsubscribe | undefined;

      const clearSnapshot = () => {
        unsubscribeSnapshot?.();
        unsubscribeSnapshot = undefined;
        this.records.set(new Map());
      };

      const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
        clearSnapshot();

        if (!user) return;

        const q = query(collection(db, COLLECTION_NAME), where('ownerId', '==', user.uid));

        unsubscribeSnapshot = onSnapshot(q, (docSnapshot) => {
          this.records.update((currentRecords) => {
            const newRecords = new Map(currentRecords);
            let isChanged = false;

            for (const change of docSnapshot.docChanges()) {
              const id = change.doc.id;

              if (change.type === 'added' || change.type === 'modified') {
                newRecords.set(id, mapTransactionDoc(change.doc.data()));
                isChanged = true;
              } else if (change.type == 'removed') {
                newRecords.delete(id);
                isChanged = true;
              }
            }
            return isChanged ? newRecords : currentRecords;
          });
        });
      });
      this.destroyRef.onDestroy(() => {
        unsubscribeAuth();
        clearSnapshot();
      });
    })();
  }

  getAll(limit: number = 0): TransactionEntry[] {
    const entries = this.entries();
    return limit > 0 ? entries.slice(0, limit) : entries;
  }

  getFiltered(filter: FilterTypes, limit: number = 0): TransactionEntry[] {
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

    const all = this.getAll();
    const filtered = all.filter(([, data]) => data.date.getTime() > after.getTime());

    return limit > 0 ? filtered.slice(0, limit) : filtered;
  }

  get(id: string): TransactionData | undefined {
    return this.records().get(id);
  }

  async add(data: TransactionData): Promise<void> {
    const user = this.firebase.user();

    if (!user) return;

    const { addDoc, collection } = await this.firebase.importFirestore();
    const db = await this.firebase.getFirestore();

    data.server = {
      createdAt: Date.now() / 1e3,
      updatedAt: Date.now() / 1e3,
    };
    await addDoc(collection(db, COLLECTION_NAME), {
      ...data,
      ownerId: user.uid,
    });
  }

  async update(id: string, data: TransactionData) {
    const user = this.firebase.user();

    if (!user) return;

    const { updateDoc, doc } = await this.firebase.importFirestore();
    const db = await this.firebase.getFirestore();

    data.server = {
      createdAt: Date.now() / 1e3,
      ...data.server,
      updatedAt: Date.now() / 1e3,
    };
    await updateDoc(doc(db, COLLECTION_NAME, id), data);
  }

  async delete(id: string): Promise<void> {
    const user = this.firebase.user();

    if (!user) return;

    const { deleteDoc, doc } = await this.firebase.importFirestore();
    const db = await this.firebase.getFirestore();

    await deleteDoc(doc(db, COLLECTION_NAME, id));
  }
}
