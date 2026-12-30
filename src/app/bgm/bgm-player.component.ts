import { Component, ElementRef, HostListener, ViewChild, computed, inject, signal } from '@angular/core';
import { BgmService } from './bgm.service';

const pad = (n: number) => String(n).padStart(2, '0');
const clock = (s: number) => (isFinite(s) && s > 0 ? `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}` : '0:00');

/** Floating "♪ BGM" button (bottom right) with a frosted mini-player above it. */
@Component({
  selector: 'app-bgm-player',
  standalone: true,
  template: `
    @if (open()) {
      <section id="bgm-card" class="card" role="dialog" aria-label="Background music player">
        <div class="head">
          <img class="cover" [src]="bgm.track().cover" alt="" width="64" height="64" />
          <div class="meta">
            <div class="status">
              <span class="state" [class.on]="bgm.playing()" [class.err]="bgm.error()" [attr.title]="bgm.error() ? 'Add ' + bgm.track().src.replace('assets/', 'src/assets/') : null"><i></i>{{ bgm.error() ? 'File missing' : bgm.playing() ? 'Playing' : 'Paused' }}</span>
              <span class="count" [attr.aria-label]="'Track ' + (bgm.index() + 1) + ' of ' + bgm.tracks.length">{{ counter() }}</span>
            </div>
            <h3 class="title">{{ bgm.track().title }}</h3>
            <p class="sub">{{ bgm.track().subtitle }}</p>
          </div>
        </div>

        <div class="seek" [style.--p]="progress()">
          <div class="dots" aria-hidden="true"><div class="fill"></div></div>
          <input type="range" min="0" [max]="bgm.duration() || 0" step="0.1" [value]="bgm.current()"
                 [disabled]="!bgm.duration()" aria-label="Seek" [attr.aria-valuetext]="time() + ' of ' + total()"
                 (input)="bgm.seek(+$any($event.target).value)" />
        </div>

        <div class="controls">
          <span class="time">{{ time() }}</span>
          <div class="buttons">
            <button type="button" class="ctl" (click)="bgm.prev()" aria-label="Previous track">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14M19 6l-9 6 9 6z"/></svg>
            </button>
            <button type="button" class="ctl play" (click)="bgm.toggle()" [attr.aria-label]="bgm.playing() ? 'Pause' : 'Play'" [attr.aria-pressed]="bgm.playing()">
              @if (bgm.playing()) {
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>
              } @else {
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
              }
            </button>
            <button type="button" class="ctl" (click)="bgm.next()" aria-label="Next track">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 5v14M5 6l9 6-9 6z"/></svg>
            </button>
          </div>
          <span class="time end">{{ total() }}</span>
        </div>

        <div class="volume" [style.--v]="volPct() + '%'">
          <span class="pct">{{ volPct() }}%</span>
          <input type="range" min="0" max="100" step="1" [value]="volPct()" aria-label="Volume"
                 (input)="bgm.setVolume(+$any($event.target).value / 100)" />
        </div>
      </section>
    }

    <button #trigger type="button" class="trigger" [class.playing]="bgm.playing()" (click)="open.set(!open())"
            [attr.aria-expanded]="open()" aria-controls="bgm-card" aria-label="Background music">
      <svg class="note" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>
      <span>BGM</span>
      <span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>
  `,
  styles: [`
    :host { position: fixed; right: clamp(14px, 2vw, 28px); bottom: clamp(14px, 2.4vh, 28px); z-index: 1100;
            display: flex; flex-direction: column; align-items: flex-end; gap: 12px; font-family: inherit; }

    /* ── Trigger: same glass pill as the section footer buttons ── */
    .trigger {
      display: inline-flex; align-items: center; gap: 8px; cursor: pointer;
      padding: 10px 16px 10px 13px; border-radius: 999px; font-family: inherit; font-size: 12.5px; font-weight: 600; line-height: 1; letter-spacing: .14em; color: var(--ink);
      background: var(--pill); border: 1px solid var(--glass-border-2);
      backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
      box-shadow: 0 8px 22px var(--sh-1); transition: transform .2s ease, background .2s ease, box-shadow .2s ease;
    }
    .trigger:hover { transform: translateY(-1px); background: var(--pill-hover); }
    .trigger:focus-visible, .ctl:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
    .trigger[aria-expanded="true"] { background: var(--pill-hover); box-shadow: 0 8px 22px var(--sh-2), inset 0 0 0 1px var(--accent-ring); }
    .note { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .eq { display: none; align-items: flex-end; gap: 2px; height: 12px; }
    .eq i { width: 2.5px; background: var(--accent); border-radius: 2px; animation: eq .9s ease-in-out infinite; transform-origin: bottom; height: 100%; }
    .eq i:nth-child(2) { animation-delay: -.3s; } .eq i:nth-child(3) { animation-delay: -.6s; }
    .trigger.playing .eq { display: inline-flex; }
    @keyframes eq { 0%, 100% { transform: scaleY(.3); } 50% { transform: scaleY(1); } }

    /* ── Card: same frosted glass as the section panels ── */
    .card {
      width: min(340px, calc(100vw - 28px)); padding: 18px 18px 16px; border-radius: 22px; color: var(--ink-2);
      background: linear-gradient(160deg, var(--card-a) 0%, var(--card-b) 100%);
      border: 1px solid var(--glass-border-2);
      backdrop-filter: blur(14px) saturate(1.1); -webkit-backdrop-filter: blur(14px) saturate(1.1);
      box-shadow: 0 24px 60px var(--sh-2), inset 0 1px 0 var(--soft-hover);
      transform-origin: 100% 100%; animation: pop .22s cubic-bezier(.2, .8, .3, 1);
    }
    @keyframes pop { from { opacity: 0; transform: translateY(8px) scale(.96); } }
    .head { display: flex; gap: 14px; align-items: center; }
    .cover { width: 64px; height: 64px; border-radius: 14px; flex: none; object-fit: cover;
             box-shadow: 0 6px 16px var(--sh-2), inset 0 0 0 1px var(--glass-inset); }
    .meta { min-width: 0; flex: 1; }
    .status { display: flex; justify-content: space-between; align-items: center; font-size: 10.5px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; }
    .state { display: inline-flex; align-items: center; gap: 6px; color: var(--muted); }
    .state i { width: 6px; height: 6px; border-radius: 50%; background: var(--dot); }
    .state.err { color: #B4533A; } .state.err i { background: #D9785E; }
    .state.on { color: var(--accent); } .state.on i { background: var(--accent); animation: blip 1.6s ease-in-out infinite; }
    @keyframes blip { 50% { opacity: .35; } }
    .count { color: var(--muted); font-variant-numeric: tabular-nums; letter-spacing: .1em; }
    .title { font-size: 17px; font-weight: 600; color: var(--ink); margin: 5px 0 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: -.01em; }
    .sub { font-size: 10.5px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--muted-2); }

    /* dotted progress line; a transparent native range sits on top for seeking + a11y */
    .seek { position: relative; height: 18px; margin: 16px 0 6px; }
    .dots, .fill { position: absolute; left: 0; top: 50%; height: 3px; transform: translateY(-50%); }
    .dots { right: 0; background: radial-gradient(circle, var(--line-dots) 1.1px, transparent 1.4px) 0 50% / 6px 3px repeat-x; }
    .fill { width: calc(var(--p, 0) * 100%); background: radial-gradient(circle, var(--accent) 1.3px, transparent 1.6px) 0 50% / 6px 3px repeat-x; }
    .seek input { position: absolute; inset: 0; width: 100%; margin: 0; opacity: 0; cursor: pointer; }
    .seek input:disabled { cursor: default; }
    .seek:has(input:focus-visible) .dots { outline: 2px solid var(--accent); outline-offset: 6px; border-radius: 4px; }

    .controls { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; }
    .time { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }
    .time.end { text-align: right; }
    .buttons { display: flex; align-items: center; gap: 14px; }
    .ctl { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; border: 0; cursor: pointer; color: var(--ink-3); background: transparent; transition: background .2s ease, color .2s ease, transform .15s ease; }
    .ctl:hover { background: var(--soft-hover); color: var(--ink); }
    .ctl:active { transform: scale(.94); }
    .ctl svg { width: 18px; height: 18px; fill: currentColor; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .ctl.play { width: 54px; height: 54px; color: var(--accent);
                background: linear-gradient(180deg, var(--btn-a), var(--btn-b));
                box-shadow: 0 8px 20px var(--sh-2), inset 0 0 0 1px var(--btn-inset); }
    .ctl.play:hover { background: var(--btn-solid); color: var(--accent-strong); }
    .ctl.play svg { width: 22px; height: 22px; }

    .volume { display: flex; align-items: center; gap: 14px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line); }
    .pct { width: 38px; font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }
    .volume input { flex: 1; height: 18px; margin: 0; background: transparent; cursor: pointer; -webkit-appearance: none; appearance: none; }
    .volume input::-webkit-slider-runnable-track { height: 4px; border-radius: 4px; background: linear-gradient(to right, var(--accent) var(--v), var(--line-mid) var(--v)); }
    .volume input::-moz-range-track { height: 4px; border-radius: 4px; background: var(--line-mid); }
    .volume input::-moz-range-progress { height: 4px; border-radius: 4px; background: var(--accent); }
    .volume input::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; margin-top: -5px; border-radius: 50%; background: var(--btn-solid); border: 3px solid var(--accent); box-shadow: 0 2px 6px var(--sh-3); }
    .volume input::-moz-range-thumb { width: 10px; height: 10px; border-radius: 50%; background: var(--btn-solid); border: 3px solid var(--accent); }
    .volume input:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; border-radius: 4px; }

    @media (prefers-reduced-motion: reduce) { .eq i, .state.on i, .card { animation: none; } }
  `],
})
export class BgmPlayerComponent {
  bgm = inject(BgmService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  @ViewChild('trigger', { static: true }) private trigger!: ElementRef<HTMLButtonElement>;
  open = signal(false);

  counter = computed(() => `${pad(this.bgm.index() + 1)} / ${pad(this.bgm.tracks.length)}`);
  time = computed(() => clock(this.bgm.current()));
  total = computed(() => clock(this.bgm.duration()));
  progress = computed(() => (this.bgm.duration() ? Math.min(1, this.bgm.current() / this.bgm.duration()) : 0));
  volPct = computed(() => Math.round(this.bgm.volume() * 100));

  /** Esc closes the card and puts focus back on the button. */
  @HostListener('document:keydown.escape')
  onEscape() {
    if (!this.open()) return;
    this.open.set(false);
    this.trigger.nativeElement.focus();
  }

  /** Clicking anywhere outside closes the card. */
  @HostListener('document:pointerdown', ['$event'])
  onOutside(e: PointerEvent) {
    if (this.open() && !this.host.nativeElement.contains(e.target as Node)) this.open.set(false);
  }
}
