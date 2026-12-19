
"use client";

import { useEffect, useState } from "react";

type Scenario = {
  id: number;
  name: string;
  users: string;
  storage: string;
  transfer: string;
  osControl: string;
  campusData: string;
  template: string;
  recommendation: string;
  reason: string;
  deploymentModel: string;
  deploymentReason: string;
  savedAt: string;
};

export default function ComparePage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");

  useEffect(() => {
    loadScenarios();
  }, []);

  function loadScenarios() {
    const saved = JSON.parse(
      localStorage.getItem("cloudwiseScenarios") || "[]"
    );

    setScenarios(saved);
  }

  const one = scenarios.find(
    (scenario) => String(scenario.id) === first
  );

  const two = scenarios.find(
    (scenario) => String(scenario.id) === second
  );

  function ScenarioCard({ scenario }: { scenario: Scenario }) {
    return (
      <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
        <h2 className="text-2xl font-bold text-blue-300 mb-5">
          {scenario.name}
        </h2>

        <div className="space-y-3 text-slate-200">
          <p>Users: {scenario.users}</p>
          <p>Storage: {scenario.storage} GB</p>
          <p>Data Transfer: {scenario.transfer} GB</p>
          <p>OS Control: {scenario.osControl}</p>
          <p>Campus Data: {scenario.campusData}</p>
          <p>Traffic Template: {scenario.template}</p>

          <hr className="border-slate-600" />

          <p className="text-green-400 font-semibold">
            Service Model: {scenario.recommendation}
          </p>

          <p>{scenario.reason}</p>

          <p className="text-blue-300 font-semibold">
            Deployment: {scenario.deploymentModel}
          </p>

          <p>{scenario.deploymentReason}</p>

          <p className="text-xs text-slate-400">
            Saved: {scenario.savedAt}
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">
      <div className="max-w-6xl mx-auto">

        <a href="/" className="text-blue-400">
          ← Back to Home
        </a>

        <h1 className="text-3xl font-bold text-blue-300 mt-8 mb-3">
          Compare Scenarios
        </h1>

        <p className="text-slate-400 mb-8">
          Select two saved workloads to compare their cloud recommendations.
        </p>

        <button
          onClick={loadScenarios}
          className="bg-blue-700 hover:bg-blue-600 px-5 py-2 rounded-lg mb-6"
        >
          Refresh Saved Scenarios
        </button>

        {scenarios.length < 2 ? (
          <div className="bg-slate-800 p-6 rounded-xl">
            <p className="text-amber-300 font-semibold">
              You need at least two saved scenarios.
            </p>
            <p className="text-slate-300 mt-2">
              Go to Workload, generate two different recommendations
              and click Save Scenario for each.
            </p>
            <a
              href="/workload"
              className="inline-block bg-blue-700 px-5 py-3 rounded-lg mt-5"
            >
              Go to Workload
            </a>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-5 mb-8">

              <select
                value={first}
                onChange={(e) => setFirst(e.target.value)}
                className="bg-slate-800 border border-slate-600 p-4 rounded-lg text-white"
              >
                <option value="">Select First Scenario</option>
                {scenarios.map((s) => (
                  <option key={s.id} value={String(s.id)}>
                    {s.name}
                  </option>
                ))}
              </select>

              <select
                value={second}
                onChange={(e) => setSecond(e.target.value)}
                className="bg-slate-800 border border-slate-600 p-4 rounded-lg text-white"
              >
                <option value="">Select Second Scenario</option>
                {scenarios.map((s) => (
                  <option key={s.id} value={String(s.id)}>
                    {s.name}
                  </option>
                ))}
              </select>

            </div>

            {first && second && first === second && (
              <p className="text-amber-400 mb-5">
                Please select two different scenarios.
              </p>
            )}

            {one && two && first !== second && (
              <>
                <h2 className="text-xl font-bold mb-5">
                  Side-by-Side Comparison
                </h2>

                <div className="grid md:grid-cols-2 gap-6">
                  <ScenarioCard scenario={one} />
                  <ScenarioCard scenario={two} />
                </div>
              </>
            )}
          </>
        )}

      </div>
    </main>
  );
}
