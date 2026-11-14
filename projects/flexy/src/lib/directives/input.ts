import {
  Directive,
  ElementRef,
  HostListener,
  input,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';

@Directive({
  selector: 'input[flexyInput]',
})
export class FlexyInput implements OnInit, OnDestroy {
  readonly isFocused = signal(false);
  readonly isValid = signal(true);
  readonly value = signal('');
  readonly type = input('text');

  constructor(readonly host: ElementRef<HTMLInputElement>) {}

  ngOnInit(): void {
    this.value.set(this.host.nativeElement.value || '');
  }

  ngOnDestroy(): void {}

  @HostListener('focus', ['$event'])
  private _onFocus(event: FocusEvent) {
    this.isFocused.set(true);
  }

  @HostListener('blur', ['$event'])
  private _onBlur(event: FocusEvent) {
    this.isFocused.set(false);
  }

  @HostListener('input', ['$event'])
  private _onInput(event: InputEvent) {
    this.value.set(this.host.nativeElement.value);
    this.isValid.set(this.host.nativeElement.checkValidity());
  }
}
