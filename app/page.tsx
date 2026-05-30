import Link from "next/link";
import {
  BookOpen,
  Sparkles,
  FileText,
  Quote,
  BarChart3,
  CheckCircle,
  ArrowRight,
  Star,
  Zap,
  Shield,
  Users,
  Brain,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Smart Document Analysis",
    description:
      "Upload any PDF or DOCX and our system instantly extracts your research topic, key themes, and structure — ready to work with.",
    color: "from-blue-500 to-indigo-500",
  },
  {
    icon: Brain,
    title: "Intelligent Writing Companion",
    description:
      "Draft entire chapters, polish your prose, or get inline suggestions. The system always writes in context with your research topic.",
    color: "from-violet-500 to-purple-500",
  },
  {
    icon: Quote,
    title: "Citation Engine",
    description:
      "Search millions of academic papers and insert perfectly formatted citations in APA, MLA, IEEE, or Chicago with one click.",
    color: "from-pink-500 to-rose-500",
  },
  {
    icon: BarChart3,
    title: "Questionnaire Data Analysis",
    description:
      "Upload your survey CSV and get automatic statistical reports with charts — or build your own custom analysis manually.",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: Sparkles,
    title: "Research Gap Identifier",
    description:
      "Advanced analysis reads your document and surfaces unexplored research angles — helping you strengthen and differentiate your work.",
    color: "from-emerald-500 to-teal-500",
  },
  {
    icon: Zap,
    title: "Abstract & Summary Generator",
    description:
      "Generate compelling abstracts, executive summaries, and key takeaways from your research in seconds.",
    color: "from-cyan-500 to-blue-500",
  },
];

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for getting started",
    features: [
      "1 research project",
      "10 smart writing requests/month",
      "Basic citation search",
      "PDF export",
    ],
    cta: "Get Started Free",
    href: "/signup",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "per month",
    description: "For serious researchers",
    features: [
      "Unlimited projects",
      "Unlimited smart writing",
      "Full citation engine (APA, MLA, IEEE, Chicago)",
      "Questionnaire data analysis",
      "Research gap identifier",
      "Abstract generator",
      "Grammar & tone checker",
      "Priority support",
    ],
    cta: "Start Pro — 7 Days Free",
    href: "/signup?plan=pro",
    highlighted: true,
  },
  {
    name: "Team",
    price: "$49",
    period: "per month",
    description: "For research groups & labs",
    features: [
      "Everything in Pro",
      "Up to 10 team members",
      "Shared project workspace",
      "Collaborative editing",
      "Team citation library",
      "Admin dashboard",
      "Dedicated support",
    ],
    cta: "Start Team Trial",
    href: "/signup?plan=team",
    highlighted: false,
  },
];

const testimonials = [
  {
    name: "Dr. Amara Osei",
    role: "PhD Candidate, University of Ghana",
    quote:
      "Thesis cut my literature review time in half. The citation engine alone is worth every penny — it formats everything perfectly.",
    stars: 5,
  },
  {
    name: "Lena Müller",
    role: "MSc Student, TU Berlin",
    quote:
      "The data analysis module is incredible. I uploaded my questionnaire responses and had a full statistical report in minutes.",
    stars: 5,
  },
  {
    name: "James Kariuki",
    role: "Research Associate, Nairobi University",
    quote:
      "The intelligent writing companion understands my research context. It doesn't just write generic text — it's actually relevant to my topic.",
    stars: 5,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface-950 text-zinc-200 overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-white">Thesis</span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-zinc-400 hover:text-white transition-colors px-4 py-2"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="text-sm font-medium bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 bg-grid">
        {/* Glowing orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-80 h-80 bg-accent-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs text-brand-300 font-medium mb-8 border border-brand-500/20">
            <Sparkles className="w-3 h-3" />
            Intelligent research assistant for students & academics
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight mb-6">
            Research faster.{" "}
            <span className="text-gradient">Write better.</span>
            <br />
            Cite smarter.
          </h1>

          <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload your document or start from scratch. Thesis analyzes your research topic and
            becomes your intelligent co-author — drafting chapters, finding citations, and analyzing
            your data.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="group flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 glow-brand-sm hover:glow-brand"
            >
              Start for Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="#features"
              className="flex items-center gap-2 text-zinc-400 hover:text-white font-medium px-8 py-4 rounded-xl glass hover:bg-white/5 transition-all"
            >
              See how it works
            </Link>
          </div>

          <p className="text-xs text-zinc-600 mt-6">
            No credit card required • Free plan available • Cancel anytime
          </p>
        </div>

        {/* Hero screenshot mockup */}
        <div className="relative max-w-5xl mx-auto mt-20">
          <div className="glass-strong rounded-2xl border border-white/10 overflow-hidden glow-brand-sm p-1">
            <div className="bg-surface-900 rounded-xl overflow-hidden">
              {/* Fake browser bar */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                  <div className="w-3 h-3 rounded-full bg-green-500/70" />
                </div>
                <div className="flex-1 mx-4 bg-surface-800 rounded-md h-6 flex items-center px-3">
                  <span className="text-xs text-zinc-600">thesis.app/project/my-thesis</span>
                </div>
              </div>
              {/* Dashboard preview */}
              <div className="flex h-72 md:h-96">
                {/* Sidebar */}
                <div className="hidden md:flex flex-col w-56 border-r border-white/5 p-4 gap-1">
                  {["📁 My Projects", "✍️ Smart Editor", "🔍 Citations", "📊 Data Analysis", "⚙️ Settings"].map(
                    (item, i) => (
                      <div
                        key={i}
                        className={`text-xs px-3 py-2 rounded-lg ${
                          i === 1
                            ? "bg-brand-600/20 text-brand-300"
                            : "text-zinc-500 hover:text-zinc-300"
                        }`}
                      >
                        {item}
                      </div>
                    )
                  )}
                </div>
                {/* Editor area */}
                <div className="flex-1 p-6 space-y-3">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="text-xs text-zinc-500">Chapter 2: Literature Review</div>
                    <div className="ml-auto flex items-center gap-1.5 text-xs text-brand-400">
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
                      Smart Suggestions...
                    </div>
                  </div>
                  {[100, 90, 95, 80, 100, 70, 85].map((w, i) => (
                    <div
                      key={i}
                      className={`h-2.5 bg-zinc-800 rounded-full shimmer`}
                      style={{ width: `${w}%` }}
                    />
                  ))}
                  <div className="h-2.5 w-2/3 bg-brand-900/60 rounded-full shimmer" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Everything you need to{" "}
              <span className="text-gradient">ace your research</span>
            </h2>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              Built for the real challenges students face — from blank-page anxiety to citation
              nightmares and data overload.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="glass rounded-2xl p-6 hover:bg-white/5 transition-all duration-300 group cursor-default"
              >
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.color} p-2.5 mb-4 group-hover:scale-110 transition-transform`}
                >
                  <f.icon className="w-full h-full text-white" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6 bg-surface-900/40">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Loved by researchers worldwide
            </h2>
            <p className="text-zinc-400">Join thousands of students and academics saving time every day.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="glass rounded-2xl p-6">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-zinc-300 text-sm leading-relaxed mb-6">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div>
                  <div className="text-white font-medium text-sm">{t.name}</div>
                  <div className="text-zinc-500 text-xs">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-zinc-400">Start free, upgrade when you need more.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-6 relative ${
                  plan.highlighted
                    ? "bg-gradient-to-b from-brand-600/30 to-brand-900/20 border border-brand-500/40 glow-brand-sm"
                    : "glass"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <div className="mb-6">
                  <div className="text-zinc-400 text-sm font-medium mb-1">{plan.name}</div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-white">{plan.price}</span>
                    <span className="text-zinc-500 text-sm">/{plan.period}</span>
                  </div>
                  <div className="text-zinc-500 text-xs mt-1">{plan.description}</div>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-brand-400 mt-0.5 shrink-0" />
                      <span className="text-zinc-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.href}
                  className={`block text-center py-3 rounded-xl font-medium text-sm transition-all ${
                    plan.highlighted
                      ? "bg-brand-600 hover:bg-brand-500 text-white"
                      : "glass hover:bg-white/8 text-zinc-300 hover:text-white"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass-strong rounded-3xl p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-600/10 to-accent-600/10" />
            <div className="relative">
              <Shield className="w-10 h-10 text-brand-400 mx-auto mb-4" />
              <h2 className="text-4xl font-bold text-white mb-4">
                Start your research journey today
              </h2>
              <p className="text-zinc-400 mb-8">
                Join 10,000+ researchers who write faster, cite correctly, and deliver better work.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 glow-brand"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <p className="text-zinc-600 text-xs mt-4">No credit card required</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
              <BookOpen className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold text-white">Thesis</span>
          </div>
          <div className="flex gap-6 text-xs text-zinc-500">
            <a href="#" className="hover:text-zinc-300 transition-colors">Privacy</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">Terms</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">Support</a>
          </div>
          <p className="text-xs text-zinc-600">© 2025 Thesis. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
