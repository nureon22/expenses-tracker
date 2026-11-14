import { Directive, ElementRef, input, OnInit } from '@angular/core';
import { FlexyMenu } from './menu';

@Directive({
  selector: '[flexyMenuTriggerFor]',
  host: {
    '(click)': '_onClick($event)',
  },
})
export class FlexyMenuTriggerFor implements OnInit {
  readonly menu = input.required<FlexyMenu>({ alias: 'flexyMenuTriggerFor' });

  constructor(readonly host?: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.menu().anchor.set(this);
  }

  private _onClick(event: PointerEvent) {
    this.menu().open();
  }
}
