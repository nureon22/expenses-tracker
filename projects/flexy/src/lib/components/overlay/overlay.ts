import {
  booleanAttribute,
  Component,
  ElementRef,
  HostListener,
  input,
  output,
} from '@angular/core';

@Component({
  imports: [],
  selector: 'flexy-overlay',
  styleUrl: './overlay.css',
  templateUrl: './overlay.html',
  host: {
    '(click)': '_onClick($event)',
  },
})
export class FlexyOverlay {
  readonly focused = input(false, { transform: booleanAttribute });
  readonly close = output();

  constructor(readonly host?: ElementRef<HTMLElement>) {}

  private _onClick(event: Event) {
    if (
      event instanceof Event &&
      event.target instanceof Element &&
      this.host?.nativeElement.isSameNode(event.target)
    ) {
      this.close.emit();
    }
  }
}
