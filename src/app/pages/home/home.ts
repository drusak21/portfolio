import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../core/i18n';
import { Icon, IconName } from '../../core/icon';
import { EXPERIENCE, PROFILE, SKILLS } from '../../core/profile';
import { RevealDirective } from '../../core/reveal.directive';
import { FEATURED_PROJECTS, OTHER_PROJECTS } from '../../data/projects';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Icon, RevealDirective],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly i18n = inject(I18n);
  protected readonly profile = PROFILE;
  protected readonly experience = EXPERIENCE;
  protected readonly skills = SKILLS;
  protected readonly featured = FEATURED_PROJECTS;
  protected readonly others = OTHER_PROJECTS;
  protected readonly copied = signal(false);

  protected readonly skillIcons: Record<string, IconName> = {
    'skills.frontend': 'code',
    'skills.backend': 'server',
    'skills.mobile': 'phone',
    'skills.tools': 'tools',
  };

  private readonly hero = viewChild.required<ElementRef<HTMLElement>>('hero');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.setupSpotlight());
  }

  async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.profile.email);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1800);
    } catch {
      window.location.href = `mailto:${this.profile.email}`;
    }
  }

  /**
   * Grid spotlight that follows the mouse in the hero.
   * Plain DOM listeners + CSS variables, so moving the mouse never triggers change detection.
   * Skipped on touch devices and when the user prefers reduced motion.
   */
  private setupSpotlight(): void {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    const el = this.hero().nativeElement;
    let frame = 0;

    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        el.style.setProperty('--my', `${e.clientY - rect.top}px`);
        el.classList.add('is-lit');
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      el.classList.remove('is-lit');
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    });
  }
}
