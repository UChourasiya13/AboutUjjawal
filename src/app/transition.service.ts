import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Camera "fly-through" between screens, timed from the reference video (15 fps analysis):
 *
 *  Home → section                      Section → section / Home
 *  ──────────────                      ────────────────────────
 *  home-out 340ms  cloud pops under     page-out 400ms  panel rushes at the camera
 *                  the character, the                   (scale 2.4, fades); a small
 *                  camera pushes in                     cloud appears in front
 *  fly      340ms  big cloud at centre grows to fill the screen, sky zooms
 *  white    150ms  white-out
 *  in              navigate; white lifts; new screen approaches from distance
 *                  (scale .62 + blur → 1)
 */
export type Phase = 'idle' | 'home-out' | 'page-out' | 'fly' | 'white' | 'in';

@Injectable({ providedIn: 'root' })
export class TransitionService {
  private router = inject(Router);
  phase = signal<Phase>('idle');
  fromHome = signal(false);
  private busy = false;
  private wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

  /** Where the character's feet are, so the single fly cloud forms exactly under them. */
  private markFeet() {
    const stage = document.querySelector('app-home .character-stage') as HTMLElement | null;
    const stack = document.querySelector('app-home .hero-stack') as HTMLElement | null;
    if (!stage || !stack) return;
    const r = stage.getBoundingClientRect(), sr = stack.getBoundingClientRect();
    const fx = r.left + r.width / 2, fy = r.top + r.height * 0.95;
    const css = document.documentElement.style;
    css.setProperty('--fx', `${fx}px`);
    css.setProperty('--fy', `${fy}px`);
    css.setProperty('--fw', `${r.width * 1.45}px`);
    css.setProperty('--hox', `${fx - sr.left}px`);
    css.setProperty('--hoy', `${fy - sr.top}px`);
  }

  async go(url: string) {
    const norm = (u: string) => (u === '' ? '/' : u);
    const current = norm(this.router.url);
    if (this.busy || current === norm(url)) return;
    this.busy = true;
    const fromHome = current === '/';
    this.fromHome.set(fromHome);

    if (fromHome) {
      // Home → section, matched to the reference at 30 fps:
      //   0–330  a cloud forms under the feet, camera pushes in, name/nav fade
      //   330–700 the character fades; the same cloud drifts to centre and grows to fill the screen
      //   700–740 white-out; new screen mounts under it; white lifts by ~950
      this.markFeet();
      this.phase.set('home-out');
      await this.wait(330);
      this.phase.set('fly');
      await this.wait(370);
      this.phase.set('white');
      await this.wait(100); // white fully up before anything changes underneath
      this.phase.set('in');
      await this.router.navigateByUrl(url);
      await this.wait(70);
    } else {
      // Section → section, matched to the reference at 30 fps:
      //   0–330  panel pushes then rushes past; cloud visible behind the glass
      //   330–590 lone cloud grows, then races to fill the screen with blur
      //   590–670 white-out; 670 new screen mounts under the white (starts at .6)
      //   ~740–860 white lifts while the panel keeps approaching
      this.phase.set('page-out');
      await this.wait(330);
      this.phase.set('fly');
      await this.wait(280);
      this.phase.set('white');
      await this.wait(100); // white fully up before anything changes underneath
      this.phase.set('in');
      await this.router.navigateByUrl(url);
      await this.wait(60);
    }
    this.phase.set('idle');
    await this.wait(450);
    this.busy = false;
  }
}
