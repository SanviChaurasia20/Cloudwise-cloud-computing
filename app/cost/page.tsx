
"use client";

import { useState } from "react";

type CostOption = {
  name: string;
  compute: number;
  storage: number;
  transfer: number;
  total: number;
};

const defaultTraffic = [
  10, 8, 6, 5, 5, 8, 15, 30,
  45, 50, 55, 60, 65, 60, 55, 50,
  55, 65, 70, 60, 45, 30, 20, 12,
];

export default function CostCalculator() {
  const [users, setUsers] = useState("100");
  const [storage, setStorage] = useState("50");
  const [transfer, setTransfer] = useState("100");
  const [traffic, setTraffic] = useState(defaultTraffic.join(","));

  const [costs, setCosts] = useState<CostOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function calculateCost(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setCosts([]);

    const trafficCurve = traffic
      .split(",")
      .map((value) => Number(value.trim()));

    if (
      trafficCurve.length !== 24 ||
      trafficCurve.some(
        (value) => !Number.isFinite(value) || value < 0
      )
    ) {
      setError("Please enter exactly 24 valid non-negative traffic values.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "CloudWise Workload",
          users: Number(users),
          storage: Number(storage),
          transfer: Number(transfer),
          trafficCurve,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Cost calculation failed.");
      }

      setCosts(result.options);

      const cheapest = result.options.reduce(
        (a: CostOption, b: CostOption) =>
          a.total < b.total ? a : b
      );

      localStorage.setItem(
        "cloudwiseCost",
        JSON.stringify({
          costs: result.options.map((item: CostOption) => ({
            name: item.name,
            cost: item.total,
          })),
          cheapest: cheapest.name,
          cheapestCost: cheapest.total,
        })
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const cheapest = costs.length
    ? costs.reduce((a, b) => (a.total < b.total ? a : b))
    : null;

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <h1 className="text-3xl font-bold text-blue-300">
        Cloud Cost Calculator
      </h1>

      <p className="text-slate-300 mt-2">
        Compare monthly costs using the ABES Cloud rate card.
      </p>

      <form
        onSubmit={calculateCost}
        className="bg-slate-800 border border-slate-600 p-8 rounded-xl shadow-lg max-w-3xl mt-8"
      >
        <label className="block font-semibold text-white mb-2">
          Expected Number of Users
        </label>

        <input
          type="number"
          min="1"
          required
          value={users}
          onChange={(e) => setUsers(e.target.value)}
          className="w-full border-2 border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-5"
        />

        <label className="block font-semibold text-white mb-2">
          Storage Required (GB)
        </label>

        <input
          type="number"
          min="0"
          required
          value={storage}
          onChange={(e) => setStorage(e.target.value)}
          className="w-full border-2 border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-5"
        />

        <label className="block font-semibold text-white mb-2">
          Monthly Data Transfer Out (GB)
        </label>

        <input
          type="number"
          min="0"
          required
          value={transfer}
          onChange={(e) => setTransfer(e.target.value)}
          className="w-full border-2 border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-5"
        />

        <label className="block font-semibold text-white mb-2">
          24-Hour Traffic Curve (requests/second)
        </label>

        <textarea
          required
          value={traffic}
          onChange={(e) => setTraffic(e.target.value)}
          rows={4}
          className="w-full border-2 border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-2"
        />

        <p className="text-sm text-slate-400 mb-6">
          Enter exactly 24 comma-separated values, one for each hour.
          The default values represent a sample workload.
        </p>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-700 text-white p-3 rounded-lg font-semibold hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? "Calculating..." : "Calculate Cloud Cost"}
        </button>

        {error && (
          <p className="text-red-400 mt-4">{error}</p>
        )}
      </form>

      {costs.length > 0 && (
        <section className="bg-slate-800 border border-slate-600 p-8 rounded-xl shadow-lg max-w-4xl mt-8">
          <h2 className="text-2xl font-bold text-blue-300 mb-5">
            Monthly Cost Comparison
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-600 text-blue-200">
                  <th className="py-3 pr-3">Cloud Option</th>
                  <th className="py-3 pr-3">Compute</th>
                  <th className="py-3 pr-3">Storage</th>
                  <th className="py-3 pr-3">Transfer</th>
                  <th className="py-3">Total</th>
                </tr>
              </thead>

              <tbody>
                {costs.map((item) => (
                  <tr
                    key={item.name}
                    className="border-b border-slate-700"
                  >
                    <td className="py-4 pr-3 font-semibold">
                      {item.name}
                    </td>
                    <td className="py-4 pr-3">
                      ₹{item.compute.toLocaleString("en-IN")}
                    </td>
                    <td className="py-4 pr-3">
                      ₹{item.storage.toLocaleString("en-IN")}
                    </td>
                    <td className="py-4 pr-3">
                      ₹{item.transfer.toLocaleString("en-IN")}
                    </td>
                    <td className="py-4 font-bold text-white">
                      ₹{item.total.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {cheapest && (
            <div className="mt-6 border border-green-700 bg-slate-900 p-5 rounded-lg">
              <p className="text-green-400 font-bold text-lg">
                Cheapest Option: {cheapest.name}
              </p>
              <p className="text-white mt-2">
                Monthly Cost: ₹
                {cheapest.total.toLocaleString("en-IN")}
              </p>
            </div>
          )}

          <p className="text-sm text-slate-400 mt-4">
            All prices are simulated using the ABES Cloud Hackathon
            rate card. Monthly estimates use a 30-day month.
          </p>
        </section>
      )}
    </main>
  );
}
