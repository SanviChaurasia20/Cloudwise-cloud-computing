
"use client";

import { useState } from "react";
import { CLOUD_CONFIG } from "../config/cloudConfig";

export default function ScalingSimulator() {
  const defaultTraffic = [
    10, 8, 6, 5, 5, 8, 15, 30,
    45, 50, 55, 60, 65, 60, 55, 50,
    55, 65, 70, 60, 45, 30, 20, 12,
  ];

  const [traffic, setTraffic] = useState(defaultTraffic.join(","));
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  function simulateScaling(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setResult(null);

    const values = traffic.split(",").map((v) => Number(v.trim()));

    if (
      values.length !== 24 ||
      values.some((v) => !Number.isFinite(v) || v < 0)
    ) {
      setError("Please enter exactly 24 valid non-negative traffic values.");
      return;
    }

    const config = CLOUD_CONFIG;
    const capacity =
      config.paas.capacity * config.targetUtilisation;

    const minimum = config.minimumInstances;

    // Desired instances for each hour.
    const required = values.map((requests) =>
      Math.max(minimum, Math.ceil(requests / capacity))
    );

    // Scale-up takes one hour. Scale-down is immediate.
    const actual: number[] = [];

    for (let hour = 0; hour < 24; hour++) {
      if (hour === 0) {
        actual.push(minimum);
      } else if (required[hour] > actual[hour - 1]) {
        actual.push(
          Math.max(actual[hour - 1], required[hour - 1])
        );
      } else {
        actual.push(required[hour]);
      }
    }

    const peakInstances = Math.max(...required);

    const fixedInstanceHours = peakInstances * 24;
    const scaledInstanceHours = actual.reduce((a, b) => a + b, 0);

    const wastePercentage =
      fixedInstanceHours > 0
        ? ((fixedInstanceHours - scaledInstanceHours) /
            fixedInstanceHours) *
          100
        : 0;

    const fixedMonthlyCost =
      fixedInstanceHours *
      config.paas.pricePerHour *
      config.daysPerMonth;

    const scaledMonthlyCost =
      scaledInstanceHours *
      config.paas.pricePerHour *
      config.daysPerMonth;

    const savedMoney = fixedMonthlyCost - scaledMonthlyCost;

    const breaches = values
      .map((requests, hour) => ({
        hour,
        requests,
        availableCapacity: actual[hour] * capacity,
      }))
      .filter((item) => item.requests > item.availableCapacity)
      .map((item) => item.hour);

    const resultData = {
      required,
      actual,
      peakInstances,
      wastePercentage,
      fixedMonthlyCost,
      scaledMonthlyCost,
      savedMoney,
      breaches,
      scaledInstanceHours,
      fixedInstanceHours,
    };

    setResult(resultData);

    localStorage.setItem(
      "cloudwiseScaling",
      JSON.stringify({
        peakInstances,
        scaledMonthlyCost,
        fixedMonthlyCost,
        savedMoney,
        wastePercentage,
        breachHours: breaches.length,
      })
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <h1 className="text-3xl font-bold text-blue-300">
        Cloud Elasticity Simulator
      </h1>

      <p className="text-slate-300 mt-2">
        Simulate hourly autoscaling using the ABES Cloud configuration.
      </p>

      <form
        onSubmit={simulateScaling}
        className="bg-slate-800 border border-slate-600 p-8 rounded-xl shadow-lg max-w-3xl mt-8"
      >
        <label className="block font-semibold text-white mb-2">
          24-Hour Traffic Curve (requests/second)
        </label>

        <textarea
          value={traffic}
          onChange={(e) => setTraffic(e.target.value)}
          rows={4}
          required
          className="w-full border-2 border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-3"
        />

        <p className="text-sm text-slate-400 mb-6">
          Enter exactly 24 comma-separated hourly traffic values.
        </p>

        <button
          type="submit"
          className="w-full bg-blue-700 text-white p-3 rounded-lg font-semibold hover:bg-blue-600"
        >
          Simulate Scaling
        </button>

        {error && (
          <p className="text-red-400 mt-4">{error}</p>
        )}
      </form>

      {result && (
        <section className="bg-slate-800 border border-slate-600 p-8 rounded-xl shadow-lg max-w-5xl mt-8">
          <h2 className="text-2xl font-bold text-blue-300 mb-6">
            Scaling Results
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900 p-5 rounded-lg">
              <p className="text-slate-400">Peak Instances Required</p>
              <p className="text-3xl font-bold text-white mt-2">
                {result.peakInstances}
              </p>
            </div>

            <div className="bg-slate-900 p-5 rounded-lg">
              <p className="text-slate-400">Over-provisioning Waste</p>
              <p className="text-3xl font-bold text-yellow-400 mt-2">
                {result.wastePercentage.toFixed(2)}%
              </p>
            </div>

            <div className="bg-slate-900 p-5 rounded-lg">
              <p className="text-slate-400">Money Saved Per Month</p>
              <p className="text-3xl font-bold text-green-400 mt-2">
                ₹{result.savedMoney.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="bg-slate-900 p-5 rounded-lg">
              <p className="text-slate-400">SLA Breach Hours</p>
              <p className="text-3xl font-bold text-red-400 mt-2">
                {result.breaches.length}
              </p>
            </div>
          </div>

          <h3 className="text-xl font-bold text-blue-300 mt-8 mb-4">
            Hourly Instance Comparison
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-600 text-blue-200">
                  <th className="p-3">Hour</th>
                  <th className="p-3">Traffic (req/s)</th>
                  <th className="p-3">Instances Needed</th>
                  <th className="p-3">Actual Instances</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {result.required.map((needed: number, hour: number) => (
                  <tr
                    key={hour}
                    className="border-b border-slate-700"
                  >
                    <td className="p-3">{hour}:00</td>
                    <td className="p-3">{Number(traffic.split(",")[hour])}</td>
                    <td className="p-3">{needed}</td>
                    <td className="p-3">{result.actual[hour]}</td>
                    <td className="p-3">
                      {result.breaches.includes(hour) ? (
                        <span className="text-red-400 font-semibold">
                          SLA Breach
                        </span>
                      ) : (
                        <span className="text-green-400 font-semibold">
                          Healthy
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 bg-slate-900 rounded-lg p-5">
            <h3 className="font-bold text-blue-300 mb-4">
              Monthly Cost Comparison
            </h3>

            <p className="text-slate-300">
              Fixed Peak Provisioning:{" "}
              <strong className="text-white">
                ₹{result.fixedMonthlyCost.toLocaleString("en-IN")}
              </strong>
            </p>

            <p className="text-slate-300 mt-3">
              Elastic Scaling:{" "}
              <strong className="text-white">
                ₹{result.scaledMonthlyCost.toLocaleString("en-IN")}
              </strong>
            </p>

            <p className="text-green-400 font-bold mt-4">
              Monthly Savings: ₹
              {result.savedMoney.toLocaleString("en-IN")}
            </p>
          </div>

          <p className="text-sm text-slate-400 mt-6">
            Assumptions: PaaS capacity 150 requests/second per
            instance, 70% target utilisation, minimum one instance,
            one-hour scale-up delay. Daily traffic repeats for 30 days.
          </p>
        </section>
      )}
    </main>
  );
}
