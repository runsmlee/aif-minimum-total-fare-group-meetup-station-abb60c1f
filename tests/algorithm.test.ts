import { describe, it, expect } from 'vitest';
import { computeOptimalStation } from '../src/lib/algorithm';

describe('computeOptimalStation', () => {
  it('returns the station that minimizes total round-trip fare', () => {
    // People at stations 0, 1, 4, with fare 2 per stop
    // For meetup at 0: cost = 0 + (1*2*2) + (4*2*2) = 0 + 4 + 16 = 20
    // For meetup at 1: cost = (1*2*2) + 0 + (3*2*2) = 4 + 0 + 12 = 16
    // For meetup at 2: cost = (2*2*2) + (1*2*2) + (2*2*2) = 8 + 4 + 8 = 20
    // For meetup at 3: cost = (3*2*2) + (2*2*2) + (1*2*2) = 12 + 8 + 4 = 24
    // For meetup at 4: cost = (4*2*2) + (3*2*2) + 0 = 16 + 12 + 0 = 28
    const result = computeOptimalStation([0, 1, 4], 2);
    expect(result.station).toBe(1);
    expect(result.totalCost).toBe(16);
  });

  it('returns the smallest station index when there is a tie', () => {
    // People at 0 and 4 with fare 1 — ALL stations 0-4 have same cost (8)
    // For meetup at 0: cost = 0 + (4*1*2) = 8
    // For meetup at 1: cost = (1*1*2) + (3*1*2) = 8
    // For meetup at 2: cost = (2*1*2) + (2*1*2) = 8
    // ... all equal. Should return smallest index: 0
    const result = computeOptimalStation([0, 4], 1);
    expect(result.station).toBe(0);
    expect(result.totalCost).toBe(8);
  });

  it('handles a single person — they should stay at their station', () => {
    const result = computeOptimalStation([3], 5);
    expect(result.station).toBe(3);
    expect(result.totalCost).toBe(0);
  });

  it('handles everyone at the same station', () => {
    const result = computeOptimalStation([2, 2, 2], 10);
    expect(result.station).toBe(2);
    expect(result.totalCost).toBe(0);
  });

  it('computes correct breakdown for each person', () => {
    const result = computeOptimalStation([0, 3, 7], 2);
    // Meetup at 3: cost = (3*2*2) + 0 + (4*2*2) = 12 + 0 + 16 = 28
    // Wait, let me recalculate:
    // Station 0: cost = 0 + 3*4 + 7*4 = 0 + 12 + 28 = 40
    // Station 3: cost = 3*4 + 0 + 4*4 = 12 + 0 + 16 = 28
    // Station 7: cost = 7*4 + 4*4 + 0 = 28 + 16 + 0 = 44
    expect(result.station).toBe(3);
    expect(result.breakdown).toEqual([
      { from: 0, to: 3, stops: 3, roundTripCost: 12 },
      { from: 3, to: 3, stops: 0, roundTripCost: 0 },
      { from: 7, to: 3, stops: 4, roundTripCost: 16 },
    ]);
    expect(result.totalCost).toBe(28);
  });

  it('returns the cost for each candidate station', () => {
    const result = computeOptimalStation([0, 1, 4], 2);
    // All candidate costs for stations 0-4
    expect(result.candidateCosts).toEqual([
      { station: 0, cost: 20 },
      { station: 1, cost: 16 },
      { station: 2, cost: 20 },
      { station: 3, cost: 24 },
      { station: 4, cost: 28 },
    ]);
  });
});
