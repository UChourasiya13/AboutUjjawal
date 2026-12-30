import { Component, ElementRef, NgZone, OnDestroy, OnInit, QueryList, ViewChildren } from '@angular/core';
import { SceneService } from './scene.service';

interface Bird { t: string; style: string; }
interface Flock { style: string; birds: Bird[]; }
interface Streak { y: number; offset: number; }

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

@Component({
  selector: 'app-scene',
  standalone: true,
  templateUrl: './scene.component.html',
  styleUrl: './scene.component.css',
})
export class SceneComponent implements OnInit, OnDestroy {
  @ViewChildren('streak') streakEls!: QueryList<ElementRef<SVGGElement>>;

  // Slow wind: each streak takes SWEEP ms to cross; a new one starts every GUST/3 ms.
  private readonly GUST = 21000;
  private readonly SWEEP = 8000;
  streaks: Streak[] = [
    { y: 198, offset: 0 },
    { y: 342, offset: 7000 },
    { y: 470, offset: 14000 },
  ];
  flocks: Flock[] = this.makeFlocks();
  stars: string[] = this.makeStars();
  private raf = 0;

  constructor(private zone: NgZone, private scene: SceneService) {}

  ngOnInit() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.zone.runOutsideAngular(() => {
      const start = performance.now();
      const loop = (now: number) => {
        this.scene.t = now - start;
        this.scene.sec = this.scene.t / 1000;
        this.scene.env = this.updateWind(this.scene.t);
        this.scene.emit();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    });
  }

  ngOnDestroy() { cancelAnimationFrame(this.raf); }

  /** Moves the wind streaks and returns the combined gust strength at screen centre. */
  private updateWind(t: number): number {
    let env = 0;
    const els = this.streakEls?.toArray() ?? [];
    this.streaks.forEach((s, i) => {
      const el = els[i]?.nativeElement;
      const p = ((t + s.offset) % this.GUST) / this.SWEEP;
      if (p > 1) { el?.setAttribute('opacity', '0'); return; }
      el?.setAttribute('transform', `translate(${(-300 + 1500 * ease(p)).toFixed(1)} ${s.y})`);
      el?.setAttribute('opacity', (Math.sin(p * Math.PI) * 0.9).toFixed(2));
      env += Math.exp(-Math.pow((p - 0.5) / 0.22, 2));
    });
    return Math.min(1, env);
  }

  /** ~110 stars, denser and brighter towards the top; a third of them twinkle. */
  private makeStars(): string[] {
    let seed = 42;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    return Array.from({ length: 110 }, (_, k) => {
      const y = Math.pow(rnd(), 1.6) * 78;            // bias to the upper sky
      const size = rnd() < 0.08 ? 2.6 : 1 + rnd() * 1.3;
      const o = (0.45 + rnd() * 0.5).toFixed(2);
      const tw = k % 3 === 0;
      return `left:${(rnd() * 100).toFixed(2)}%;top:${y.toFixed(2)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;opacity:${o};--o:${o}` +
        (tw ? `;--d:${(2.4 + rnd() * 3).toFixed(2)}s;--dl:${(-rnd() * 4).toFixed(2)}s` : '');
    });
  }

  private makeFlocks(): Flock[] {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // Just two birds, drifting slowly across the sky (one crossing takes ~75s).
    const cfg = [
      { n: 2, y: 70, s: 1.15, dur: 75, delay: -22 },
    ];

    return cfg.map((c) => ({
      style: `--y:${c.y}px;animation-duration:${c.dur}s;animation-delay:${c.delay}s`,
      birds: Array.from({ length: c.n }, (_, k) => {
        const row = Math.ceil(k / 2);
        const side = k % 2 ? 1 : -1;
        const x = -row * 38 * c.s + (rnd() - 0.5) * 8;
        const y = k === 0 ? 0 : side * row * 18 * c.s + (rnd() - 0.5) * 8;
        const sc = c.s * (0.85 + rnd() * 0.3);
        return {
          t: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(2)})`,
          style: `--fd:${(3.6 + rnd() * 1.4).toFixed(2)}s;--fdl:${(-rnd() * 3).toFixed(2)}s;--fl:${(0.8 + rnd() * 0.25).toFixed(2)}s;--fll:${(-rnd() * 0.8).toFixed(2)}s`,
        };
      }),
    }));
  }
}
