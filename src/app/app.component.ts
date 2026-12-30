import { Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SceneComponent } from './scene/scene.component';
import { TransitionService } from './transition.service';
import { BgmPlayerComponent } from './bgm/bgm-player.component';
import { BgmService } from './bgm/bgm.service';
import { SkyToggleComponent } from './scene/sky-toggle.component';

/*
 * Performance notes (everything that moves during a flight is transform/opacity only, so it
 * runs on the compositor and never repaints):
 *  - the cloud's "out of focus" look is a pre-blurred PNG cross-faded in, not an animated
 *    CSS blur (a 10px blur on a 6x-scaled layer had to be recomputed every frame);
 *  - the sky's bird/wing animations are paused while flying (styles.css), because they repaint
 *    the whole sky layer every frame;
 *  - the sky snaps back to scale 1 only while the white is fully opaque.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SceneComponent, BgmPlayerComponent, SkyToggleComponent],
  template: `
    <app-scene [class.zoom]="homeFlight()" [class.zoom-page]="pageFlight()" [class.flying]="t.phase() !== 'idle'"
               [class.snap]="t.phase() === 'in'" />
    <router-outlet />
    <!-- Sun / moon: click to switch day ↔ night -->
    <app-sky-toggle />
    <!-- The cloud the camera flies through: Home → section (forms under the character's feet) -->
    <div class="cloud-layer home" [class.leave]="t.phase() === 'in'">
      <div class="fly fly-home" [class.go]="homeFlight() || (t.phase() === 'in' && t.fromHome())">
        <img class="sharp" src="assets/clouds/cloud-b.png" alt="" />
        <img class="soft" src="assets/clouds/cloud-b-blur.png" alt="" />
      </div>
    </div>
    <!-- … and section → section / Home: one wide cumulus that sits behind the panel -->
    <div class="cloud-layer page" [class.leave]="t.phase() === 'in'">
      <div class="fly fly-page" [class.go]="pageFlight() || (t.phase() === 'in' && !t.fromHome())">
        <img class="sharp" src="assets/clouds/cloud-b.png" alt="" />
        <img class="soft" src="assets/clouds/cloud-b-blur.png" alt="" />
      </div>
    </div>
    <div class="veil" [class.on]="t.phase() === 'white'" [class.thin]="t.phase() === 'in'"></div>
    <!-- Background music: stays above every screen and transition -->
    <app-bgm-player />
  `,
  styles: [`
    :host { display: block; position: fixed; inset: 0; overflow: hidden; }
    app-scene { transform-origin: 50% 41%; will-change: transform; }
    app-scene.zoom { transform: scale(1.35); transition: transform .74s cubic-bezier(.45, 0, .85, .5); }
    /* section flight: the camera pushes far enough that the small sky clouds leave the frame */
    app-scene.zoom-page { transform: scale(1.9); transition: transform .6s cubic-bezier(.45, 0, .85, .5); }
    app-scene.snap { transition: none; }

    /* ── The fly cloud: a box that only animates transform/opacity, holding a sharp and a
       pre-blurred copy of the same cloud that cross-fade as it reaches the camera. ── */
    .cloud-layer { position: fixed; inset: 0; pointer-events: none; }
    .cloud-layer.home { z-index: 20; }
    .cloud-layer.page { z-index: 5; }
    /* the cloud is held at full size under the white, then dissolves with it (no flash) */
    .cloud-layer.leave { opacity: 0; transition: opacity .2s ease-out; }

    .fly {
      position: fixed; pointer-events: none; opacity: 0; will-change: transform, opacity;
      -webkit-mask-image: linear-gradient(to bottom, #000 64%, transparent 88%);
      mask-image: linear-gradient(to bottom, #000 64%, transparent 88%);
    }
    .fly img { display: block; width: 100%; height: auto; }
    /* cloud-b-blur.png is cloud-b.png padded by 40px on every side (900x460 vs 820x380) */
    .fly .soft { position: absolute; left: -4.878%; top: -10.526%; width: 109.756%; height: 121.053%; opacity: 0; }

    /* Home flight, one animation over home-out + fly + white (740ms). Sits above the hero so
       the feet sink into it; --fx/--fy/--fw are measured on click (TransitionService.markFeet). */
    .fly-home { left: var(--fx, 50%); top: var(--fy, 50%); width: var(--fw, 30vw); transform: translate(-50%, -38%) scale(.55); }
    .fly-home.go { animation: homeFly .74s linear forwards; }
    .fly-home.go .soft  { animation: softIn .74s linear forwards; }
    .fly-home.go .sharp { animation: sharpOut .74s linear forwards; }
    @keyframes homeFly {
      0%   { opacity: 0;  transform: translate(-50%, -38%) scale(.55); animation-timing-function: ease-out; }
      15%  { opacity: .8; transform: translate(-50%, -38%) scale(.72); animation-timing-function: ease-out; }
      45%  { opacity: 1;  transform: translate(-50%, -38%) scale(1);   animation-timing-function: cubic-bezier(.4, 0, .9, .6); }
      70%  { transform: translate(calc(-50% + (50vw - var(--fx, 50vw)) * .5), calc(-44% + (47vh - var(--fy, 47vh)) * .5)) scale(1.55); animation-timing-function: cubic-bezier(.5, 0, 1, 1); }
      86%  { transform: translate(calc(-50% + (50vw - var(--fx, 50vw))), calc(-48% + (47vh - var(--fy, 47vh)))) scale(2.7); }
      95%  { transform: translate(calc(-50% + (50vw - var(--fx, 50vw))), calc(-48% + (47vh - var(--fy, 47vh)))) scale(4.2); }
      100% { opacity: 1; transform: translate(calc(-50% + (50vw - var(--fx, 50vw))), calc(-47% + (47vh - var(--fy, 47vh)))) scale(5.6); }
    }

    /* Section flight, one animation over page-out + fly + white (700ms), keyed to the
       reference: ~21% wide behind the panel → 30% when the panel is gone (330ms)
       → 55% at 530ms → fills the screen, going soft, as the white comes up. */
    .fly-page { left: 50%; top: 47%; width: 30vw; min-width: 240px; transform: translate(-50%, -50%) scale(.7); }
    .fly-page.go { animation: pageFly .7s linear forwards; }
    .fly-page.go .soft  { animation: softIn .7s linear forwards; }
    .fly-page.go .sharp { animation: sharpOut .7s linear forwards; }
    @keyframes pageFly {
      0%   { opacity: 0; transform: translate(-50%, -50%) scale(.7);  animation-timing-function: ease-out; }
      9%   { opacity: 1; transform: translate(-50%, -50%) scale(.74); animation-timing-function: linear; }
      48%  { opacity: 1; transform: translate(-50%, -50%) scale(1);   animation-timing-function: cubic-bezier(.4, 0, .9, .6); }
      72%  { transform: translate(-50%, -50%) scale(1.6);  animation-timing-function: cubic-bezier(.5, 0, 1, 1); }
      84%  { transform: translate(-50%, -49%) scale(2.9); }
      92%  { transform: translate(-50%, -48%) scale(4.4); }
      100% { opacity: 1; transform: translate(-50%, -47%) scale(6); }
    }
    /* focus → out of focus as it gets close (both flights) */
    @keyframes softIn   { 0%, 70% { opacity: 0; } 90%, 100% { opacity: 1; } }
    @keyframes sharpOut { 0%, 76% { opacity: 1; } 96%, 100% { opacity: 0; } }

    .veil {
      position: fixed; inset: 0; z-index: 1000; pointer-events: none; opacity: 0; transition: opacity .16s ease-out;
      background: radial-gradient(circle at 50% 45%, var(--veil-1) 0%, var(--veil-2) 60%, var(--veil-3) 100%);
    }
    .veil.on { opacity: 1; pointer-events: auto; transition: opacity .1s ease-in; }
    /* new screen mounted: after a beat (the sky snaps back behind full white), the white thins
       so the incoming panel shows faintly through it */
    .veil.thin { opacity: .86; pointer-events: auto; transition: opacity .1s linear .06s; }
  `],
})
export class AppComponent {
  t = inject(TransitionService);
  constructor() {
    // music on every load (starts on the first click/key press if the browser blocks autoplay)
    inject(BgmService).autoStart();
  }
  /** Home → section flight (home-out through white-out). */
  homeFlight = computed(() => this.t.fromHome() && ['home-out', 'fly', 'white'].includes(this.t.phase()));
  /** Section → section / Home flight (page-out through white-out). */
  pageFlight = computed(() => !this.t.fromHome() && ['page-out', 'fly', 'white'].includes(this.t.phase()));
}
