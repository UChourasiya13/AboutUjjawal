import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, QueryList, ViewChildren, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { TransitionService } from '../transition.service';
import { ABOUT, CONTACT, EDUCATION, LOCALE, NAV, PROJECTS, Rich, WORK } from '../content';

@Component({
  selector: 'app-page',
  standalone: true,
  templateUrl: './page.component.html',
  styleUrl: './page.component.css',
})
export class PageComponent implements AfterViewInit, OnDestroy {
  private router = inject(Router);
  t = inject(TransitionService);
  id = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      map((p) => {
        const id = p.get('id') ?? '';
        if (!NAV.some((n) => n.id === id)) this.router.navigate(['/']);
        return id;
      }),
    ),
    { initialValue: '' },
  );
  /** The section that follows the current one (null on the last). */
  next = () => { const i = NAV.findIndex((n) => n.id === this.id()); return NAV[i + 1] ?? null; };
  go(ev: Event, url: string) { ev.preventDefault(); this.t.go(url); }
  title = () => NAV.find((n) => n.id === this.id())?.label ?? '';
  isHl = (part: Rich[number]): part is { hl: string } => typeof part !== 'string';

  about = ABOUT;
  work = WORK;
  education = EDUCATION;
  projects = PROJECTS;
  contact = CONTACT;

  /** Live local-time clock for the About "At a glance" block. */
  private fmt = new Intl.DateTimeFormat('en-GB', { timeZone: LOCALE.timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  clock = signal(this.now());
  tz = LOCALE.label;
  private timer = setInterval(() => this.clock.set(this.now()), 1000);
  private now() { return this.fmt.format(new Date()); }

  /*
   * Cursor parallax, measured from the reference (20 fps tracking): the whole section (panel +
   * footer) slides AWAY from the cursor — up to ~18px sideways and ~14px vertically at the
   * screen edges — with no tilt or scale, and eases in over ~300ms. The sky stays put.
   */
  @ViewChildren('mover') private movers!: QueryList<ElementRef<HTMLElement>>;
  private zone = inject(NgZone);
  private tx = 0; private ty = 0; private cx = 0; private cy = 0; private raf = 0;
  private onMove = (e: MouseEvent) => {
    this.tx = -(e.clientX / innerWidth - 0.5) * 36;
    this.ty = -(e.clientY / innerHeight - 0.5) * 28;
    if (!this.raf) this.raf = requestAnimationFrame(this.step);
  };
  private step = () => {
    this.cx += (this.tx - this.cx) * 0.1;
    this.cy += (this.ty - this.cy) * 0.1;
    const el = this.movers?.last?.nativeElement;
    if (el) el.style.transform = `translate3d(${this.cx.toFixed(2)}px, ${this.cy.toFixed(2)}px, 0)`;
    // keep animating until it has settled, then sleep until the cursor moves again
    this.raf = Math.abs(this.tx - this.cx) + Math.abs(this.ty - this.cy) > 0.05 ? requestAnimationFrame(this.step) : 0;
  };

  ngAfterViewInit() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.zone.runOutsideAngular(() => addEventListener('mousemove', this.onMove, { passive: true }));
    // a new section mounts already offset for where the cursor is, so it doesn't jump on first move
    this.movers.changes.subscribe(() => {
      const el = this.movers.last?.nativeElement;
      if (el) el.style.transform = `translate3d(${this.cx.toFixed(2)}px, ${this.cy.toFixed(2)}px, 0)`;
    });
  }

  ngOnDestroy() {
    clearInterval(this.timer);
    removeEventListener('mousemove', this.onMove);
    cancelAnimationFrame(this.raf);
  }
}
