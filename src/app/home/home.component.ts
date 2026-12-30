import { Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { TransitionService } from '../transition.service';
import { NavComponent } from '../nav/nav.component';
import { SceneService } from '../scene/scene.service';
import { WindSwayDirective } from '../scene/wind-sway.directive';
import { PROFILE } from '../content';

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [NavComponent, WindSwayDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit, OnDestroy {
  @ViewChild('stage', { static: true }) stage!: ElementRef<HTMLElement>;
  @ViewChild('waveBody', { static: true }) waveBody!: ElementRef<HTMLElement>;
  @ViewChild('waveHand', { static: true }) waveHand!: ElementRef<HTMLElement>;
  @ViewChild('namaste', { static: true }) namaste!: ElementRef<HTMLElement>;
  @ViewChild('ticks', { static: true }) ticks!: ElementRef<SVGElement>;
  @ViewChild('lidL', { static: true }) lidL!: ElementRef<SVGElement>;
  @ViewChild('lidR', { static: true }) lidR!: ElementRef<SVGElement>;

  t = inject(TransitionService);
  profile = PROFILE;
  private off?: () => void;

  constructor(private scene: SceneService) {}

  ngOnInit() { this.off = this.scene.subscribe((s) => this.frame(s)); }
  ngOnDestroy() { this.off?.(); }

  /** 9s storyboard: wave 0–3.6s → Namaste 3.6–4.7s → hold to 7.7s → back to wave by 9s. */
  private frame(s: SceneService) {
    const CYCLE = 9000, BLINK = 4200;
    const e = s.t % CYCLE;
    const sec = s.sec;

    let blend: number; // 0 = waving, 1 = Namaste
    if (e < 3600) blend = 0;
    else if (e < 4700) blend = easeInOutCubic(clamp01((e - 3600) / 1100));
    else if (e < 7700) blend = 1;
    else blend = 1 - easeInOutCubic(clamp01((e - 7700) / 1300));
    const waveOpacity = 1 - blend;

    // Wrist-only rotation keeps the cut-out seams hidden
    this.waveHand.nativeElement.style.transform = `rotate(${(Math.sin(sec * 5.8) * 6 * waveOpacity).toFixed(2)}deg)`;
    this.waveBody.nativeElement.style.opacity = waveOpacity.toFixed(3);
    this.waveHand.nativeElement.style.opacity = waveOpacity.toFixed(3);
    this.namaste.nativeElement.style.opacity = blend.toFixed(3);

    const t = this.ticks.nativeElement.style;
    t.opacity = (waveOpacity * (0.72 + 0.28 * Math.sin(sec * 7.2))).toFixed(3);
    t.transform = `scale(${(0.92 + 0.1 * Math.sin(sec * 7.2)).toFixed(3)})`;

    // Breathing + breeze sway + Namaste nod, plus a push from wind gusts
    const gust = Math.sin(sec * 4.2 + 0.2) * s.env;
    const x = gust * 4.5;
    const y = Math.sin(sec * 2.0) * 1.6 + blend * 2.5;
    const rot = Math.sin(sec * 1.35) * 0.65 + blend * 1.1 + gust * 1.1;
    this.stage.nativeElement.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;

    const bt = s.t % BLINK;
    const blink = bt > 3950 && bt < 4120 ? Math.sin(((bt - 3950) / 170) * Math.PI) : 0;
    const sc = `scaleY(${blink.toFixed(2)})`;
    this.lidL.nativeElement.style.transform = sc;
    this.lidR.nativeElement.style.transform = sc;
  }
}
