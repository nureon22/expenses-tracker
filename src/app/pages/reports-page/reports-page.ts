import {
  AfterViewInit,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import type { Chart } from 'chart.js/auto';
import { Filters, SupportedFilters } from '../../components/filters/filters';
import { FirebaseService } from '../../services/firebase-service';
import { SharedService } from '../../services/shared-service';
import { TransactionService } from '../../services/transaction-service';

@Component({
  imports: [Filters],
  selector: 'app-reports-page',
  styleUrl: './reports-page.css',
  templateUrl: './reports-page.html',
})
export class ReportsPage implements AfterViewInit {
  readonly destroyRef = inject(DestroyRef);

  readonly firebase = inject(FirebaseService);
  readonly transaction = inject(TransactionService);
  readonly shared = inject(SharedService);

  readonly filters: SupportedFilters[] = ['Last 7 Days', 'Last 30 Days', 'Custom'];
  readonly filtersComp = viewChild(Filters);

  readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');

  readonly canvasWidth = 400;
  readonly canvasHeight = 300;

  readonly chartData = computed<{ [key: string]: { incomes: number; expenses: number } }>(() => {
    // const selectedFilter = this.filtersComp()?.selectedFilter();
    const after = this.filtersComp()?.after();
    const before = this.filtersComp()?.before();

    const data: { [key: string]: { incomes: number; expenses: number } } = {};

    if (!after || !before) {
      return data;
    }

    const current = new Date(after);

    while (current < before) {
      data[this.formatDate(current)] = { incomes: 0, expenses: 0 };
      current.setDate(current.getDate() + 1);
    }

    for (const [, entry] of this.transaction.getFilteredByDate(after, before)) {
      const daily = data[this.formatDate(entry.date)];

      if (!daily) continue;

      if (entry.amount > 0) {
        daily.incomes += entry.amount;
      } else if (entry.amount < 0) {
        daily.expenses -= entry.amount;
      }
    }

    return data;
  });

  private _chart: Chart | undefined;

  constructor() {
    effect(() => {
      this.updateChartData(this.chartData());
    });
    this.destroyRef.onDestroy(() => {
      this._chart?.destroy();
    });
  }

  formatDate(date: Date) {
    return date.toISOString().slice(0, 10);
  }

  updateChartData(chartData: { [key: string]: { incomes: number; expenses: number } }) {
    if (!this._chart) return;

    const values = Object.values(chartData);
    const [income, expense] = this._chart.data.datasets;

    if (income && expense) {
      income.data = values.map(({ incomes }) => incomes);
      expense.data = values.map(({ expenses }) => expenses);
    }
    this._chart.data.labels = Object.keys(chartData);
    this._chart.update('none');
  }

  ngAfterViewInit(): void {
    const canvasElement = this.canvas()?.nativeElement;

    if (!canvasElement) return;

    // Don't reattach if the canvas element is same as before
    if (this._chart && this._chart.canvas === canvasElement) return;

    this._chart?.destroy();

    import('chart.js/auto').then(({ Chart }) => {
      // If component is already destroyed discard initializing chartjs
      if (this.destroyRef.destroyed) return;

      this._chart = new Chart(canvasElement, {
        type: 'line',
        data: {
          labels: [],
          datasets: [
            { label: 'Incomes', data: [], tension: 0.25 },
            { label: 'Expenses', data: [], tension: 0.25 },
          ],
        },
        options: {},
      });

      this.updateChartData(this.chartData());
    });
  }
}
