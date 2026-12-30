import { Injectable, OnDestroy, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TRACKS } from './tracks';

// v2: the default moved to 50%, so values saved under the old 10% default are ignored
const VOLUME_KEY = 'bgm.volume.v2';
const TRACK_KEY = 'bgm.track';

/**
 * Owns the single HTML5 Audio element for the whole app, so music keeps playing while the
 * router swaps screens. `autoStart()` tries to play on load; when the browser's autoplay policy
 * blocks sound, it starts on the visitor's first click / tap / key press instead.
 */
@Injectable({ providedIn: 'root' })
export class BgmService implements OnDestroy {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private audio: HTMLAudioElement | null = null;
  private off: (() => void)[] = [];

  readonly tracks = TRACKS;
  readonly index = signal(this.read(TRACK_KEY, 0, (n) => Number.isInteger(n) && n >= 0 && n < TRACKS.length));
  readonly playing = signal(false);
  readonly current = signal(0);
  readonly duration = signal(0);
  /** 0..1, persisted; defaults to 50% */
  readonly volume = signal(this.read(VOLUME_KEY, 0.5, (n) => n >= 0 && n <= 1));
  readonly track = computed(() => this.tracks[this.index()]);
  /** The current file could not be loaded (missing or unsupported). */
  readonly error = signal(false);
  /** While auto-advancing, how many tracks in a row have failed (stops after a full loop). */
  private skips = 0;

  /** Created lazily on first use (never during SSR). */
  private el(): HTMLAudioElement | null {
    if (!this.browser) return null;
    if (this.audio) return this.audio;
    const a = new Audio();
    a.preload = 'metadata';
    a.volume = this.volume();
    a.src = this.track().src;
    const on = <K extends keyof HTMLMediaElementEventMap>(type: K, fn: () => void) => {
      a.addEventListener(type, fn);
      this.off.push(() => a.removeEventListener(type, fn));
    };
    on('timeupdate', () => this.current.set(a.currentTime));
    on('loadedmetadata', () => this.duration.set(a.duration || 0));
    on('durationchange', () => this.duration.set(a.duration || 0));
    on('play', () => this.playing.set(true));
    on('canplay', () => { this.error.set(false); this.skips = 0; });
    on('error', () => {
      if (!a.getAttribute('src')) return; // src cleared on destroy
      this.error.set(true);
      this.playing.set(false);
      // only skip on its own while auto-advancing; a track the user picked stays put and says "missing"
      if (this.autoSkip && ++this.skips < this.tracks.length) this.load((this.index() + 1) % this.tracks.length, true, true);
    });
    on('pause', () => this.playing.set(false));
    on('ended', () => this.load((this.index() + 1) % this.tracks.length, true, true));
    this.audio = a;
    return a;
  }

  toggle() { this.cancelAutoStart(); this.playing() ? this.pause() : this.play(); }

  private gestureOff: (() => void) | null = null;

  /**
   * Called once when the app loads: start the music right away if the browser allows it,
   * otherwise on the first user gesture anywhere on the page. A gesture on the player itself is
   * left to the player (so a first click on its play/pause button isn't undone).
   */
  autoStart() {
    const a = this.el();
    if (!a) return;
    a.play().catch(() => {
      this.playing.set(false);
      const kick = (e: Event) => {
        if ((e.target as Element | null)?.closest?.('app-bgm-player')) return;
        this.cancelAutoStart();
        this.play();
      };
      const types = ['pointerdown', 'keydown', 'touchstart'] as const;
      types.forEach((t) => document.addEventListener(t, kick, { capture: true, passive: true }));
      this.gestureOff = () => types.forEach((t) => document.removeEventListener(t, kick, { capture: true }));
    });
  }

  private cancelAutoStart() { this.gestureOff?.(); this.gestureOff = null; }

  /** `auto` = started by auto-advance (a missing file is then skipped instead of stopping). */
  play(auto = false) {
    this.autoSkip = auto;
    const a = this.el();
    a?.play().catch(() => this.playing.set(false)); // blocked or failed to load: stay paused
  }

  pause() { this.audio?.pause(); }

  next(autoplay = this.playing()) { this.load((this.index() + 1) % this.tracks.length, autoplay); }

  prev() {
    // Like most players: a few seconds in, "previous" restarts the current track first.
    if (this.current() > 3 && this.audio) { this.seek(0); return; }
    this.load((this.index() - 1 + this.tracks.length) % this.tracks.length, this.playing());
  }

  seek(seconds: number) {
    const a = this.el();
    if (!a || !isFinite(seconds)) return;
    a.currentTime = Math.max(0, Math.min(seconds, this.duration() || seconds));
    this.current.set(a.currentTime);
  }

  setVolume(v: number) {
    const vol = Math.max(0, Math.min(1, v));
    this.volume.set(vol);
    if (this.audio) this.audio.volume = vol;
    this.write(VOLUME_KEY, vol);
  }

  private autoSkip = false;

  private load(i: number, autoplay: boolean, auto = false) {
    this.autoSkip = auto;
    if (!auto) this.skips = 0;
    this.error.set(false);
    this.index.set(i);
    this.write(TRACK_KEY, i);
    this.current.set(0);
    this.duration.set(0);
    const a = this.el();
    if (!a) return;
    a.src = this.track().src;
    a.load();
    if (autoplay) this.play(auto);
  }

  private read(key: string, fallback: number, ok: (n: number) => boolean): number {
    if (!this.browser) return fallback;
    try {
      const raw = localStorage.getItem(key);
      const n = raw === null ? NaN : Number(raw);
      return ok(n) ? n : fallback;
    } catch { return fallback; }
  }

  private write(key: string, value: number) {
    if (!this.browser) return;
    try { localStorage.setItem(key, String(value)); } catch { /* storage unavailable */ }
  }

  ngOnDestroy() {
    this.cancelAutoStart();
    this.off.forEach((f) => f());
    this.off = [];
    if (this.audio) { this.audio.pause(); this.audio.src = ''; this.audio = null; }
  }
}
