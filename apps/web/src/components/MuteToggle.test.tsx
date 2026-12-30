// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

async function renderToggle(stored?: string) {
  vi.stubGlobal('localStorage', { getItem: () => stored ?? null, setItem: () => {} });
  vi.resetModules();
  const { default: MuteToggle } = await import('./MuteToggle');
  return renderToStaticMarkup(<MuteToggle />);
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('MuteToggle', () => {
  it('shows the sound-on state by default', async () => {
    const html = await renderToggle();
    expect(html).toContain('aria-label="Mute sound effects"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('title="Mute sound"');
  });

  it('shows the muted state saved from an earlier visit', async () => {
    const html = await renderToggle('true');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('title="Turn sound on"');
  });

  it('toggles aria-pressed on click, persists state, and plays click only when unmuting', async () => {
    const user = userEvent.setup();
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => store.set(key, val),
    });
    vi.resetModules();

    const playSfx = vi.fn();
    vi.doMock('../lib/audio', () => {
      let muted = false;
      return {
        isMuted: () => muted,
        setMuted: (next: boolean) => {
          muted = next;
          store.set('campusquest-muted', String(next));
        },
        playSfx,
      };
    });

    const { default: MuteToggle } = await import('./MuteToggle');
    render(<MuteToggle />);

    const btn = screen.getByRole('button', { name: 'Mute sound effects' });
    expect(btn.getAttribute('aria-pressed')).toBe('false');

    await user.click(btn);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.getAttribute('title')).toBe('Turn sound on');
    expect(store.get('campusquest-muted')).toBe('true');
    expect(playSfx).not.toHaveBeenCalled();

    await user.click(btn);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.getAttribute('title')).toBe('Mute sound');
    expect(store.get('campusquest-muted')).toBe('false');
    expect(playSfx).toHaveBeenCalledWith('click');

    vi.doUnmock('../lib/audio');
  });
});
