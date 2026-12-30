import { Component, inject } from '@angular/core';
import { ThemeService } from '../theme.service';
import { TransitionService } from '../transition.service';

/**
 * The sun (day) / moon (night) in the top-right corner. It is a button: clicking it morphs the
 * sun into the moon (or back) while the whole theme is revealed from it. Only transform and
 * opacity animate, so it never repaints.
 */
@Component({
  selector: 'app-sky-toggle',
  standalone: true,
  template: `
    <button type="button" class="orb" [class.night]="theme.theme() === 'night'" [class.away]="t.phase() !== 'idle'"
            (click)="toggle($event)" [disabled]="t.phase() !== 'idle'"
            [attr.aria-label]="theme.theme() === 'day' ? 'Switch to night theme' : 'Switch to day theme'"
            [attr.aria-pressed]="theme.theme() === 'night'"
            [attr.title]="theme.theme() === 'day' ? 'Night mode' : 'Day mode'">
      <span class="sun-rays"></span>
      <span class="sun-halo"></span>
      <span class="moon-halo"></span>
      <span class="sun-disc"></span>
      <span class="moon-disc"><i class="c1"></i><i class="c2"></i><i class="c3"></i></span>
    </button>
  `,
  styles: [`
    :host { position: fixed; left: 88%; top: 9%; z-index: 15; transform: translate(-50%, -50%); }
    .orb {
      position: relative; display: block; width: clamp(64px, 6.4vw, 112px); aspect-ratio: 1; padding: 0; border: 0;
      border-radius: 50%; background: none; cursor: pointer; transition: transform .35s cubic-bezier(.3, 1.4, .5, 1), opacity .3s ease;
      -webkit-tap-highlight-color: transparent;
    }
    .orb:hover { transform: scale(1.07); }
    .orb:active { transform: scale(.96); }
    .orb:focus-visible { outline: 2px solid rgba(255, 255, 255, .9); outline-offset: 8px; }
    /* fade out while the camera flies between screens */
    .orb.away { opacity: 0; pointer-events: none; }
    .orb > span { position: absolute; border-radius: 50%; pointer-events: none; transition: opacity .7s ease, transform .9s cubic-bezier(.5, 0, .2, 1); }

    /* ── Sun ── */
    .sun-disc {
      inset: 0;
      background: radial-gradient(circle at 46% 42%, #FFFFFF 0%, #FFFCEB 38%, #FFEFB0 72%, #FFE08A 100%);
      box-shadow: 0 0 22px 8px rgba(255, 246, 205, .85), 0 0 70px 30px rgba(255, 236, 170, .45);
    }
    .sun-halo {
      inset: -120%;
      background: radial-gradient(circle, rgba(255, 249, 220, .55) 0%, rgba(255, 240, 190, .22) 34%, rgba(255, 240, 190, 0) 66%);
      animation: breathe 7s ease-in-out infinite;
    }
    .sun-rays {
      inset: -95%;
      background: repeating-conic-gradient(from 0deg, rgba(255, 250, 225, .2) 0deg 5deg, rgba(255, 250, 225, 0) 5deg 22deg);
      -webkit-mask-image: radial-gradient(circle, #000 18%, transparent 68%);
      mask-image: radial-gradient(circle, #000 18%, transparent 68%);
      animation: turn 120s linear infinite;
    }

    /* ── Moon ── */
    .moon-disc {
      inset: 6%; opacity: 0; transform: rotate(-40deg) scale(.6);
      background: radial-gradient(circle at 38% 34%, #FFFFFF 0%, #EEF2FA 40%, #CBD5E8 85%, #B7C3DC 100%);
      box-shadow: 0 0 20px 6px rgba(205, 220, 255, .5), 0 0 60px 24px rgba(160, 185, 245, .22), inset -8px -6px 14px rgba(120, 140, 185, .35);
    }
    .moon-disc i { position: absolute; border-radius: 50%; background: rgba(140, 158, 196, .38); box-shadow: inset 1px 1px 2px rgba(90, 108, 150, .35); }
    .moon-disc .c1 { width: 22%; height: 22%; left: 52%; top: 24%; }
    .moon-disc .c2 { width: 14%; height: 14%; left: 28%; top: 56%; }
    .moon-disc .c3 { width: 10%; height: 10%; left: 62%; top: 64%; }
    .moon-halo {
      inset: -90%; opacity: 0;
      background: radial-gradient(circle, rgba(190, 210, 255, .28) 0%, rgba(150, 175, 240, .1) 36%, rgba(150, 175, 240, 0) 66%);
    }

    /* ── Morph: the sun shrinks and fades, its rays fold in; the moon turns in ── */
    .night .sun-disc { opacity: 0; transform: scale(.55); }
    .night .sun-rays { opacity: 0; transform: scale(.4) rotate(90deg); }
    .night .sun-halo { opacity: 0; }
    .night .moon-disc { opacity: 1; transform: none; }
    .night .moon-halo { opacity: 1; }

    @keyframes breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.08); } }
    @keyframes turn { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .sun-halo, .sun-rays { animation: none; } }
  `],
})
export class SkyToggleComponent {
  theme = inject(ThemeService);
  t = inject(TransitionService);

  toggle(e: MouseEvent) {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.theme.toggle(r.left + r.width / 2, r.top + r.height / 2);
  }
}
