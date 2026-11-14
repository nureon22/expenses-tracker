import { Component, contentChildren, ElementRef, OnInit, signal, viewChild } from '@angular/core';
import { FlexyOverlay } from '../overlay/overlay';
import { FlexyMenuItem } from './menu-item.directive';
import { FlexyMenuTriggerFor } from './menu-trigger-for.directive';
import { isChildOf, onClickOutside } from '../../utils';

@Component({
  imports: [FlexyOverlay],
  selector: 'flexy-menu',
  styleUrl: './menu.css',
  templateUrl: './menu.html',
})
export class FlexyMenu implements OnInit {
  readonly items = contentChildren(FlexyMenuItem);
  readonly isOpened = signal(false);
  readonly position = signal<[number, number]>([0, 0]);
  readonly anchor = signal<FlexyMenuTriggerFor | null>(null);
  readonly menuTransformOrigin = signal('center center');

  readonly container = viewChild<ElementRef<HTMLElement> | undefined>('container');

  constructor(readonly host?: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.items().forEach((item) => {
      item.onSelect.subscribe(() => {
        this.close();
      });
    });
  }

  autoPositional() {
    const anchorRect = this.anchor()?.host?.nativeElement.getBoundingClientRect();
    const containerRect = this.container()?.nativeElement.getBoundingClientRect();
    let transformOrigin = ['center', 'center'];

    if (!anchorRect || !containerRect) {
      return;
    }

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    let x: number, y: number;

    if (anchorRect.left + containerRect.width < viewportWidth) {
      x = anchorRect.left;
      transformOrigin[0] = 'left';
    } else {
      x = anchorRect.right - containerRect.width;
      transformOrigin[0] = 'right';
    }

    if (anchorRect.bottom + containerRect.height < viewportHeight) {
      y = anchorRect.bottom;
      transformOrigin[1] = 'top';
    } else {
      y = anchorRect.top - containerRect.height;
      transformOrigin[1] = 'bottom';
    }

    this.menuTransformOrigin.set(transformOrigin.join(' '));
    this.position.set([x, y]);
  }

  open() {
    requestAnimationFrame(() => this.autoPositional());
    this.isOpened.set(true);
  }

  close() {
    this.isOpened.set(false);
  }
}
