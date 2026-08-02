import Link from "next/link";

export default function HomePage() {
  return (
    <main className="relative min-h-dvh flex flex-col items-center justify-center px-4">
      {/* Hero */}
      <div className="relative z-10 text-center max-w-4xl mx-auto animate-fade-in">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 mb-8">
          <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center font-bold text-white text-xl shadow-[0_0_20px_rgba(99,102,241,0.5)]">
            H
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">HIGGS</span>
        </div>
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
          <span className="text-white">Resumes describe </span>
          <span className="gradient-text">your past.</span>
          <br />
          <span className="text-white">HIGGS </span>
          <span className="gradient-text">computes your future.</span>
        </h1>

        <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          A proprietary AI capability computation engine. Ingests your GitHub, certifications,
          projects, and experience — builds a dynamic, continuously-updating capability genome.{" "}
          <span className="text-slate-300">Not a resume. Not a scorecard. A live model of who you are.</span>
        </p>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/sign-up" className="btn-primary text-base px-8 py-3">
            Build Your Genome →
          </Link>
          <Link href="/sign-in" className="btn-ghost text-base px-8 py-3">
            Sign In
          </Link>
        </div>

        {/* Trust signals */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
          {[
            {
              icon: "🧬",
              title: "Capability Genome",
              desc: "A live, explorable model — not a static scorecard",
            },
            {
              icon: "🕸️",
              title: "Knowledge Graph",
              desc: "Neo4j graph-native scoring across all your evidence",
            },
            {
              icon: "🔒",
              title: "No LLM Scoring",
              desc: "GNN computes your scores. LLM only narrates what the graph computed.",
            },
          ].map((item) => (
            <div key={item.title} className="glass-card p-5 text-left">
              <div className="text-2xl mb-3">{item.icon}</div>
              <div className="text-sm font-semibold text-slate-200 mb-1">{item.title}</div>
              <div className="text-xs text-slate-500">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Background decoration */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)",
        }}
      />
    </main>
  );
}
