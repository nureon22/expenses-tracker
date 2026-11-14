import { Service } from '@angular/core';

interface CacheItem {
  content: unknown;
  creation: number;
  expiration: number;
  modification: number;
}

@Service()
export class ClientStorage {
  getRaw(key: string): CacheItem | null {
    try {
      const item = JSON.parse(localStorage.getItem(key) || '{}');

      if (this.validate(item) && item.expiration > Date.now()) {
        return item;
      }
    } catch {}

    return null;
  }

  get(key: string): unknown | null {
    return this.getRaw(key)?.content ?? null;
  }

  set(key: string, content: unknown, expiration: number) {
    const now = Date.now();
    const item = this.getRaw(key) || { creation: now };

    Object.assign(item, { content, modification: now, expiration });
    localStorage.setItem(key, JSON.stringify(item));
  }

  private _isPlainObject(obj: unknown): obj is Record<string, unknown> {
    if (typeof obj === 'object' && obj !== null) {
      let prototype = Object.getPrototypeOf(obj);
      return prototype === Object.prototype || prototype === null;
    }
    return false;
  }

  private validate(item: unknown): item is CacheItem {
    if (this._isPlainObject(item)) {
      if (typeof item['creation'] !== 'number') return false;
      if (typeof item['expiration'] !== 'number') return false;
      if (typeof item['modification'] !== 'number') return false;

      return 'content' in item;
    }
    return false;
  }
}
