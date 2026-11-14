import {
  AfterContentInit,
  booleanAttribute,
  Component,
  computed,
  contentChildren,
  input,
  model,
  OnInit,
  signal,
} from '@angular/core';
import { FlexyChip } from '../chip/chip';

@Component({
  imports: [],
  selector: 'flexy-chip-listbox',
  styleUrl: './chip-listbox.css',
  templateUrl: './chip-listbox.html',
})
export class FlexyChipListbox implements AfterContentInit {
  readonly chips = contentChildren(FlexyChip);
  readonly multiple = input<boolean>(false, { transform: booleanAttribute });
  readonly value = model('');

  ngAfterContentInit(): void {
    const value = this.value();

    this.chips().forEach((chip) => {
      chip.multiple.set(this.multiple());
      chip.siblings.set(this.chips());

      if (value && value === chip.value()) {
        chip.isSelected.set(true);
      } else if (chip.selected()) {
        this.value.set(chip.value());
      }

      chip.select.subscribe(() => {
        if (chip.isSelected()) {
          this.value.set(chip.value());
        }
      });
    });
  }
}
