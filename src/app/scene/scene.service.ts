import { Injectable } from '@angular/core';

/** Shared animation clock + wind strength. The scene writes it every frame; components react to it. */
@Injectable({ providedIn: 'root' })
export class SceneService {
  /** ms since the app started */
  t = 0;
  /** seconds since the app started */
  sec = 0;
  /** 0..1 – how strongly a wind gust is hitting the centre of the screen */
  env = 0;
  private subs = new Set<(s: SceneService) => void>();

  subscribe(cb: (s: SceneService) => void): () => void {
    this.subs.add(cb);
    return () => this.subs.delete(cb);
  }

  emit() { this.subs.forEach((cb) => cb(this)); }
}
