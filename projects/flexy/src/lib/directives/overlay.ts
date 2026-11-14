import { Directive, ElementRef, OnInit } from '@angular/core';

@Directive({
  selector: '[flexyOverlay]',
})
export class Overlay implements OnInit {
  constructor(readonly host?: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    if (this.host) {
      const hostElement = this.host.nativeElement;
    }
  }
}
