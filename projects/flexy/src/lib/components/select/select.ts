import {
  AfterContentInit,
  Component,
  contentChildren,
  ElementRef,
  HostListener,
  input,
  model,
  OnInit,
  signal,
} from '@angular/core';
import { FlexyOption } from '../option/option';
import { elementAt } from 'rxjs';
import { onClickOutside } from '../../utils';

@Component({
  imports: [],
  selector: 'flexy-select',
  styleUrl: './select.css',
  templateUrl: './select.html',
  host: {
    tabindex: '0',
  },
})
export class FlexySelect implements OnInit, AfterContentInit {
  readonly name = input('');
  readonly value = model('');
  readonly touched = signal(false);

  readonly options = contentChildren(FlexyOption);
  readonly displayText = signal<string | null>(null);
  readonly isOptionsOpened = signal(false);

  readonly isFocused = signal(false);
  readonly isValid = signal(true);

  constructor(readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    onClickOutside(this.host.nativeElement, () => {
      this.isOptionsOpened.set(false);
    });
  }

  ngAfterContentInit(): void {
    const currentValue = this.value();
    const selectedOption = this.options().filter((option) => option.value() == currentValue)[0];

    if (selectedOption) {
      this.selectOption(selectedOption);
    }

    for (const option of this.options()) {
      option.onClick(() => {
        this.displayText.set(option.host.nativeElement.textContent || option.value());
        this.value.set(option.value());
      });
      if (!selectedOption && option.selected()) {
        this.selectOption(option);
      }
    }
  }

  selectOption(option: FlexyOption) {
    this.value.set(option.value());
    this.displayText.set(option.host.nativeElement.textContent || option.value());
  }

  @HostListener('click')
  private _onClick() {
    this.isOptionsOpened.set(!this.isOptionsOpened());
  }

  @HostListener('keydown', ['$event'])
  private _onKeydown(event: KeyboardEvent) {
    switch (event.key) {
      case ' ':
        event.preventDefault();
        this.isOptionsOpened.set(!this.isOptionsOpened());
        break;
      case 'Escape':
        this.isOptionsOpened.set(false);
    }
  }

  @HostListener('focus')
  private _onFocus() {
    this.isFocused.set(true);
  }

  @HostListener('blur')
  private _onBlur() {
    this.isFocused.set(false);
  }
}
