import { EVENT_MANAGER_PLUGINS } from '@angular/platform-browser';

import { render, waitFor } from '@testing-library/angular';
import type { EmblaCarouselType, EmblaOptionsType } from 'embla-carousel';

import { ZardEventManagerPlugin } from '@/shared/core/provider/event-manager-plugins/zard-event-manager-plugin';

import { ZardCarouselComponent } from './carousel.component';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const WIDE = '(min-width: 768px)';

describe('ZardCarouselComponent reduced motion', () => {
  const originalMatchMedia = globalThis.matchMedia;

  afterEach(() => {
    globalThis.matchMedia = originalMatchMedia;
  });

  async function scrollDuration(matching: string[], zOptions: EmblaOptionsType = {}): Promise<number | undefined> {
    globalThis.matchMedia = ((query: string) => ({
      matches: matching.includes(query),
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    })) as unknown as typeof matchMedia;

    const zInited = jest.fn<void, [EmblaCarouselType]>();
    await render(ZardCarouselComponent, {
      inputs: { zOptions },
      on: { zInited },
      providers: [{ provide: EVENT_MANAGER_PLUGINS, useClass: ZardEventManagerPlugin, multi: true }],
    });
    await waitFor(() => expect(zInited).toHaveBeenCalled());
    return zInited.mock.calls[0][0].internalEngine().options.duration;
  }

  it('changes slides instantly', async () => {
    expect(await scrollDuration([REDUCED_MOTION], { duration: 40 })).toBe(0);
  });

  it('keeps the given duration without the preference', async () => {
    expect(await scrollDuration([], { duration: 40 })).toBe(40);
  });

  it.each([
    { name: 'keeps the breakpoints of the given options', matching: [WIDE], duration: 50 },
    { name: 'wins over the other breakpoints', matching: [WIDE, REDUCED_MOTION], duration: 0 },
  ])('$name', async ({ matching, duration }) => {
    expect(await scrollDuration(matching, { breakpoints: { [WIDE]: { duration: 50 } } })).toBe(duration);
  });

  it('wins over a breakpoint given after its own', async () => {
    const zOptions = { breakpoints: { [REDUCED_MOTION]: {}, [WIDE]: { duration: 50 } } };

    expect(await scrollDuration([WIDE, REDUCED_MOTION], zOptions)).toBe(0);
  });

  it('lets the given options decide for reduced motion', async () => {
    const zOptions = { breakpoints: { [REDUCED_MOTION]: { duration: 10 } } };

    expect(await scrollDuration([REDUCED_MOTION], zOptions)).toBe(10);
  });
});
