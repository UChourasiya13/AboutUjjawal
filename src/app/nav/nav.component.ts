import { Component, inject } from '@angular/core';
import { TransitionService } from '../transition.service';
import { NAV } from '../content';

@Component({
  selector: 'app-nav',
  standalone: true,
  template: `
    <nav class="nav-pill" aria-label="Primary sections">
      @for (item of items; track item.id) {
        <a class="nav-item" [href]="'#/' + item.id" (click)="open($event, item.id)">{{ item.label }}</a>
      }
    </nav>
  `,
  styles: [`
    .nav-pill {
      display: inline-flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px 24px;
      max-width: calc(100vw - 32px); padding: 11px 28px; border-radius: 9999px;
      background: var(--nav-bg); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
      border: 1px solid var(--nav-border);
      box-shadow: 0 10px 28px var(--sh-1), inset 0 1px 0 var(--nav-inset);
    }
    .nav-item {
      position: relative; font-size: 13.5px; font-weight: 500; color: var(--ink-2);
      text-decoration: none; padding: 3px 2px; cursor: pointer; white-space: nowrap;
      transition: color .2s ease, transform .2s ease;
    }
    .nav-item:hover { color: var(--ink); transform: translateY(-1px); }
    .nav-item.active { font-weight: 700; color: var(--ink); }
    .nav-item::after {
      content: ""; position: absolute; left: 0; right: 0; bottom: -2px; height: 2px;
      border-radius: 2px; background: var(--ink); transform: scaleX(0); transition: transform .22s ease;
    }
    .nav-item.active::after, .nav-item:hover::after { transform: scaleX(1); }
    @media (max-width: 600px) { .nav-pill { gap: 6px 14px; padding: 10px 16px; } .nav-item { font-size: 12px; } }
  `],
})
export class NavComponent {
  private t = inject(TransitionService);
  items = NAV;

  open(ev: Event, id: string) {
    ev.preventDefault();
    this.t.go('/' + id);
  }
}
