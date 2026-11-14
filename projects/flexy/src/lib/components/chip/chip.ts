import { booleanAttribute, Component, input, OnInit, output, signal } from '@angular/core';
import { FlexyRipple } from '../../directives/ripple';

@Component({
  imports: [],
  selector: 'flexy-chip',
  styleUrl: './chip.css',
  templateUrl: './chip.html',
  hostDirectives: [
    {
      directive: FlexyRipple,
    },
  ],
})
export class FlexyChip implements OnInit {
  readonly selected = input<boolean>(false, { transform: booleanAttribute });
  readonly value = input<string>('');
  readonly select = output();

  readonly siblings = signal<readonly FlexyChip[]>([]);
  readonly multiple = signal<boolean>(false);
  readonly isSelected = signal(false);

  ngOnInit(): void {
    this.isSelected.set(this.selected());
  }

  toggle() {
    this.isSelected.update((value) => !value);
  }

  private onClick() {
    const siblings = this.siblings();

    if (this.multiple()) {
      this.isSelected.update((value) => !value);
      this.select.emit();
    } else if (siblings.length) {
      siblings.forEach((sibling) => sibling.isSelected.set(false));
      this.isSelected.set(true);
      this.select.emit();
    }
  }
}
