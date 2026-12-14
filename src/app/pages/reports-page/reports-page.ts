import {
  AfterViewChecked,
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
import { Filters } from '../../components/filters/filters';
import { FirebaseService } from '../../services/firebase-service';
import { SharedService } from '../../services/shared-service';
import { TransactionService } from '../../services/transaction-service';

@Component({
  imports: [Filters],
  selector: 'app-reports-page',
  styleUrl: './reports-page.css',
  templateUrl: './reports-page.html',
})
export class ReportsPage implements AfterViewInit, AfterViewChecked, OnDestroy {
  readonly firebase = inject(FirebaseService);
  readonly transaction = inject(TransactionService);
  readonly shared = inject(SharedService);

  readonly filters: [string, string][] = [
    ['7days', 'Last 7 Days'],
    ['30days', 'Last 30 Days'],
  ];
  readonly filtersComp = viewChild(Filters);
  readonly selectedFilter = computed(() => this.filtersComp()?.selectedFilter());

  readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('myChart');

  readonly canvasWidth = 400;
  readonly canvasHeight = 300;

  readonly chartData = computed<{ labels: string[]; incomes: number[]; expenses: number[] }>(() => {
    const selectedFilter = this.selectedFilter();

    if (!this.transaction.entries()) {
      return { labels: [], incomes: [], expenses: [] };
    }

    const labels: string[] = [];
    const incomes: number[] = [];
    const expenses: number[] = [];

    const dates: [Date, Date][] = [];

    // Get the current date at 00:00 hour
    const currentDate = Math.floor(Date.now() / 86400e3) * 86400e3;

    switch (selectedFilter) {
      case '7days':
        for (let i = 7; i >= 0; i--) {
          dates.push([
            new Date(currentDate - 86400e3 * (i + 1)),
            new Date(currentDate - 86400e3 * i),
          ]);
        }
        break;
      case '30days':
        for (let i = 30; i >= 0; i--) {
          dates.push([
            new Date(currentDate - 86400e3 * (i + 1)),
            new Date(currentDate - 86400e3 * i),
          ]);
        }
        break;
    }

    for (const [after, before] of dates) {
      const records = this.transaction.getFilteredByDate(after, before, 0);

      const income = records.reduce((total, [, data]) => {
        return data.amount > 0 ? total + data.amount : total;
      }, 0);
      const expense = records.reduce((total, [, data]) => {
        return data.amount < 0 ? total - data.amount : total;
      }, 0);

      const dateString = before.toLocaleDateString().replace('/20', '/');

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

  ngAfterViewChecked(): void {
    this.attachChart();
  }

  ngOnDestroy(): void {
    this._chart?.destroy();
  }
}
