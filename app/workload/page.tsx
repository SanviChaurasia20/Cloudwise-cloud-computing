
"use client";

import { useState } from "react";

const trafficTemplates: Record<string, number[]> = {
  "College ERP": [
    5, 5, 5, 5, 10, 20, 40, 60,
    80, 100, 120, 100, 80, 100, 120, 100,
    80, 60, 40, 30, 20, 10, 5, 5,
  ],
  "Food Delivery": [
    5, 3, 2, 2, 2, 5, 10, 20,
    30, 40, 50, 80, 120, 100, 60, 40,
    50, 80, 120, 150, 130, 80, 40, 15,
  ],
};

export default function Workload() {
  const [name, setName] = useState("");
  const [users, setUsers] = useState("");
  const [storage, setStorage] = useState("");
  const [transfer, setTransfer] = useState("");
  const [osControl, setOsControl] = useState("No");
  const [campusData, setCampusData] = useState("No");

  const [template, setTemplate] = useState("College ERP");
  const [trafficCurve, setTrafficCurve] = useState(
    trafficTemplates["College ERP"].join(", ")
  );

  const [recommendation, setRecommendation] = useState("");
  const [reason, setReason] = useState("");
  const [deploymentModel, setDeploymentModel] = useState("");
  const [deploymentReason, setDeploymentReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleTemplateChange(value: string) {
    setTemplate(value);

    if (trafficTemplates[value]) {
      setTrafficCurve(trafficTemplates[value].join(", "));
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const values = trafficCurve
      .split(",")
      .map((value) => value.trim())
      .filter((value) => value !== "")
      .map(Number);

    if (
      values.length !== 24 ||
      values.some((value) => !Number.isFinite(value) || value < 0)
    ) {
      alert("Please enter exactly 24 valid non-negative traffic values.");
      return;
    }

    setLoading(true);
    setSaved(false);
    setRecommendation("");
    setReason("");
    setDeploymentModel("");
    setDeploymentReason("");

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          users,
          storage,
          transfer,
          osControl,
          campusData,
          template,
          trafficCurve: values,
        }),
      });

      if (!response.ok) {
        throw new Error("API request failed");
      }

      const data = await response.json();

      setRecommendation(data.recommendedService);
      setReason(data.reason);
      setDeploymentModel(data.deploymentModel);
      setDeploymentReason(data.deploymentReason);
    } catch {
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function saveScenario() {
    const existingScenarios = JSON.parse(
      localStorage.getItem("cloudwiseScenarios") || "[]"
    );

    const newScenario = {
      id: Date.now(),
      name,
      users,
      storage,
      transfer,
      osControl,
      campusData,
      template,
      trafficCurve: trafficCurve.split(",").map(Number),
      recommendation,
      reason,
      deploymentModel,
      deploymentReason,
      savedAt: new Date().toLocaleString(),
    };

    existingScenarios.push(newScenario);

    localStorage.setItem(
      "cloudwiseScenarios",
      JSON.stringify(existingScenarios)
    );

    setSaved(true);
  }

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <h1 className="text-3xl font-bold text-blue-300">
        Workload Input
      </h1>

      <p className="text-slate-300 mt-2">
        Enter your application requirements and hourly traffic.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-slate-800 border border-slate-700 p-8 rounded-xl shadow-lg max-w-2xl mt-8"
      >
        <label className="block font-semibold text-white mb-2">
          Application Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter application name"
          required
          className="w-full border border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-5 placeholder:text-slate-500"
        />

        <label className="block font-semibold text-white mb-2">
          Expected Number of Users
        </label>
        <input
          type="number"
          min="1"
          value={users}
          onChange={(e) => setUsers(e.target.value)}
          placeholder="Example: 800"
          required
          className="w-full border border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-5 placeholder:text-slate-500"
        />

        <label className="block font-semibold text-white mb-2">
          Storage Required (GB)
        </label>
        <input
          type="number"
          min="0"
          value={storage}
          onChange={(e) => setStorage(e.target.value)}
          placeholder="Example: 50"
          required
          className="w-full border border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-5 placeholder:text-slate-500"
        />

        <label className="block font-semibold text-white mb-2">
          Monthly Data Transfer (GB)
        </label>
        <input
          type="number"
          min="0"
          value={transfer}
          onChange={(e) => setTransfer(e.target.value)}
          placeholder="Example: 100"
          required
          className="w-full border border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-5 placeholder:text-slate-500"
        />

        <label className="block font-semibold text-white mb-2">
          Traffic Template
        </label>
        <select
          value={template}
          onChange={(e) => handleTemplateChange(e.target.value)}
          className="w-full border border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-5"
        >
          <option>College ERP</option>
          <option>Food Delivery</option>
          <option value="Custom">Custom Traffic Curve</option>
        </select>

        <label className="block font-semibold text-white mb-2">
          24-Hour Traffic Curve (Requests per second)
        </label>
        <textarea
          value={trafficCurve}
          onChange={(e) => {
            setTrafficCurve(e.target.value);
            setTemplate("Custom");
          }}
          rows={4}
          required
          placeholder="Enter 24 comma-separated hourly values"
          className="w-full border border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-2"
        />

        <p className="text-slate-400 text-sm mb-5">
          Enter exactly 24 comma-separated values, one for each hour.
          Example: 5, 10, 15, 20 ...
        </p>

        <label className="block font-semibold text-white mb-2">
          Do you need Operating System Control?
        </label>
        <select
          value={osControl}
          onChange={(e) => setOsControl(e.target.value)}
          className="w-full border border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-5"
        >
          <option>Yes</option>
          <option>No</option>
        </select>

        <label className="block font-semibold text-white mb-2">
          Do you need Campus Data?
        </label>
        <select
          value={campusData}
          onChange={(e) => setCampusData(e.target.value)}
          className="w-full border border-slate-500 bg-slate-950 text-white p-3 rounded-lg mb-6"
        >
          <option>Yes</option>
          <option>No</option>
        </select>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-700 text-white p-3 rounded-lg font-semibold hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? "Generating..." : "Get Cloud Recommendation"}
        </button>
      </form>

      {recommendation && (
        <div className="bg-slate-800 border border-slate-700 p-8 rounded-xl shadow-lg max-w-2xl mt-8">
          <h2 className="text-2xl font-bold text-blue-300">
            Your Cloud Recommendation
          </h2>

          <div className="mt-6 border-b border-slate-600 pb-5">
            <p className="text-slate-400">Application Name</p>
            <p className="text-white font-semibold text-lg mt-1">
              {name}
            </p>
          </div>

          <div className="mt-5 border-b border-slate-600 pb-5">
            <p className="text-slate-400">
              Recommended Service Model
            </p>
            <p className="text-xl font-bold text-green-400 mt-2">
              {recommendation}
            </p>
            <p className="text-slate-300 mt-2">{reason}</p>
          </div>

          <div className="mt-5">
            <p className="text-slate-400">
              Recommended Deployment Model
            </p>
            <p className="text-xl font-bold text-blue-300 mt-2">
              {deploymentModel}
            </p>
            <p className="text-slate-300 mt-2">
              {deploymentReason}
            </p>
          </div>

          <button
            type="button"
            onClick={saveScenario}
            className="w-full bg-green-700 text-white p-3 rounded-lg font-semibold hover:bg-green-600 mt-8"
          >
            Save Scenario
          </button>

          {saved && (
            <p className="text-green-400 font-semibold mt-4 text-center">
              Scenario saved successfully!
            </p>
          )}
        </div>
      )}
    </main>
  );
}
