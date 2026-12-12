import { Component, computed, input, OnInit, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { FlexyChip, FlexyChipListbox, FlexyFormfield, FlexyInput, FlexyLabel } from 'flexy';

@Component({
  imports: [FlexyChip, FlexyChipListbox, FlexyFormfield, FlexyInput, FlexyLabel, FormField],
  selector: 'app-filters',
  styleUrl: './filters.css',
  templateUrl: './filters.html',
})
export class Filters implements OnInit {
  readonly filters = input<[string, string][]>();
  readonly defaultValue = input<string>();

  protected readonly formModel = signal<{ value: string }>({ value: '' });
  protected readonly form = form(this.formModel);

  readonly selectedFilter = computed(() => this.form().value().value);

  ngOnInit(): void {
    this.formModel.set({ value: this.defaultValue() || '' });
  }
}
