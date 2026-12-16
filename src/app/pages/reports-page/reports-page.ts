import {
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  OnDestroy,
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
export class ReportsPage implements AfterViewInit, OnDestroy {
  readonly firebase = inject(FirebaseService);
  readonly transaction = inject(TransactionService);
  readonly shared = inject(SharedService);

  readonly filters: SupportedFilters[] = ['Last 7 Days', 'Last 30 Days', 'Custom'];
  readonly filtersComp = viewChild(Filters);

  readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('myChart');

  readonly canvasWidth = 400;
  readonly canvasHeight = 300;

  readonly chartData = computed<{ labels: string[]; incomes: number[]; expenses: number[] }>(() => {
    // const selectedFilter = this.filtersComp()?.selectedFilter();
    const after = this.filtersComp()?.after();
    const before = this.filtersComp()?.before();

    if (!this.transaction.entries()) {
      return { labels: [], incomes: [], expenses: [] };
    }

    const labels: string[] = [];
    const incomes: number[] = [];
    const expenses: number[] = [];

    const dates: Date[] = [];

    if (after && before) {
      let current = Math.floor(after.getTime() / 86400e3) * 86400e3;
      let end = before.getTime();

      while (end >= current) {
        dates.push(new Date(current));
        current += 86400e3;
      }
    }

    for (const date of dates) {
      const records = this.transaction.getFilteredByDate(
        date,
        new Date(date.getTime() + 8640033),
        0,
      );

      const income = records.reduce((total, [, data]) => {
        return data.amount > 0 ? total + data.amount : total;
      }, 0);
      const expense = records.reduce((total, [, data]) => {
        return data.amount < 0 ? total - data.amount : total;
      }, 0);

      const dateString = date.toLocaleDateString().replace('/20', '/');

      labels.push(dateString);
      incomes.push(income);
      expenses.push(expense);
    }

    return { labels, incomes, expenses };
  });

  private _chart: Chart | undefined;

  constructor() {
    effect(() => this.updateChartData());
  }

  updateChartData() {
    const { labels, incomes, expenses } = this.chartData();

    if (this._chart) {
      this._chart.data.datasets[0]!.data = incomes;
      this._chart.data.datasets[1]!.data = expenses;
      this._chart.data.labels = labels;
      this._chart.update();
    }
  }

  async attachChart() {
    const canvasElement = this.canvas()?.nativeElement;

    if (!canvasElement) return;

    // Don't reattach if the canvas element is same as before
    if (this._chart && this._chart.canvas.isSameNode(canvasElement)) return;

    const { labels, incomes, expenses } = this.chartData();

    this._chart?.destroy();

    const { Chart } = await import('chart.js/auto');

    this._chart =
      Chart.getChart(canvasElement) ||
      new Chart(canvasElement, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [
            { label: 'Incomes', data: incomes, tension: 0.25 },
            { label: 'Expenses', data: expenses, tension: 0.25 },
          ],
        },
        options: {
          onResize(chart, size) {
            if (size.width > 800) {
              chart.resize(800, 600);
            }
          },
        },
      });
  }

  ngAfterViewInit(): void {
    this.attachChart();
  }

  ngOnDestroy(): void {
    this._chart?.destroy();
  }
}
