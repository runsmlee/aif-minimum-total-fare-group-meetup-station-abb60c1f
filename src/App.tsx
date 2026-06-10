import { useState, useCallback } from 'react';
import { computeOptimalStation } from './lib/algorithm';
import type { ComputationResult } from './lib/algorithm';

function trackEvent(event: string, props?: Record<string, unknown>) {
  if (typeof window !== 'undefined' && window.aif?.track) {
    window.aif.track(event, props);
  }
}

export function App() {
  const [stationsInput, setStationsInput] = useState('');
  const [fareInput, setFareInput] = useState('1');
  const [result, setResult] = useState<ComputationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCompute = useCallback(() => {
    setError(null);
    setResult(null);

    const trimmed = stationsInput.trim();
    if (!trimmed) {
      setError('Please enter at least one station number.');
      return;
    }

    const parts = trimmed.split(/[\s,]+/).filter(Boolean);
    const stations: number[] = [];
    for (const part of parts) {
      const num = Number(part);
      if (isNaN(num) || num < 0 || !Number.isInteger(num)) {
        setError(`"${part}" is not a valid station number. Use non-negative integers only.`);
        return;
      }
      stations.push(num);
    }

    if (stations.length === 0) {
      setError('Please enter at least one station number.');
      return;
    }

    const fare = Number(fareInput);
    if (isNaN(fare) || fare <= 0) {
      setError('Fare per stop must be a positive number.');
      return;
    }

    const computation = computeOptimalStation(stations, fare);
    setResult(computation);

    trackEvent('computation_complete', {
      station_count: stations.length,
      fare_per_stop: fare,
      optimal_station: computation.station,
      total_cost: computation.totalCost,
    });
  }, [stationsInput, fareInput]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Meetup Station Calculator
          </h1>
          <p className="mt-2 text-gray-600 text-base">
            Enter each person&apos;s starting station and the fare per stop, then
            compute to find the optimal meetup point that minimizes total travel
            cost for your group.
          </p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <section aria-label="Input" className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="stations-input"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Starting stations
              </label>
              <input
                id="stations-input"
                type="text"
                value={stationsInput}
                onChange={(e) => setStationsInput(e.target.value)}
                placeholder="e.g. 0, 1, 4 — separate station numbers with commas"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm
                  placeholder:text-gray-400 focus:outline-none focus:ring-2
                  focus:ring-brand focus:border-brand"
                aria-describedby="stations-hint"
              />
              <p id="stations-hint" className="mt-1 text-xs text-gray-500">
                Enter station indices as non-negative whole numbers, separated by commas or spaces.
              </p>
            </div>

            <div>
              <label
                htmlFor="fare-input"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Fare per stop
              </label>
              <input
                id="fare-input"
                type="number"
                min="0.01"
                step="0.01"
                value={fareInput}
                onChange={(e) => setFareInput(e.target.value)}
                placeholder="e.g. 2.50"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm
                  placeholder:text-gray-400 focus:outline-none focus:ring-2
                  focus:ring-brand focus:border-brand"
              />
            </div>

            <button
              type="button"
              onClick={handleCompute}
              className="w-full rounded-md bg-brand px-4 py-2.5 text-sm font-semibold
                text-white hover:bg-red-600 focus:outline-none focus:ring-2
                focus:ring-brand focus:ring-offset-2 transition-colors"
            >
              Compute optimal meetup point
            </button>

            <div
              role="note"
              aria-label="Example"
              className="mt-3 p-3 bg-gray-50 rounded-md border border-gray-100 text-xs text-gray-500"
            >
              <strong className="text-gray-600">Example:</strong> 3 friends at
              stations 0, 1, 4 with $2/stop → optimal meetup: Station 1, total
              cost $16.00
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}
        </section>

        {result && (
          <section
            aria-label="Result"
            className="mt-6 bg-white rounded-lg border border-gray-200 p-6"
          >
            <h2 className="text-lg font-semibold text-gray-900">
              Optimal meetup station
            </h2>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-brand">
                Station {result.station}
              </span>
              <span className="text-sm text-gray-500">
                — total round-trip cost: <strong>${result.totalCost.toFixed(2)}</strong>
              </span>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Cost breakdown per person
              </h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 pr-4 font-medium text-gray-600">From</th>
                    <th className="text-left py-2 pr-4 font-medium text-gray-600">To</th>
                    <th className="text-right py-2 pr-4 font-medium text-gray-600">Stops</th>
                    <th className="text-right py-2 font-medium text-gray-600">Round-trip cost</th>
                  </tr>
                </thead>
                <tbody>
                  {result.breakdown.map((entry, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="py-2 pr-4">Station {entry.from}</td>
                      <td className="py-2 pr-4">Station {entry.to}</td>
                      <td className="py-2 pr-4 text-right">{entry.stops}</td>
                      <td className="py-2 text-right">${entry.roundTripCost.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <details className="mt-6">
              <summary className="text-sm font-medium text-gray-700 cursor-pointer">
                View all candidate stations
              </summary>
              <table className="w-full text-sm mt-2">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 pr-4 font-medium text-gray-600">Station</th>
                    <th className="text-right py-2 font-medium text-gray-600">Total cost</th>
                  </tr>
                </thead>
                <tbody>
                  {result.candidateCosts.map((cc) => (
                    <tr
                      key={cc.station}
                      className={
                        cc.station === result.station
                          ? 'bg-red-50 border-b border-gray-100 font-semibold'
                          : 'border-b border-gray-100'
                      }
                    >
                      <td className="py-2 pr-4">
                        Station {cc.station}
                        {cc.station === result.station && (
                          <span className="ml-2 text-xs text-brand">★ optimal</span>
                        )}
                      </td>
                      <td className="py-2 text-right">${cc.cost.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>

            <p className="mt-4 text-xs text-gray-400">
              Algorithm: minimizes the sum of round-trip distances (|from − to| × 2) multiplied by
              fare per stop across all group members. Ties are broken by choosing the smallest
              station index.
            </p>
          </section>
        )}
      </main>

      <footer className="max-w-2xl mx-auto px-4 py-6 text-center text-xs text-gray-400">
        Meetup Station Calculator — optimal group travel planning
      </footer>
    </div>
  );
}
