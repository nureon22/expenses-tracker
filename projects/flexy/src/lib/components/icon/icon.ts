import {
  booleanAttribute,
  Component,
  inject,
  input,
  numberAttribute,
  OnChanges,
  signal,
  SimpleChanges,
} from '@angular/core';
import { ClientStorage } from '../../client-storage';

@Component({
  imports: [],
  selector: 'flexy-icon',
  styleUrl: './icon.css',
  templateUrl: './icon.html',
})
export class FlexyIcon implements OnChanges {
  readonly clientStorage = inject(ClientStorage);

  readonly name = input.required<string>();
  readonly filled = input<boolean>(false, { transform: booleanAttribute });
  readonly size = input<number>(24, { transform: numberAttribute });

  readonly svgPath = signal<string>('');

  ngOnChanges(changes: SimpleChanges): void {
    this.loadIcon({
      name: this.name(),
      filled: this.filled(),
    }).then((path) => {
      this.svgPath.set(path);
    });
  }

  loadIcon({ name, filled }: { name: string; filled: boolean }): Promise<string> {
    const baseUrl = 'https://fonts.gstatic.com/render/v1/Material+Symbols+Outlined/24px';
    const url = `${baseUrl}/${name}.svg?var=opsz,wght,FILL,GRAD@24,400,${+filled},0`;

    return new Promise((resolve) => {
      const req = (() => {
        if (!FlexyIcon.pendingRequests.has(url)) {
          FlexyIcon.pendingRequests.set(url, fetch(url, { cache: 'force-cache' }));
        }
        return FlexyIcon.pendingRequests.get(url)!;
      })();

      req.then(async (response) => {
        if (response.ok) {
          const content = await response.clone().text();
          const doc = new DOMParser().parseFromString(content, 'image/svg+xml');
          const path = doc.querySelector('svg path')?.getAttribute('d');

          if (path) {
            resolve(path);
          }
        }
      });
    });
  }

  static pendingRequests: Map<string, Promise<Response>> = new Map();
}
