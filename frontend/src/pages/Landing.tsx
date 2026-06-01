import { Canvas } from "@react-three/fiber"
import { Link } from "react-router-dom"
import { ShieldCheck, Cpu, Radar, ArrowRight } from "lucide-react"
import { ShaderPlane, EnergyRing } from "../components/ui/background-paper-shaders"

export default function Landing() {
  return (
    <div className="min-h-screen bg-ink text-ivory overflow-hidden">
      <div className="relative min-h-screen">
        <div className="absolute inset-0">
          <Canvas camera={{ position: [0, 0, 2.5], fov: 45 }}>
            <ambientLight intensity={0.7} />
            <ShaderPlane position={[0, 0, 0]} color1="#ff6b2d" color2="#101010" />
            <EnergyRing radius={1.05} position={[0, 0, 0.2]} />
          </Canvas>
          <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/40 to-ink" />
        </div>

        <header className="relative z-10 flex items-center justify-between px-6 py-6 md:px-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-accent/20 border border-accent/40 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-accent" />
            </div>
            <div>
              <div className="text-sm uppercase tracking-[0.2em] text-accent">Supply Chain</div>
              <div className="text-xs text-ivory/60">ChainGuard SCM</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link className="text-sm text-ivory/70 hover:text-ivory" to="/login">
              Log in
            </Link>
            <Link
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-ink shadow-glow-primary"
              to="/signup"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </header>

        <main className="relative z-10 px-6 pb-16 pt-10 md:px-12">
          <div className="max-w-5xl">
            <div className="text-5xl md:text-7xl font-display leading-[0.95] text-ivory">
              Supply Chain
              <span className="block text-ivory/70">Trust, Provenance, and Speed.</span>
            </div>
            <p className="mt-6 max-w-2xl text-base md:text-lg text-ivory/70">
              Orchestrate every handoff, verify every block, and surface risk before it spreads.
              ChainGuard SCM fuses blockchain consensus with live logistics telemetry.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink shadow-glow-primary"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full border border-ivory/20 px-6 py-3 text-sm font-semibold text-ivory/80 hover:text-ivory"
              >
                View Dashboard
              </Link>
            </div>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Consensus Verified",
                body: "Every shipment, every order, every QC event is sealed with weighted consensus.",
                icon: Cpu,
              },
              {
                title: "Threat Radar",
                body: "Detect malicious activity with stacked ML scoring and Bayesian reputation.",
                icon: Radar,
              },
              {
                title: "Real-Time Provenance",
                body: "Trace product lineage from supplier to shelf in a single timeline.",
                icon: ShieldCheck,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-ivory/10 bg-ink/70 p-6 backdrop-blur"
              >
                <item.icon className="h-6 w-6 text-accent" />
                <div className="mt-4 text-lg font-semibold text-ivory">{item.title}</div>
                <p className="mt-2 text-sm text-ivory/70">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {[
              { label: "Consensus accuracy", value: "99.2%" },
              { label: "Avg. latency", value: "42 ms" },
              { label: "Threats isolated", value: "18 today" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-3xl bg-ink/60 p-6 border border-ivory/10">
                <div className="text-3xl font-semibold text-ivory">{stat.value}</div>
                <div className="mt-2 text-xs uppercase tracking-[0.2em] text-ivory/50">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  )
}
