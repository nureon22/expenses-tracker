import { Component, computed, OnInit, signal } from '@angular/core';
import { FlexyButton } from '../button/button';
import { FlexyIcon } from '../icon/icon';

@Component({
  imports: [FlexyButton, FlexyIcon],
  selector: 'flexy-date-picker',
  styleUrl: './date-picker.css',
  templateUrl: './date-picker.html',
})
export class FlexyDatePicker implements OnInit {
  readonly date = signal(new Date());

  readonly days = computed(() => {
    const year = this.date().getFullYear();
    const month = this.date().getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();

    const days: (number | null)[][] = [];

    for (let index = 0; index < firstDay; index++) {
      if (days[days.length - 1] == undefined || days[days.length - 1]!.length >= 7) {
        days.push([]);
      }
      days[days.length - 1]?.push(null);
    }

    for (let index = 1; index <= daysInMonth; index++) {
      if (days[days.length - 1] == undefined || days[days.length - 1]!.length >= 7) {
        days.push([]);
      }
      days[days.length - 1]?.push(index);
    }

    return days;
  });

  prevMonth() {
    this.date.update((date) => {
      return new Date(date.getFullYear(), date.getMonth() - 1, 1);
    });
  }

  nextMonth() {
    this.date.update((date) => {
      return new Date(date.getFullYear(), date.getMonth() + 1, 1);
    });
  }

  currentMonth() {
    const date = new Date();
    date.setDate(1);
    this.date.set(date);
  }

  ngOnInit(): void {}
}
