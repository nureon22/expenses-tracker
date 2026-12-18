import { Directive, ElementRef, input, OnDestroy, OnInit } from '@angular/core';

interface RippleOptions {
  duration: number;
  opacity: number;
  easing: string;
}

@Directive({
  selector: '[flexyRipple]',
  host: {
    '(mousedown)': '_onTouch($event)',
  },
})
export class FlexyRipple implements OnInit, OnDestroy {
  readonly options = input<RippleOptions>(
    { duration: 300, opacity: 0.12, easing: 'ease-in-out' },
    { alias: 'flexyRippleOptions' },
  );

  private container: HTMLElement | undefined;

  constructor(readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.container = document.createElement('span');
    this.container.style.cssText = `
      display: block;
      border-radius: inherit;
      overflow: hidden;
      pointer-events: none;
      position: absolute;
      inset: 0;
    `;
    this.host.nativeElement.appendChild(this.container);
    this.container;
  }

  ngOnDestroy(): void {
    this.container?.remove();
  }

  private _onTouch(event: MouseEvent | TouchEvent) {
    const container = this.container;

    if (!container) return;

    const doc = container.ownerDocument;
    const rect = container.getBoundingClientRect();
    let x: number, y: number;

    if (event instanceof MouseEvent) {
      x = event.clientX - rect.x;
      y = event.clientY - rect.y;
    } else {
      x = event.targetTouches[0]!.clientX - rect.x;
      y = event.targetTouches[0]!.clientY - rect.y;
    }

    let size = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y)) * 2;

    const effect = doc.createElement('span');
    const options = this.options();

    effect.style.cssText = `
      display: block;
      background-color: currentcolor;
      border-radius: 50%;
      opacity: ${options.opacity};
      pointer-events: none;
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      transform: translate(-50%, -50%) scale(0);
      width: ${size}px;
      height: ${size}px;
      transition-duration: ${options.duration}ms;
      transition-property: transform, opacity;
      transition-timing-function: ${options.easing}, linear;
    `;

    container.appendChild(effect);

    effect.addEventListener('transitionend', (event) => {
      if (event.propertyName == 'transform') {
        effect.style.opacity = '0';
      } else if (event.propertyName == 'opacity') {
        effect.remove();
      }
    });
    effect.addEventListener('transitioncancel', () => {
      effect.remove();
    });

    requestAnimationFrame(() => {
      if (effect.isConnected) {
        effect.style.transform = 'translate(-50%, -50%) scale(1)';
      } else {
        effect.remove();
      }
    });
  }
}
