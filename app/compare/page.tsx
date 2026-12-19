
"use client";

import { useEffect, useState } from "react";

type Scenario = {
  id?: string;
  name?: string;
  appName?: string;
  users?: string;
  storage?: string;
  transfer?: string;
  recommendation?: {
    serviceModel?: string;
    deploymentModel?: string;
  };
};

export default function ComparePage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");

  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("cloudwiseScenarios") || "[]"
    );
    setScenarios(saved);
  }, []);

  const one = scenarios.find(
    (s, i) => (s.id || String(i)) === first
  );

  const two = scenarios.find(
    (s, i) => (s.id || String(i)) === second
  );

  function details(s: Scenario | undefined) {
    if (!s) return null;
    return (
      <div className="bg-slate-900 p-6 rounded-xl">
        <h2 className="text-xl font-bold mb-4">
          {s.appName || s.name || "Saved Scenario"}
        </h2>
        <p>Users: {s.users ?? "—"}</p>
        <p>Storage: {s.storage ?? "—"} GB</p>
        <p>Data Transfer: {s.transfer ?? "—"} GB</p>
        <p>Service: {s.recommendation?.serviceModel || "Not saved"}</p>
        <p>Deployment: {s.recommendation?.deploymentModel || "Not saved"}</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">
      <div className="max-w-5xl mx-auto">
        <a href="/dashboard" className="text-blue-400">
          ← Back to Dashboard
        </a>

        <h1 className="text-3xl font-bold my-6">
          Compare Scenarios
        </h1>

        {scenarios.length < 2 ? (
          <p className="text-slate-300">
            Save at least two scenarios from the Workload page
            to compare them here.
          </p>
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <select
                value={first}
                onChange={(e) => setFirst(e.target.value)}
                className="bg-slate-800 p-3 rounded-lg"
              >
                <option value="">Select first scenario</option>
                {scenarios.map((s, i) => (
                  <option key={i} value={s.id || String(i)}>
                    {s.appName || s.name || `Scenario ${i + 1}`}
                  </option>
                ))}
              </select>

              <select
                value={second}
                onChange={(e) => setSecond(e.target.value)}
                className="bg-slate-800 p-3 rounded-lg"
              >
                <option value="">Select second scenario</option>
                {scenarios.map((s, i) => (
                  <option key={i} value={s.id || String(i)}>
                    {s.appName || s.name || `Scenario ${i + 1}`}
                  </option>
                ))}
              </select>
            </div>

            {first && second && first === second && (
              <p className="text-amber-400 mb-4">
                Please select two different scenarios.
              </p>
            )}

            {first && second && first !== second && (
              <div className="grid md:grid-cols-2 gap-4">
                {details(one)}
                {details(two)}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

