import { Injectable, signal } from '@angular/core';

export type Theme = 'day' | 'night';
const KEY = 'theme';

/**
 * Day/night theme. The choice lives on <html data-theme> (all colours are CSS tokens in
 * styles.css) and in localStorage; index.html applies the saved value before Angular boots.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>(document.documentElement.dataset['theme'] === 'night' ? 'night' : 'day');

  /** Switch theme; the new one grows as a circle out of (x, y), the sun/moon position. */
  toggle(x: number, y: number) {
    const next: Theme = this.theme() === 'day' ? 'night' : 'day';
    const apply = () => {
      document.documentElement.dataset['theme'] = next;
      this.theme.set(next);
      try { localStorage.setItem(KEY, next); } catch { /* storage unavailable */ }
    };
    const vt = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition;
    if (!vt || matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return; }
    const root = document.documentElement.style;
    root.setProperty('--vt-x', `${x}px`);
    root.setProperty('--vt-y', `${y}px`);
    // radius that reaches the farthest corner from the click point
    root.setProperty('--vt-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    vt.call(document, apply);
  }
}
