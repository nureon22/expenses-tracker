import { booleanAttribute, Component, input } from '@angular/core';
import { FlexyRipple } from '../../directives/ripple';

@Component({
  imports: [],
  selector: '[flexyButton]',
  styleUrl: './button.css',
  templateUrl: './button.html',
  hostDirectives: [
    {
      directive: FlexyRipple,
    },
  ],
  host: {
    '[attr.data-appearance]': 'appearance()',
    '[attr.data-icon]': 'icon()',
    '[attr.data-rounded]': 'rounded()',
  },
})
export class FlexyButton {
  readonly appearance = input<'default' | 'filled' | 'outlined' | 'tonal'>('default');
  readonly icon = input<boolean>(false, { transform: booleanAttribute });
  readonly rounded = input<boolean>(false, { transform: booleanAttribute });
}
