// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RetroButton from './RetroButton';
import RetroCard from './RetroCard';

afterEach(cleanup);

describe('RetroButton', () => {
  it('defaults to a neutral button that does not submit forms', () => {
    const html = renderToStaticMarkup(<RetroButton>Explore</RetroButton>);
    expect(html).toContain('type="button"');
    expect(html).toContain('class="nes-btn retro-button"');
    expect(html).toContain('>Explore</button>');
  });

  it('combines NES variants and custom classes with native button attributes', () => {
    const html = renderToStaticMarkup(
      <RetroButton type="submit" variant="primary" className="w-full" disabled>
        Save
      </RetroButton>,
    );
    expect(html).toContain('type="submit"');
    expect(html).toContain('disabled=""');
    expect(html).toContain('class="nes-btn retro-button is-primary is-disabled w-full"');
  });

  it('disables interaction for the disabled variant', () => {
    const html = renderToStaticMarkup(<RetroButton variant="disabled">Locked</RetroButton>);
    expect(html).toContain('disabled=""');
    expect(html).toContain('is-disabled');
  });
});

describe('RetroCard', () => {
  it('defaults to a neutral container', () => {
    const html = renderToStaticMarkup(<RetroCard />);
    expect(html).toContain('<div');
    expect(html).toContain('data-variant="default"');
  });

  it('preserves semantic markup, accessibility attributes and custom classes', () => {
    const html = renderToStaticMarkup(
      <RetroCard as="article" variant="success" className="grow" aria-label="Quest">
        <h2>Completed</h2>
      </RetroCard>,
    );
    expect(html).toContain('<article');
    expect(html).toContain('aria-label="Quest"');
    expect(html).toContain('data-variant="success"');
    expect(html).toContain('class="nes-container retro-card grow"');
    expect(html).toContain('<h2>Completed</h2></article>');
  });
});

describe('RetroButton & RetroCard interactions (RTL)', () => {
  it('invokes onClick via mouse click and keyboard Enter/Space, and forwards ref', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const ref = createRef<HTMLButtonElement>();

    render(
      <RetroButton ref={ref} variant="success" onClick={onClick}>
        Save Spot
      </RetroButton>,
    );

    const button = screen.getByRole('button', { name: 'Save Spot' }) as HTMLButtonElement;
    expect(ref.current).toBe(button);
    expect(button.disabled).toBe(false);

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);

    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('blocks interactions when disabled prop or disabled variant is used', async () => {
    const user = userEvent.setup();
    const onClickA = vi.fn();
    const onClickB = vi.fn();

    render(
      <>
        <RetroButton disabled onClick={onClickA}>
          Disabled Prop
        </RetroButton>
        <RetroButton variant="disabled" onClick={onClickB}>
          Disabled Variant
        </RetroButton>
      </>,
    );

    const btnA = screen.getByRole('button', { name: 'Disabled Prop' }) as HTMLButtonElement;
    const btnB = screen.getByRole('button', { name: 'Disabled Variant' }) as HTMLButtonElement;

    expect(btnA.disabled).toBe(true);
    expect(btnB.disabled).toBe(true);

    await user.click(btnA);
    await user.click(btnB);
    expect(onClickA).not.toHaveBeenCalled();
    expect(onClickB).not.toHaveBeenCalled();
  });

  it('renders semantic section variants in the DOM', () => {
    render(
      <RetroCard as="section" variant="warning" aria-label="Late night status">
        Open late
      </RetroCard>,
    );

    const region = screen.getByRole('region', { name: 'Late night status' });
    expect(region.getAttribute('data-variant')).toBe('warning');
    expect(region.textContent).toBe('Open late');
  });
});
