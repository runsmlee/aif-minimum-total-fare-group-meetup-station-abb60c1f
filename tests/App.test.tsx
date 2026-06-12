import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';

describe('App', () => {
  it('renders the h1 heading with value proposition', () => {
    render(<App />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toBeInTheDocument();
    expect(heading.textContent).toMatch(/where.*your group meet.*subway/i);
  });

  it('has an input for starting stations', () => {
    render(<App />);
    const input = screen.getByLabelText(/starting stations/i);
    expect(input).toBeInTheDocument();
  });

  it('has an input for fare per stop', () => {
    render(<App />);
    const input = screen.getByLabelText(/fare per stop/i);
    expect(input).toBeInTheDocument();
  });

  it('has a compute button', () => {
    render(<App />);
    const button = screen.getByRole('button', { name: /compute/i });
    expect(button).toBeInTheDocument();
  });

  it('shows result after computing', async () => {
    const user = userEvent.setup();
    render(<App />);
    const stationsInput = screen.getByLabelText(/starting stations/i);
    const fareInput = screen.getByLabelText(/fare per stop/i);
    const computeBtn = screen.getByRole('button', { name: /compute/i });

    await user.type(stationsInput, '0, 1, 4');
    await user.clear(fareInput);
    await user.type(fareInput, '2');
    await user.click(computeBtn);

    expect(screen.getByText(/optimal meetup station/i)).toBeInTheDocument();
    // The result shows "Station 1" in the main result display
    expect(screen.getAllByText(/station 1/i).length).toBeGreaterThan(0);
  });

  it('shows validation error for empty stations', async () => {
    const user = userEvent.setup();
    render(<App />);
    const computeBtn = screen.getByRole('button', { name: /compute/i });

    await user.click(computeBtn);

    expect(screen.getByText(/enter at least one station/i)).toBeInTheDocument();
  });

  it('shows placeholder example text in the stations input', () => {
    render(<App />);
    const input = screen.getByLabelText(/starting stations/i) as HTMLInputElement;
    expect(input.placeholder).toMatch(/e\.g\./i);
  });

  it('has human-readable instructions', () => {
    render(<App />);
    expect(
      screen.getByText(/enter each person.*starting station.*fare per stop.*compute.*optimal meetup point/i)
    ).toBeInTheDocument();
  });

  it('shows a concrete example below the input area', () => {
    render(<App />);
    expect(
      screen.getByRole('note', { name: /example/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/stations 0, 1, 4.*\$2\/stop.*station 1.*\$16\.00/i)
    ).toBeInTheDocument();
  });
});
