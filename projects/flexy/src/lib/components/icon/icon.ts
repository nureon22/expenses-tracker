import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
  numberAttribute,
  OnChanges,
  signal,
  SimpleChanges,
} from '@angular/core';
import { ClientStorage } from '../../client-storage';
import { titleCase } from '../../utils';

@Component({
  imports: [],
  selector: 'flexy-icon',
  styleUrl: './icon.css',
  templateUrl: './icon.html',
})
export class FlexyIcon implements OnChanges {
  readonly clientStorage = inject(ClientStorage);

  readonly name = input.required<string>();
  readonly ariaLabel = computed(() => titleCase(this.name().replace('_', ' ')));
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
    return new Promise((resolve) => {
      const cachedIcons = this.getIconCache();
      const key = `${name}${filled ? '-filled' : ''}`;

      if (cachedIcons[key]) {
        return resolve(cachedIcons[key]);
      }

      const baseUrl = 'https://fonts.gstatic.com/render/v1/Material+Symbols+Outlined/24px';
      const url = `${baseUrl}/${name}.svg?var=opsz,wght,FILL,GRAD@24,400,${+filled},0`;

      const req = (() => {
        if (!FlexyIcon.pendingRequests.has(url)) {
          FlexyIcon.pendingRequests.set(url, fetch(url, { cache: 'force-cache' }));
        }
        return FlexyIcon.pendingRequests.get(url)!;
      })();

      req.then(async (response) => {
        if (response.ok) {
          const content = await response.clone().text();
          const path = this.getSVGPath(content);

          if (path) {
            this.updateIconCache((icons) => {
              return { ...icons, [key]: path };
            });
            resolve(path);
          }
        }
      });
    });
  }

  getIconCache() {
    const icons: { [key: string]: string } = {};

    try {
      const raw = localStorage.getItem('flexy-icons') || '{}';
      const data = JSON.parse(raw);
      Object.assign(icons, data);
    } catch {}

    return icons;
  }

  updateIconCache(fn: (icons: { [key: string]: string }) => { [key: string]: string }) {
    const icons = fn(this.getIconCache());
    localStorage.setItem('flexy-icons', JSON.stringify(icons));
  }

  getSVGPath(content: string): string | null {
    const doc = new DOMParser().parseFromString(content, 'image/svg+xml');
    return doc.querySelector('svg path')?.getAttribute('d') || null;
  }

  static pendingRequests: Map<string, Promise<Response>> = new Map();
}
