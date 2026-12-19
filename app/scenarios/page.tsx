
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
  recommendation: string;
  reason: string;
  deploymentModel: string;
  deploymentReason: string;
  savedAt: string;
};

export default function SavedScenarios() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("cloudwiseScenarios");

    if (saved) {
      setScenarios(JSON.parse(saved));
    }
  }, []);

  function deleteScenario(id: number) {
    const updatedScenarios = scenarios.filter(
      (scenario) => scenario.id !== id
    );

    setScenarios(updatedScenarios);

    localStorage.setItem(
      "cloudwiseScenarios",
      JSON.stringify(updatedScenarios)
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <h1 className="text-3xl font-bold text-blue-300">
        Saved Scenarios
      </h1>

      <p className="text-slate-300 mt-2">
        View and manage your saved cloud workload scenarios.
      </p>

      {scenarios.length === 0 ? (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 mt-8 max-w-2xl">
          <h2 className="text-xl font-semibold text-white">
            No Saved Scenarios Yet
          </h2>
          <p className="text-slate-400 mt-3">
            Go to Workload Input, generate a cloud recommendation,
            and click Save Scenario.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          {scenarios.map((scenario) => (
            <div
              key={scenario.id}
              className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-blue-300">
                {scenario.name}
              </h2>

              <p className="text-xs text-slate-400 mt-2">
                Saved: {scenario.savedAt}
              </p>

              <div className="border-t border-slate-600 mt-5 pt-5 space-y-3">
                <p className="text-slate-300">
                  Expected Users:{" "}
                  <strong className="text-white">
                    {scenario.users}
                  </strong>
                </p>

                <p className="text-slate-300">
                  Storage:{" "}
                  <strong className="text-white">
                    {scenario.storage} GB
                  </strong>
                </p>

                <p className="text-slate-300">
                  Data Transfer:{" "}
                  <strong className="text-white">
                    {scenario.transfer} GB
                  </strong>
                </p>

                <p className="text-slate-300">
                  OS Control:{" "}
                  <strong className="text-white">
                    {scenario.osControl}
                  </strong>
                </p>

                <p className="text-slate-300">
                  Campus Data:{" "}
                  <strong className="text-white">
                    {scenario.campusData}
                  </strong>
                </p>
              </div>

              <div className="border-t border-slate-600 mt-5 pt-5">
                <p className="text-slate-400">
                  Recommended Service Model
                </p>

                <p className="text-xl font-bold text-green-400 mt-2">
                  {scenario.recommendation}
                </p>

                <p className="text-slate-300 mt-2">
                  {scenario.reason}
                </p>

                <p className="text-slate-400 mt-5">
                  Deployment Model
                </p>

                <p className="text-xl font-bold text-blue-300 mt-2">
                  {scenario.deploymentModel}
                </p>

                <p className="text-slate-300 mt-2">
                  {scenario.deploymentReason}
                </p>
              </div>

              <button
                onClick={() => deleteScenario(scenario.id)}
                className="w-full bg-red-700 hover:bg-red-600 text-white p-3 rounded-lg font-semibold mt-6"
              >
                Delete Scenario
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
