import { describe, expect, it } from 'vitest';
import { mockPlaces, type Place } from '../../lib/mockPlaces';
import {
  buildCategoryMarkerHtml,
  escapeHtml,
  getMappablePlaces,
  getMarkerAriaLabel,
  hasValidCoordinates,
} from './mapHelpers';

describe('map coordinate validation & filtering', () => {
  it('accepts valid latitude/longitude boundaries and rejects invalid values', () => {
    expect(hasValidCoordinates({ latitude: 25.4294, longitude: 81.7702 })).toBe(true);
    expect(hasValidCoordinates({ latitude: -90, longitude: 180 })).toBe(true);
    expect(hasValidCoordinates({ latitude: 90, longitude: -180 })).toBe(true);

    expect(hasValidCoordinates({ latitude: 90.01, longitude: 81.77 })).toBe(false);
    expect(hasValidCoordinates({ latitude: -90.01, longitude: 81.77 })).toBe(false);
    expect(hasValidCoordinates({ latitude: 25.42, longitude: 180.01 })).toBe(false);
    expect(hasValidCoordinates({ latitude: Number.NaN, longitude: 81.77 })).toBe(false);
    expect(hasValidCoordinates({ latitude: 25.42, longitude: Number.POSITIVE_INFINITY })).toBe(
      false,
    );
    expect(
      hasValidCoordinates({
        latitude: null as unknown as number,
        longitude: undefined as unknown as number,
      }),
    ).toBe(false);
  });

  it('filters out places with missing or out-of-range coordinates', () => {
    const sample = mockPlaces.slice(0, 2);
    const broken = { ...mockPlaces[0]!, slug: 'bad-pin', latitude: 999, longitude: 81.77 } as Place;

    const mappable = getMappablePlaces([...sample, broken]);
    expect(mappable).toHaveLength(2);
    expect(mappable.some((p) => p.slug === 'bad-pin')).toBe(false);
  });
});

describe('marker labels & HTML escaping', () => {
  it('escapes special HTML characters and preserves safe marker markup', () => {
    expect(escapeHtml(`A & B <tag> "q" 's'`)).toBe(
      'A &amp; B &lt;tag&gt; &quot;q&quot; &#39;s&#39;',
    );

    const label = getMarkerAriaLabel({ name: 'Chai & "Maggi" <Spot>', category: 'food' });
    expect(label).toBe('Chai & "Maggi" <Spot> (Food)');

    const html = buildCategoryMarkerHtml('food', label);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Chai &amp; &quot;Maggi&quot; &lt;Spot&gt; (Food)"');
    expect(html).toContain('data-place-category="food"');
  });

  it('omits role/aria-label when no accessible label is passed', () => {
    const html = buildCategoryMarkerHtml('study');
    expect(html).not.toContain('role="img"');
    expect(html).not.toContain('aria-label=');
  });
});
