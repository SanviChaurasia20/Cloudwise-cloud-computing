
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type CostData = {
  costs: { name: string; cost: number }[];
  cheapest: string;
  cheapestCost: number;
};

type ScalingData = {
  users: number;
  servers: number;
};

export default function Dashboard() {
  const [costData, setCostData] = useState<CostData | null>(null);
  const [scalingData, setScalingData] = useState<ScalingData | null>(null);

  const [scenarioCount, setScenarioCount] = useState(0);

  useEffect(() => {
    function loadDashboardData() {
      const savedCost = localStorage.getItem("cloudwiseCost");
      const savedScaling = localStorage.getItem("cloudwiseScaling");
      const savedScenarios = localStorage.getItem("cloudwiseScenarios");

      if (savedCost) {
        setCostData(JSON.parse(savedCost));
      }

      if (savedScaling) {
        setScalingData(JSON.parse(savedScaling));
      }

      if (savedScenarios) {
        setScenarioCount(JSON.parse(savedScenarios).length);
      }
    }

    loadDashboardData();

    const interval = setInterval(loadDashboardData, 1000);

    return () => clearInterval(interval);
  }, []);

  const highestCost =
    costData && costData.costs.length > 0
      ? Math.max(...costData.costs.map((item) => item.cost))
      : 0;

  const savings =
    highestCost > 0
      ? ((highestCost - costData!.cheapestCost) / highestCost) * 100
      : 0;

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col md:flex-row">

      {/* Sidebar */}
      <aside className="bg-slate-900 border-r border-slate-700 text-white p-6 md:w-64">
        <h1 className="text-2xl font-bold text-blue-400">
          CloudWise
        </h1>

        <div className="mt-8 space-y-5">
          <Link href="/dashboard" className="block text-blue-300 font-semibold hover:text-white">
            Dashboard
          </Link>

          <Link href="/workload" className="block hover:text-blue-300">
            Cloud Recommendation
          </Link>

          <Link href="/cost" className="block hover:text-blue-300">
            Cost Calculator
          </Link>

          <Link href="/scaling" className="block hover:text-blue-300">
            Scaling Simulator
          </Link>

          <Link href="/scenarios" className="block hover:text-blue-300">
            Saved Scenarios
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <section className="flex-1 p-8">

        <h2 className="text-3xl font-bold text-blue-300">
          Welcome to Dashboard!
        </h2>

        <p className="text-slate-300 mt-2">
          Manage your cloud resources easily.
        </p>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">

          {/* Cloud Cost */}
          <Link href="/cost" className="bg-slate-800 border border-slate-700 p-6 rounded-xl shadow hover:border-blue-400">
            <h3 className="font-bold text-lg">
              Cloud Cost
            </h3>

            <p className="text-2xl text-blue-400 mt-3">
              {costData
                ? `₹${costData.cheapestCost.toLocaleString("en-IN")}`
                : "₹0"}
            </p>

            <p className="text-slate-400 mt-2">
              Estimated monthly cost
            </p>

            <p className="text-blue-300 mt-4">
              Open Calculator →
            </p>
          </Link>

          {/* Active Servers */}
          <Link href="/scaling" className="bg-slate-800 border border-slate-700 p-6 rounded-xl shadow hover:border-blue-400">
            <h3 className="font-bold text-lg">
              Active Servers
            </h3>

            <p className="text-2xl text-blue-400 mt-3">
              {scalingData ? scalingData.servers : 0}
            </p>

            <p className="text-slate-400 mt-2">
              Recommended servers
            </p>

            <p className="text-slate-300 text-sm mt-2">
              Expected Users: {scalingData ? scalingData.users : "Not calculated"}
            </p>

            <p className="text-blue-300 mt-4">
              Open Simulator →
            </p>
          </Link>

          {/* Cloud Savings */}
          <Link href="/cost" className="bg-slate-800 border border-slate-700 p-6 rounded-xl shadow hover:border-blue-400">
            <h3 className="font-bold text-lg">
              Cloud Savings
            </h3>

            <p className="text-2xl text-green-400 mt-3">
              {costData ? `${savings.toFixed(1)}%` : "0%"}
            </p>

            <p className="text-slate-400 mt-2">
              Potential cost savings
            </p>

            <p className="text-blue-300 mt-4">
              View Cost Comparison →
            </p>
          </Link>

          {/* Saved Scenarios */}
          <Link href="/scenarios" className="bg-slate-800 border border-slate-700 p-6 rounded-xl shadow hover:border-blue-400">
            <h3 className="font-bold text-lg">
              Saved Scenarios
            </h3>

            <p className="text-2xl text-purple-400 mt-3">
              {scenarioCount}
            </p>

            <p className="text-slate-400 mt-2">
              Saved workload scenarios
            </p>

            <p className="text-blue-300 mt-4">
              View Scenarios →
            </p>
          </Link>

        </div>

        {/* Cost Comparison */}
        <div className="bg-slate-800 border border-slate-700 p-8 rounded-xl shadow mt-8">

          <h3 className="text-xl font-bold text-blue-300">
            Cloud Cost Summary
          </h3>

          {costData ? (
            <>
              <p className="text-green-400 font-bold text-lg mt-4">
                Cheapest Provider: {costData.cheapest}
              </p>

              <p className="text-white text-2xl font-bold mt-2">
                ₹{costData.cheapestCost.toLocaleString("en-IN")}
              </p>

              <p className="text-slate-400 mt-1">
                Estimated monthly cost
              </p>

              <div className="mt-6 space-y-3">
                {costData.costs.map((item) => (
                  <div
                    key={item.name}
                    className="flex justify-between border-b border-slate-600 py-3"
                  >
                    <span className="text-slate-200">
                      {item.name}
                    </span>

                    <span className="font-semibold text-white">
                      ₹{item.cost.toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-green-400 mt-5 font-semibold">
                Potential Savings: {savings.toFixed(1)}%
              </p>
            </>
          ) : (
            <p className="text-slate-400 mt-4">
              No cost data available yet. Please calculate your cloud cost first.
            </p>
          )}

          <Link
            href="/cost"
            className="inline-block bg-blue-700 text-white px-6 py-3 rounded-lg mt-6 hover:bg-blue-600"
          >
            Calculate Cloud Cost →
          </Link>

        </div>

        {/* Getting Started */}
        <div className="bg-slate-800 border border-slate-700 p-8 rounded-xl shadow mt-8">

          <h3 className="text-xl font-bold text-blue-300">
            Get Started with CloudWise
          </h3>

          <p className="text-slate-300 mt-3">
            Enter your cloud workload requirements to get recommendations.
          </p>

          <Link
            href="/workload"
            className="inline-block bg-blue-700 text-white px-6 py-3 rounded-lg mt-6 hover:bg-blue-600"
          >
            Enter Workload →
          </Link>

        </div>

      </section>
    </main>
  );
}
