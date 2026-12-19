
export default function HowWeDecide() {
  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <a href="/dashboard" className="text-blue-400">
          ← Back to Dashboard
        </a>

        <h1 className="text-4xl font-bold mt-8 mb-3">
          How CloudWise Decides
        </h1>

        <p className="text-slate-400 mb-8">
          Our recommendation engine evaluates workload requirements
          to suggest a suitable cloud service and deployment model.
        </p>

        <section className="bg-slate-900 p-6 rounded-xl mb-5">
          <h2 className="text-2xl font-semibold mb-3">
            1. Service Model
          </h2>
          <ul className="list-disc pl-6 space-y-2 text-slate-300">
            <li>Choose IaaS when OS control is required.</li>
            <li>Choose IaaS for high traffic or large storage and data transfer needs.</li>
            <li>Choose SaaS for workloads with up to 100 users when OS control is not needed.</li>
            <li>Otherwise, recommend PaaS.</li>
          </ul>
        </section>

        <section className="bg-slate-900 p-6 rounded-xl mb-5">
          <h2 className="text-2xl font-semibold mb-3">
            2. Deployment Model
          </h2>
          <ul className="list-disc pl-6 space-y-2 text-slate-300">
            <li>Private Cloud: campus data and OS control are required.</li>
            <li>Hybrid Cloud: campus data is involved without OS control.</li>
            <li>Public Cloud: other workloads.</li>
          </ul>
        </section>

        <section className="bg-slate-900 p-6 rounded-xl">
          <h2 className="text-2xl font-semibold mb-3">
            3. Scaling Rules
          </h2>
          <ul className="list-disc pl-6 space-y-2 text-slate-300">
            <li>Target utilisation: 70%.</li>
            <li>Minimum instances: 1.</li>
            <li>Scale-up delay: 1 hour.</li>
            <li>Required instances = ceiling of traffic divided by usable instance capacity.</li>
          </ul>
        </section>

        <p className="text-slate-500 text-sm mt-6">
          These are the current implementation rules. Recommendations
          are based on the workload details entered by the user.
        </p>
      </div>
    </main>
  );
}
