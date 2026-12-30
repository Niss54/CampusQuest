// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import PixelIcon from './PixelIcon';

afterEach(cleanup);

const iconNames = [
  'explore',
  'map',
  'eats',
  'profile',
  'admin',
  'moon',
  'sun',
  'pin',
  'arrow',
  'sound',
  'mute',
] as const;

describe('PixelIcon', () => {
  it.each(iconNames)('renders a decorative 16x16 SVG path for "%s"', (name) => {
    const { container } = render(<PixelIcon name={name} />);
    const svg = container.querySelector('svg');
    const path = container.querySelector('path');

    expect(svg).toBeTruthy();
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 16 16');
    expect(path?.getAttribute('d')).toBeTruthy();
  });
});
