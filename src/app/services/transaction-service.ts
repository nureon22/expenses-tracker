import { computed, DestroyRef, inject, Service, signal } from '@angular/core';
import type { DocumentData, Unsubscribe } from 'firebase/firestore';
import { convertToDate } from '../../utilities';
import { FirebaseService } from './firebase-service';

export const COLLECTION_NAME = 'Transactions';

/** Represents a transaction stored in Firestore. */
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

export type TransactionEntry = [id: string, data: TransactionData];

/**
 * Converts a Firestore document into a TransactionData object.
 * Normalizes missing fields and converts Firestore dates into JavaScript Date objects.
 */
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

/**
 * Converts a date into an integer representing its UTC-based day.
 *
 * Used to group transactions by calendar day when sorting.
 */
function getDayTimestamp(date: Date) {
  return Math.floor(date.getTime() / 86400e3) * 86400e3;
}

/**
 * Manages transaction records and synchronizes them with Firestore.
 *
 * Provides reactive transaction data, date filtering, dashboard calculations,
 * and CRUD operations.
 */
@Service()
export class TransactionService {
  private readonly firebase = inject(FirebaseService);
  private readonly destroyRef = inject(DestroyRef);

  /** Stores transaction records indexed by their Firestore document IDs. */
  private readonly records = signal(new Map<string, TransactionData>());

  /**
   * Returns all transactions sorted by date (newest first).
   *
   * Transactions from the same day are sorted by their creation timestamp.
   */
  readonly entries = computed(() => {
    return Array.from(this.records().entries()).sort(([, first], [, second]) => {
      const dateDifference = getDayTimestamp(second.date) - getDayTimestamp(first.date);

      if (dateDifference !== 0) return dateDifference;

      return (second.server?.createdAt ?? 0) - (first.server?.createdAt ?? 0);
    });
  });

  constructor() {
    this.initialize();
  }

  /**
   * Initializes Firebase listeners and synchronizes transactions for the
   * currently authenticated user.
   *
   * Clears previous records when the authentication state changes and
   * automatically unsubscribes listeners when the service is destroyed.
   */
  private async initialize() {
    const { onAuthStateChanged } = await this.firebase.importAuth();
    const { query, collection, where, onSnapshot } = await this.firebase.importFirestore();

    const auth = await this.firebase.getAuth();
    const db = await this.firebase.getFirestore();

    // Avoid registering listeners if the service was destroyed during initialization.
    if (this.destroyRef.destroyed) {
      return;
    }

    let unsubscribeSnapshot: Unsubscribe | undefined;

    /** Stops the current Firestore listener and clears local transaction data. */
    const clearSnapshot = () => {
      unsubscribeSnapshot?.();
      unsubscribeSnapshot = undefined;
      this.records.set(new Map());
    };

    // Listen for authentication changes to load only the current user's transactions.
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      clearSnapshot();

      if (!user) return;

      const q = query(collection(db, COLLECTION_NAME), where('ownerId', '==', user.uid));

      // Subscribe to real-time changes in the user's transaction collection.
      unsubscribeSnapshot = onSnapshot(q, (docSnapshot) => {
        this.records.update((currentRecords) => {
          const updated = new Map(currentRecords);
          let isChanged = false;

          // Apply only the document changes instead of rebuilding the entire collection.
          for (const change of docSnapshot.docChanges()) {
            const id = change.doc.id;

            if (change.type == 'removed') {
              updated.delete(id);
              isChanged = true;
            } else {
              updated.set(id, mapTransactionDoc(change.doc.data()));
              isChanged = true;
            }
          }

          return isChanged ? updated : currentRecords;
        });
      });
    });

    // Clean up authentication and Firestore listeners when the service is destroyed.
    this.destroyRef.onDestroy(() => {
      unsubscribeAuth();
      clearSnapshot();
    });
  }

  /**
   * Calculates the current month's financial summary.
   *
   * Includes total incomes, expenses, balance, and transaction count.
   */
  readonly dashboard = computed(() => {
    let incomes = 0;
    let expenses = 0;

    const after = new Date();
    after.setDate(1);
    after.setHours(0, 0, 0, 0);

    const filtered = this.getFilteredByDate(after, new Date());

    // Separate positive amounts (income) from negative amounts (expenses).
    for (const [, { amount }] of filtered) {
      if (amount > 0) {
        incomes += amount;
      } else if (amount < 0) {
        expenses -= amount;
      }
    }

    return { incomes, expenses, balance: incomes - expenses, count: filtered.length };
  });

  /**
   * Returns all transactions sorted by date (newest first).
   *
   * @param limit Maximum number of transactions to return. Zero means unlimited.
   */
  getAll(limit: number = 0): TransactionEntry[] {
    const entries = this.entries();
    return limit > 0 ? entries.slice(0, limit) : entries;
  }

  /**
   * Returns transactions within the specified date range.
   *
   * Both boundaries are inclusive.
   *
   * @param after Start of the date range.
   * @param before End of the date range.
   * @param limit Maximum number of matching transactions to return. Zero means unlimited.
   */
  getFilteredByDate(after: Date, before: Date, limit: number = 0): TransactionEntry[] {
    const all = this.getAll();

    // Make sure transactions for after date is included in filtered result
    after.setHours(0, 0, 0, 0);

    const filtered = all.filter(([, data]) => {
      const timestamp = data.date.getTime();
      return timestamp >= after.getTime() && timestamp <= before.getTime();
    });

    return limit > 0 ? filtered.slice(0, limit) : filtered;
  }

  /**
   * Retrieves a transaction by its Firestore document ID.
   *
   * @param id Firestore document ID.
   * @returns The transaction data, or undefined if it doesn't exist.
   */
  get(id: string): TransactionData | undefined {
    return this.records().get(id);
  }

  /**
   * Creates a new transaction in Firestore.
   *
   * Automatically assigns server timestamps and the authenticated user's ID.
   * Does nothing if no user is authenticated.
   *
   * @param data Transaction data to save.
   */
  async add(data: TransactionData): Promise<void> {
    const user = this.firebase.user();

    if (!user) return;

    const { addDoc, collection } = await this.firebase.importFirestore();
    const db = await this.firebase.getFirestore();
    const timestamp = Date.now() / 1000;

    await addDoc(collection(db, COLLECTION_NAME), {
      ...data,
      ownerId: user.uid,
      server: { createdAt: timestamp, updatedAt: timestamp },
    });
  }

  /**
   * Updates an existing transaction in Firestore.
   *
   * Preserves the original creation timestamp and updates the modification timestamp.
   * Does nothing if no user is authenticated.
   *
   * @param id Firestore document ID.
   * @param data Updated transaction data.
   */
  async update(id: string, data: TransactionData) {
    const user = this.firebase.user();

    if (!user) return;

    const { updateDoc, doc } = await this.firebase.importFirestore();
    const db = await this.firebase.getFirestore();
    const timestamp = Date.now() / 1000;

    await updateDoc(doc(db, COLLECTION_NAME, id), {
      ...data,
      server: { createdAt: timestamp, ...data.server, updatedAt: timestamp },
    });
  }

  /**
   * Deletes a transaction from Firestore.
   *
   * Does nothing if no user is authenticated.
   *
   * @param id Firestore document ID.
   */
  async delete(id: string): Promise<void> {
    const user = this.firebase.user();

    if (!user) return;

    const { deleteDoc, doc } = await this.firebase.importFirestore();
    const db = await this.firebase.getFirestore();

    await deleteDoc(doc(db, COLLECTION_NAME, id));
  }
}
