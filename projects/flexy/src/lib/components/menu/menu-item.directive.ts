import { Directive, output } from '@angular/core';

@Directive({
  selector: '[flexyMenuItem]',
  host: {
    '(click)': '_onClick()',
  },
})
export class FlexyMenuItem {
  onSelect = output();

  private _onClick() {
    this.onSelect.emit();
  }
}
