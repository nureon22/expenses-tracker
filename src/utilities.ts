import { Timestamp } from 'firebase/firestore';

export function randomInteger(max: number) {
  return Math.floor(Math.random() * max);
}

export function isDate(date: unknown): date is Date {
  return Object.getPrototypeOf(date) === Date.prototype;
}

export function convertToDate(value: unknown): Date {
  if (value instanceof Date) {
    return value;
  }
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    return new Date(Number((value as { seconds: number }).seconds) * 1000);
  }
  return new Date(value as string | number);
}

export function convertToDateTime(value: unknown): number {
  return convertToDate(value).getTime();
}

export function uniqueId() {
  const length = 8;
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ01234567890';

  return () => {
    return Array.from({ length }, () => chars[randomInteger(chars.length)]).join('');
  };
}

export function getCurrentDateString() {
  const date = new Date();
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}
