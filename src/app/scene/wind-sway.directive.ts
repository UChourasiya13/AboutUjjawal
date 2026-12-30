import { Directive, ElementRef, Input, OnDestroy, OnInit } from '@angular/core';
import { SceneService } from './scene.service';

export interface SwayConfig { x: number; r: number; p: number; }

/** Gently sways the element while a wind gust passes. x = px, r = degrees, p = phase offset. */
@Directive({ selector: '[windSway]', standalone: true })
export class WindSwayDirective implements OnInit, OnDestroy {
  @Input('windSway') cfg: SwayConfig = { x: 3, r: 0.6, p: 0 };
  private off?: () => void;

  constructor(private el: ElementRef<HTMLElement>, private scene: SceneService) {}

  ngOnInit() {
    this.off = this.scene.subscribe((s) => {
      const w = Math.sin(s.sec * 4.2 + this.cfg.p);
      this.el.nativeElement.style.transform =
        `translate3d(${(s.env * this.cfg.x * w).toFixed(2)}px,0,0) rotate(${(s.env * this.cfg.r * w).toFixed(2)}deg)`;
    });
  }

  ngOnDestroy() { this.off?.(); }
}
