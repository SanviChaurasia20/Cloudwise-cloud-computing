
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-100">

      {/* Navbar */}
      <nav className="bg-blue-900 text-white p-5">
        <h1 className="text-3xl font-bold">
          CloudWise
        </h1>
        <p className="text-sm mt-1">
          Smart Cloud Cost & Scaling Advisor
        </p>
      </nav>

      {/* Welcome Section */}
      <section className="text-center py-16 px-5">

        <h2 className="text-4xl font-bold text-blue-900">
          Welcome to CloudWise
        </h2>

        <p className="text-gray-600 mt-4 text-lg">
          Make smarter cloud decisions and save money.
        </p>

        <Link
          href="/workload"
          className="inline-block bg-blue-700 text-white px-8 py-3 rounded-lg mt-7 hover:bg-blue-800"
        >
          Get Started
        </Link>

      </section>

      {/* Features */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 px-10 pb-12">

        <div className="bg-white p-7 rounded-xl shadow">
          <h3 className="text-xl font-bold text-blue-900">
            Cloud Recommendation
          </h3>
          <p className="text-gray-600 mt-3">
            Find the best cloud service model.
          </p>
        </div>

        <div className="bg-white p-7 rounded-xl shadow">
          <h3 className="text-xl font-bold text-blue-900">
            Cost Calculator
          </h3>
          <p className="text-gray-600 mt-3">
            Compare monthly cloud expenses.
          </p>
        </div>

        <div className="bg-white p-7 rounded-xl shadow">
          <h3 className="text-xl font-bold text-blue-900">
            Scaling Simulator
          </h3>
          <p className="text-gray-600 mt-3">
            Understand automatic cloud scaling.
          </p>
        </div>

      </section>

    </main>
  );
}
