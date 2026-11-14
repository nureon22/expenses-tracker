import { booleanAttribute, Component, ElementRef, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'flexy-option',
  styleUrl: './option.css',
  templateUrl: './option.html',
})
export class FlexyOption {
  readonly value = input.required<string>();
  readonly selected = input<boolean>(false, { transform: booleanAttribute });

  constructor(readonly host: ElementRef<HTMLElement>) {}

  onClick(listener: (event: Event) => void) {
    this.host.nativeElement.addEventListener('click', (event) => listener(event));
  }
}
