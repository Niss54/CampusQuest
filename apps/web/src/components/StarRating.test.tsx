// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import StarRating from './StarRating';

afterEach(cleanup);

describe('StarRating', () => {
  it('renders an accessible read-only rating image when readOnly or onChange is omitted', () => {
    const { rerender } = render(<StarRating value={3.5} readOnly />);
    expect(screen.getByRole('img', { name: '3.5 out of 5 stars' })).toBeTruthy();
    expect(screen.queryByRole('radiogroup')).toBeNull();

    rerender(<StarRating value={4} />);
    expect(screen.getByRole('img', { name: '4 out of 5 stars' })).toBeTruthy();
  });

  it('clamps out-of-range and non-finite rating values safely', () => {
    const { rerender } = render(<StarRating value={-3} readOnly />);
    expect(screen.getByRole('img', { name: '0 out of 5 stars' })).toBeTruthy();

    rerender(<StarRating value={9} readOnly />);
    expect(screen.getByRole('img', { name: '5 out of 5 stars' })).toBeTruthy();

    rerender(<StarRating value={Number.NaN} readOnly />);
    expect(screen.getByRole('img', { name: '0 out of 5 stars' })).toBeTruthy();

    rerender(<StarRating value={Number.POSITIVE_INFINITY} readOnly />);
    expect(screen.getByRole('img', { name: '0 out of 5 stars' })).toBeTruthy();
  });

  it('updates checked star via click and arrow-key navigation in interactive mode', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    function ControlledRating() {
      const [rating, setRating] = useState(2);
      return (
        <StarRating
          value={rating}
          onChange={(next) => {
            setRating(next);
            handleChange(next);
          }}
        />
      );
    }

    render(<ControlledRating />);

    expect(screen.getByRole('radiogroup', { name: 'Your rating' })).toBeTruthy();
    const radios = screen.getAllByRole('radio') as HTMLInputElement[];
    expect(radios).toHaveLength(5);
    expect(radios[1]!.checked).toBe(true);

    await user.click(screen.getByRole('radio', { name: 'Rate 4 out of 5 stars' }));
    expect(handleChange).toHaveBeenLastCalledWith(4);
    expect(radios[3]!.checked).toBe(true);

    await user.keyboard('{ArrowRight}');
    expect(handleChange).toHaveBeenLastCalledWith(5);
    expect(radios[4]!.checked).toBe(true);

    await user.keyboard('{ArrowLeft}');
    expect(handleChange).toHaveBeenLastCalledWith(4);
    expect(radios[3]!.checked).toBe(true);
  });

  it('shows pointer hover preview and resets cleanly on pointerLeave and keyDown', () => {
    const { container } = render(<StarRating value={1} onChange={vi.fn()} />);

    const group = screen.getByRole('radiogroup', { name: 'Your rating' });
    const fourLabel = container.querySelectorAll('label')[3]!;

    const filledStarCount = () =>
      Array.from(container.querySelectorAll('svg rect[fill="var(--gold-xp)"]')).filter(
        (rect) => Number(rect.getAttribute('width')) > 0,
      ).length;

    expect(filledStarCount()).toBe(1);

    fireEvent.pointerEnter(fourLabel, { pointerType: 'mouse' });
    expect(filledStarCount()).toBe(4);

    fireEvent.pointerLeave(group);
    expect(filledStarCount()).toBe(1);

    fireEvent.pointerEnter(fourLabel, { pointerType: 'mouse' });
    expect(filledStarCount()).toBe(4);

    fireEvent.keyDown(group, { key: 'Escape' });
    expect(filledStarCount()).toBe(1);
  });
});
