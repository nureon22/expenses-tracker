import { Component, computed, contentChild, OnInit, signal } from '@angular/core';
import { FlexyInput } from '../../directives/input';
import { FlexySelect } from '../select/select';

@Component({
  imports: [],
  selector: 'flexy-formfield',
  styleUrl: './formfield.css',
  templateUrl: './formfield.html',
})
export class FlexyFormfield implements OnInit {
  readonly input = contentChild(FlexyInput);
  readonly select = contentChild(FlexySelect);

  readonly isEmpty = computed(() => !(this.input() ?? this.select())?.value());
  readonly isFocused = computed(() => (this.input() ?? this.select())?.isFocused() ?? false);
  readonly isLabelFloated = computed(() => {
    return this.input()?.type() == 'date' || this.isFocused() || !this.isEmpty();
  });
  readonly isValid = computed(() => this.input()?.isValid() ?? this.select()?.isValid() ?? true);

  ngOnInit(): void {
    const input = this.input();
  }
}
