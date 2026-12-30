// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockPlaces, type Place } from '../../lib/mockPlaces';
import PlaceDetailSheet from './PlaceDetailSheet';

afterEach(cleanup);

describe('PlaceDetailSheet', () => {
  it('renders an empty closed dialog shell when no place is selected', () => {
    const { container } = render(<PlaceDetailSheet place={null} />);
    const dialog = container.querySelector('dialog');
    expect(dialog).toBeTruthy();
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('groups identical opening hours cleanly including overnight and 24-hour entries', () => {
    const library = mockPlaces.find((p) => p.slug === 'iiita-central-library-night-room')!;
    const dailyOvernight: Place = {
      ...library,
      items: [],
      hours: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
        dayOfWeek,
        openTime: '18:00',
        closeTime: '02:00',
        crossesMidnight: true,
      })),
    };

    const firstView = render(<PlaceDetailSheet place={dailyOvernight} />);
    firstView.container.querySelector('dialog')?.setAttribute('open', '');
    expect(screen.getByText('Daily')).toBeTruthy();
    expect(screen.getByText('6:00 PM – 2:00 AM (+1 day)')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: /Menu|Items/i })).toBeNull();

    cleanup();
    const mixedHours: Place = {
      ...library,
      category: 'essentials',
      items: [{ id: 'it-1', name: 'Notebook', priceInr: 45, category: 'Stationery' }],
      hours: [
        { dayOfWeek: 0, openTime: '00:00', closeTime: '23:59', crossesMidnight: false },
        { dayOfWeek: 1, openTime: '00:00', closeTime: '00:00', isClosed: true },
      ],
    };

    const secondView = render(<PlaceDetailSheet place={mixedHours} />);
    secondView.container.querySelector('dialog')?.setAttribute('open', '');
    expect(screen.getByText('24 hours')).toBeTruthy();
    expect(screen.getAllByText('Closed')).toHaveLength(2);
    expect(screen.getByText('Not listed')).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Items/i })).toBeTruthy();
    expect(screen.getByText('Notebook')).toBeTruthy();
  });

  it('closes the dialog when clicking the outer backdrop and keeps it open for inner clicks', () => {
    const cafe = mockPlaces.find((p) => p.slug === 'bh1-nescafe-night-canteen')!;
    const { container } = render(<PlaceDetailSheet place={cafe} />);
    const dialog = container.querySelector('dialog')!;
    dialog.setAttribute('open', '');
    const closeMock = vi.fn();
    dialog.close = closeMock;
    dialog.scrollTo = vi.fn();

    fireEvent.click(screen.getByText(cafe.name));
    expect(closeMock).not.toHaveBeenCalled();

    fireEvent.click(dialog);
    expect(closeMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Close place details' })).toBeTruthy();
  });
});
