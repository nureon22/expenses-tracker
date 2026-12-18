import { Component, computed, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'flexy-progressbar',
  styleUrl: './progressbar.css',
  templateUrl: './progressbar.html',
})
export class FlexyProgressbar {
  readonly value = input(50);
  readonly min = input(0);
  readonly max = input(100);

  readonly progress = computed(() => {
    Math.min(Math.max(0, (this.value() - this.min()) / (this.max() - this.min())), 1);
  });
}
