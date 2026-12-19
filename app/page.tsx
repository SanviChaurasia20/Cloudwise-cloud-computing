
import Link from "next/link";

const features = [
  {
    title: "Cloud Recommendation",
    description: "Find the best cloud service and deployment model.",
    link: "/workload",
  },
  {
    title: "Cost Calculator",
    description: "Compare monthly cloud expenses.",
    link: "/cost",
  },
  {
    title: "Scaling Simulator",
    description: "Understand automatic cloud scaling.",
    link: "/scaling",
  },
  {
    title: "Compare Scenarios",
    description: "Compare your saved cloud workload scenarios.",
    link: "/compare",
  },
  {
    title: "How We Decide",
    description: "Understand CloudWise recommendation rules.",
    link: "/how-we-decide",
  },
  {
    title: "Dashboard",
    description: "View your CloudWise dashboard.",
    link: "/dashboard",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-100">

      <nav className="bg-blue-900 text-white p-5">
        <h1 className="text-3xl font-bold">CloudWise</h1>
        <p className="text-sm mt-1">
          Smart Cloud Cost & Scaling Advisor
        </p>
      </nav>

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

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 px-10 pb-12">
        {features.map((feature) => (
          <Link
            href={feature.link}
            key={feature.title}
            className="block bg-white p-7 rounded-xl shadow hover:shadow-xl hover:bg-blue-50 transition"
          >
            <h3 className="text-xl font-bold text-blue-900">
              {feature.title}
            </h3>

            <p className="text-gray-600 mt-3">
              {feature.description}
            </p>

            <p className="text-blue-700 font-semibold mt-5">
              Open Feature →
            </p>
          </Link>
        ))}
      </section>

    </main>
  );
}
