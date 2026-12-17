import { Component, computed, effect, input, OnInit, signal } from '@angular/core';
import { applyWhen, form, FormField, readonly } from '@angular/forms/signals';
import { FlexyChip, FlexyChipListbox, FlexyFormfield, FlexyInput, FlexyLabel } from 'flexy';

export type SupportedFilters =
  'This Week' | 'This Month' | 'Last 7 Days' | 'Last 30 Days' | 'Custom';

@Component({
  imports: [FlexyChip, FlexyChipListbox, FlexyFormfield, FlexyInput, FlexyLabel, FormField],
  selector: 'app-filters',
  styleUrl: './filters.css',
  templateUrl: './filters.html',
})
export class Filters implements OnInit {
  readonly filters = input<SupportedFilters[]>([]);
  readonly defaultValue = input.required<SupportedFilters>();

  protected readonly dateFormModel = signal({ after: '', before: '' });
  protected readonly dateForm = form(this.dateFormModel, (schema) => {
    // Readonly date fields if custom filter isn't selected
    readonly(schema.after, { when: () => this.filterFormModel().value != 'Custom' });
    readonly(schema.before, { when: () => this.filterFormModel().value != 'Custom' });
  });

  protected readonly filterFormModel = signal<{ value: SupportedFilters }>({ value: 'This Week' });
  protected readonly filterForm = form(this.filterFormModel);

  readonly after = computed(() => new Date(this.dateFormModel().after));
  readonly before = computed(() => new Date(this.dateFormModel().before));

  readonly selectedFilter = computed(() => this.filterFormModel().value);

  constructor() {
    effect(() => {
      const after = new Date();

      switch (this.filterFormModel().value) {
        case 'Last 7 Days':
          after.setTime(after.getTime() - 86400e3 * 7);
          break;
        case 'Last 30 Days':
          after.setTime(after.getTime() - 86400e3 * 30);
          break;
        case 'This Week':
          after.setTime(after.getTime() - after.getDay() * 86400e3);
          break;
        case 'This Month':
          after.setDate(1);
          break;
        default:
          return;
      }

      this.dateFormModel.set({
        after: after.toISOString().split('T')[0]!,
        before: new Date().toISOString().split('T')[0]!,
      });
    });
  }

  ngOnInit(): void {
    this.filterFormModel.set({ value: this.defaultValue() });
  }
}
