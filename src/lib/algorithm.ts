export interface BreakdownEntry {
  from: number;
  to: number;
  stops: number;
  roundTripCost: number;
}

export interface CandidateCost {
  station: number;
  cost: number;
}

export interface ComputationResult {
  station: number;
  totalCost: number;
  breakdown: BreakdownEntry[];
  candidateCosts: CandidateCost[];
}

/**
 * Given a list of starting station indices and a fare per stop,
 * find the station that minimizes the total round-trip fare for all members.
 * Round-trip distance = |from - to| * 2, multiplied by fare per stop.
 * Returns the smallest station index in case of a tie.
 */
export function computeOptimalStation(
  startingStations: number[],
  farePerStop: number
): ComputationResult {
  if (startingStations.length === 0) {
    return { station: 0, totalCost: 0, breakdown: [], candidateCosts: [] };
  }

  const minStation = Math.min(...startingStations);
  const maxStation = Math.max(...startingStations);

  const candidateCosts: CandidateCost[] = [];

  for (let candidate = minStation; candidate <= maxStation; candidate++) {
    let cost = 0;
    for (const station of startingStations) {
      const distance = Math.abs(station - candidate);
      cost += distance * 2 * farePerStop;
    }
    candidateCosts.push({ station: candidate, cost });
  }

  let bestCandidate = candidateCosts[0];
  for (const cc of candidateCosts) {
    if (cc.cost < bestCandidate.cost) {
      bestCandidate = cc;
    }
  }

  const breakdown: BreakdownEntry[] = startingStations.map((from) => {
    const stops = Math.abs(from - bestCandidate.station);
    const roundTripCost = stops * 2 * farePerStop;
    return { from, to: bestCandidate.station, stops, roundTripCost };
  });

  return {
    station: bestCandidate.station,
    totalCost: bestCandidate.cost,
    breakdown,
    candidateCosts,
  };
}
