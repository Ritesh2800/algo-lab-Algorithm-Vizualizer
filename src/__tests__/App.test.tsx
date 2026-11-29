import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

// Polyfill matchMedia and scrollIntoView for jsdom
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: query === '(min-width: 1024px)' ? true : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

Element.prototype.scrollIntoView = vi.fn();

describe('algo lab UI', () => {
  afterEach(() => {
    vi.useRealTimers();
    cleanup();
  });

  it('renders algo/lab wordmark, topics, controls, and steps forward/backward with buttons and arrow keys', () => {
    render(<App />);
    expect(screen.getByLabelText('algo lab')).toBeTruthy();
    expect(screen.getByText(/Step 01/)).toBeTruthy();

    // Primary Next step button advances step
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
    expect(screen.getByText(/Step 02/)).toBeTruthy();

    // ArrowRight / ArrowLeft keyboard navigation
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByText(/Step 03/)).toBeTruthy();

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByText(/Step 02/)).toBeTruthy();

    // Reset returns to Step 01
    fireEvent.click(screen.getByRole('button', { name: 'Reset to first step' }));
    expect(screen.getByText(/Step 01/)).toBeTruthy();
  });

  it('switches topics, algorithm chips, and Text / Pseudocode / C++ tabs cleanly', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Linked Lists' }));
    // Array-Realised Traversal has plain-English PDF notes -> displays Text + C++ tabs
    expect(screen.getByRole('button', { name: 'Text' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Pseudocode' })).toBeNull();

    // Switch to verbatim PDF code algorithm -> displays Pseudocode + C++ tabs with single active line
    fireEvent.click(screen.getByRole('button', { name: /SLL Delete at Pos/ }));
    expect(screen.getByRole('heading', { name: 'SLL Delete at Pos' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Pseudocode' })).toBeTruthy();
    expect(screen.getAllByText('L3').length).toBeGreaterThanOrEqual(1);
    const activeItems = document.querySelectorAll('li[aria-current="step"]');
    expect(activeItems.length).toBe(1);

    fireEvent.click(screen.getByRole('button', { name: 'C++' }));
    expect(screen.getByText(/void delpos/)).toBeTruthy();
  });

  it('steps through Partition (Quick Sort) without invalid bar styles', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Sorting' }));
    fireEvent.click(screen.getByRole('button', { name: /Partition \(Quick Sort\)/ }));
    const nextBtn = screen.getByRole('button', { name: 'Next step' });
    fireEvent.click(nextBtn);
    fireEvent.click(nextBtn);
    expect(screen.getByText(/Step 03/)).toBeTruthy();
  });

  it('expands and collapses full pseudocode with language tabs and watch variables in MobileCodeStrip', () => {
    render(<App />);
    const expandBtn = screen.getByRole('button', { name: 'Expand full code' });
    expect(expandBtn.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('group', { name: 'Mobile code language toggle' })).toBeNull();

    fireEvent.click(expandBtn);
    expect(screen.getByRole('button', { name: 'Collapse full code' }).getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('group', { name: 'Mobile code language toggle' })).toBeTruthy();
    expect(screen.getAllByRole('region', { name: 'Live variable watch' }).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: 'Collapse full code' }));
    expect(screen.getByRole('button', { name: 'Expand full code' }).getAttribute('aria-expanded')).toBe('false');
  });

  it('opens mobile hamburger drawer, expands another category without resetting state, and selects algorithm', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
    expect(screen.getByText(/Step 02/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    const navDrawer = screen.getByRole('navigation', { name: 'Mobile algorithm navigation' });
    expect(navDrawer).toBeTruthy();

    // Expanding another topic in the drawer does not change current algorithm/step yet
    const searchingBtn = Array.from(navDrawer.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Searching'),
    );
    expect(searchingBtn).toBeTruthy();
    fireEvent.click(searchingBtn!);
    expect(screen.getByText(/Step 02/)).toBeTruthy();

    // Selecting Binary Search from Searching switches topic & resets to Step 01 and closes menu
    const binaryBtn = Array.from(navDrawer.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Binary Search (Iterative)'),
    );
    expect(binaryBtn).toBeTruthy();
    fireEvent.click(binaryBtn!);
    expect(screen.getByRole('heading', { name: 'Binary Search (Iterative)' })).toBeTruthy();
    expect(screen.getByText(/Step 01/)).toBeTruthy();
  });

  it('advances across multiple steps continuously when Auto play is enabled', () => {
    vi.useFakeTimers();
    render(<App />);
    expect(screen.getByText(/Step 01/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Start auto play' }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText(/Step 02/)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText(/Step 03/)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText(/Step 04/)).toBeTruthy();
  });
});
