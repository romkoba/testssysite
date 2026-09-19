import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Activity,
  ArrowRight,
  Ban,
  Building2,
  Check,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  HandHeart,
  Heart,
  Landmark,
  LineChart,
  Lock,
  MapPin,
  Menu,
  ShieldCheck,
  Stethoscope,
  Users,
  Vibrate,
  Watch,
  X,
} from "lucide-react";
import { TEAM } from "@/data/team";

const API = process.env.REACT_APP_BACKEND_URL
  ? `${process.env.REACT_APP_BACKEND_URL}/api`
  : "/api";

const NAV = [
  { href: "#problem", label: "Problem" },
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#privacy", label: "Privacy" },
  { href: "#for", label: "Who it's for" },
  { href: "#landscape", label: "Competition" },
  { href: "#model", label: "Model" },
  { href: "#roadmap", label: "Roadmap" },
  ...(TEAM.length > 0 ? [{ href: "#team", label: "Team" }] : []),
  { href: "#faq", label: "FAQ" },
];

const SEGMENTS = [
  { value: "player", label: "I'm a player who wants to quit" },
  { value: "relative", label: "I'm a relative / loved one" },
  { value: "clinician", label: "Clinic / therapist" },
  { value: "operator", label: "Operator / regulator" },
  { value: "investor", label: "Investor / grant committee" },
];

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-border">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <a href="#top" className="flex items-center gap-2 font-bold text-lg" data-testid="logo">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-primary text-primary-foreground">
            <Watch className="w-5 h-5" />
          </span>
          StopBet&nbsp;Band
        </a>
        <nav className="hidden lg:flex items-center gap-6 text-sm text-muted-foreground">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className="hover:text-foreground transition-colors">
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a href="#waitlist" className="hidden sm:block">
            <Button data-testid="cta-preorder">Pre-order</Button>
          </a>
          <button
            className="lg:hidden p-2"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            aria-expanded={open}
            data-testid="menu-toggle"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="lg:hidden border-t border-border bg-white px-6 py-4 flex flex-col gap-3 text-sm">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
          <a href="#waitlist" onClick={() => setOpen(false)} className="font-semibold text-primary">
            Pre-order
          </a>
        </nav>
      )}
    </header>
  );
}

function Hero({ count }) {
  return (
    <section id="top" className="bg-gradient-to-b from-[#ECF7F2] to-white">
      <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary text-secondary-foreground px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
            Wellness wearable · MVP stage
          </span>
          <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05]">
            A wristband that interrupts gambling urges
          </h1>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-xl">
            StopBet Band detects the physiological signature of gambling craving and intervenes
            seconds before a bet: with a vibration, a breathing exercise, and an alert to someone
            you trust.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a href="#waitlist">
              <Button size="lg" data-testid="hero-cta-preorder">
                Reserve yours — $199
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </a>
            <a href="#for">
              <Button size="lg" variant="outline" data-testid="hero-cta-b2b">
                For clinics &amp; partners
              </Button>
            </a>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-primary" />
              <strong className="text-foreground" data-testid="waitlist-counter">{count}</strong>&nbsp;on the live waitlist
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-primary" /> Data is never sold
            </span>
          </div>
          <div className="mt-6 inline-flex items-center gap-3 rounded-xl border border-dashed border-primary/50 bg-secondary/40 px-4 py-2.5 text-sm">
            <span className="text-muted-foreground">Project package for handoff — code + full context (4.8 MB)</span>
            <a
              href="/stopbet-band-handoff.zip"
              download="stopbet-band-handoff.zip"
              className="font-bold text-primary underline underline-offset-4 hover:text-primary/80"
              data-testid="download-handoff"
            >
              Download ZIP
            </a>
          </div>
        </div>
        <div className="relative">
          <img
            src="/images/hero-band.svg"
            alt="StopBet Band product render: a dark wellness wristband with a live HRV pulse trace and a low urge-risk reading, surrounded by GPS and intervention motifs"
            className="w-full max-w-lg mx-auto"
            width="1200"
            height="900"
            loading="eager"
            data-testid="hero-visual"
          />
        </div>
      </div>
    </section>
  );
}

function Problem() {
  return (
    <section id="problem" className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
      <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">The problem</p>
      <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight max-w-2xl">
        Software tools guard the door. Nothing guards the moment of urge.
      </h2>
      <p className="mt-4 text-muted-foreground max-w-3xl leading-relaxed">
        Existing tools — GamStop, Gamban, BetBlocker — are software that a new device or offshore
        account bypasses in five minutes. The moment of craving stays unprotected: only seconds
        pass between the thought "one more bet" and the money leaving your account.
      </p>
      <figure className="mt-10">
        <img
          src="/images/problem-stats.svg"
          alt="Infographic: the craving spike curve with StopBet intervening at its peak; 1–3% of adults live with gambling disorder (WHO ICD-11), 31% of NCPG helpline calls now cite online gambling (NCPG 2025), and the responsible-gaming market grows from $1.82B to $4.2B by 2032 (360iResearch)"
          className="w-full rounded-3xl border border-border bg-white shadow-sm"
          width="1200"
          height="675"
          loading="lazy"
        />
        <figcaption className="mt-3 text-xs text-muted-foreground">
          Sources: WHO ICD-11 (gambling disorder, 6C50); National Council on Problem Gambling,
          Helpline Report 2025; 360iResearch, Responsible Gaming Solutions Market, 2026.
        </figcaption>
      </figure>
      <div className="mt-6 rounded-2xl border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <p className="text-3xl font-black text-primary shrink-0">73%</p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          of people seeking help report financial ruin as their motivation — most ask for support
          only after the damage is done. StopBet Band is built for the moment before it.
          <span className="block mt-1 text-xs text-muted-foreground/70">Source: NCPG, 2025</span>
        </p>
      </div>
    </section>
  );
}

const STEPS = [
  {
    icon: Activity,
    title: "1. Detect",
    text: "Heart-rate variability (HRV) and electrodermal activity (EDA) sensors spot the craving pattern. GPS notices when you approach a casino or betting shop.",
  },
  {
    icon: Vibrate,
    title: "2. Intervene",
    text: "A vibration pulse breaks the automatic response; the screen shows a breathing exercise and a 15-minute cooling-off timer. Optionally — a mild aversive stimulus (opt-in only).",
  },
  {
    icon: ShieldCheck,
    title: "3. Block",
    text: "The companion app temporarily locks gambling apps and websites on the phone during a stress spike.",
  },
  {
    icon: Users,
    title: "4. Support",
    text: "A trusted person or therapist gets an alert on relapse or band removal — the sponsor model from Gamblers Anonymous, made physical.",
  },
];

function HowItWorks() {
  return (
    <section id="how" className="bg-[#ECF7F2]">
      <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
        <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">The solution</p>
        <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">How it works</h2>
        <figure className="mt-10">
          <img
            src="/images/how-it-works.svg"
            alt="Pipeline diagram of the four steps: 1 Detect (HRV, EDA, GPS), 2 Intervene (vibration and breathing exercise), 3 Block (gambling apps locked), 4 Support (trusted circle alerted)"
            className="w-full rounded-3xl border border-border bg-white shadow-sm"
            width="1600"
            height="520"
            loading="lazy"
          />
        </figure>
        <div className="mt-6 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((s) => (
            <div key={s.title} className="rounded-2xl bg-white border border-border p-6">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-secondary text-primary">
                <s.icon className="w-5 h-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  {
    icon: Activity,
    title: "Biometric detection",
    text: "An ML model on HRV + EDA signals learns to recognize your personal craving pattern.",
  },
  {
    icon: MapPin,
    title: "Geofencing",
    text: "A database of casinos, betting shops, and gaming zones. A preventive signal before you walk in.",
  },
  {
    icon: Vibrate,
    title: "Real-time intervention",
    text: "Vibration, breathing exercises, a cooling-off timer, and an optional aversive stimulus.",
  },
  {
    icon: ShieldCheck,
    title: "Content blocking",
    text: "Phone sync: gambling apps and websites are unavailable in moments of risk.",
  },
  {
    icon: Users,
    title: "Support circle",
    text: "A spouse, friend, or therapist stays in the loop. A removal sensor protects against a 'quiet' relapse.",
  },
  {
    icon: LineChart,
    title: "Reports for therapists",
    text: "A progress dashboard, triggers, and trends — objective data no clinic has today.",
  },
];

function Features() {
  return (
    <section id="features" className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
      <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Product</p>
      <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">Band features</h2>
      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border border-border bg-card p-6 hover:shadow-lg transition-shadow"
          >
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-secondary text-primary">
              <f.icon className="w-5 h-5" />
            </span>
            <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const PRIVACY_POINTS = [
  {
    icon: Lock,
    title: "On-device detection",
    text: "Craving patterns are recognized on your band and phone. Raw sensor streams never leave your device.",
  },
  {
    icon: ShieldCheck,
    title: "Encrypted end to end",
    text: "HRV/EDA features and location checks are encrypted in transit and at rest.",
  },
  {
    icon: Ban,
    title: "Never sold",
    text: "No data sales, no brokers, no ad networks. Zero is the number.",
  },
  {
    icon: CheckCircle2,
    title: "GDPR by design",
    text: "Data minimization, explicit consent, one-tap export and deletion.",
  },
  {
    icon: Users,
    title: "Support circle — only with consent",
    text: "A trusted person or therapist sees an alert only if you enabled it, and you can revoke access anytime.",
  },
];

function Privacy() {
  return (
    <section id="privacy" className="bg-[#ECF7F2]">
      <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
        <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">
          Privacy by design
        </p>
        <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight max-w-2xl">
          Sensitive data stays yours
        </h2>
        <p className="mt-4 text-muted-foreground max-w-3xl leading-relaxed">
          The band reads physiological signals (HRV, EDA) and location context — exactly the
          categories of data that must never leak. The architecture is built so it can't.
        </p>
        <figure className="mt-10">
          <img
            src="/images/privacy-architecture.svg"
            alt="Data-flow diagram: encrypted sync from the band to the companion app, consent-gated alerts to the support circle, consent-gated reports to the therapist, and no data sale to brokers or ad networks"
            className="w-full rounded-3xl border border-border bg-white shadow-sm"
            width="1200"
            height="675"
            loading="lazy"
          />
          <figcaption className="mt-3 text-xs text-muted-foreground">
            Encrypted end to end. Never sold. No data sale, GDPR by design.
          </figcaption>
        </figure>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRIVACY_POINTS.map((p) => (
            <div key={p.title} className="rounded-2xl bg-white border border-border p-6">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-secondary text-primary">
                <p.icon className="w-5 h-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const AUDIENCES = [
  {
    icon: HandHeart,
    title: "Players",
    text: "A physical 'sobriety anchor' on your wrist: a barrier in the moment of urge, when willpower is already losing to brain chemistry.",
  },
  {
    icon: Heart,
    title: "Families",
    text: "A way to help a loved one without total control: an alert arrives only at the moment of real risk.",
  },
  {
    icon: Stethoscope,
    title: "Clinics & therapists",
    text: "Objective data between sessions: when the craving hits, what triggers it, and how the support plan is working.",
  },
  {
    icon: Landmark,
    title: "Operators & regulators",
    text: "A white-label responsible-gambling program: measurable player protection instead of declarations in annual reports.",
  },
];

function Audiences() {
  return (
    <section id="for" className="bg-[#0B1F1A] text-white">
      <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
        <p className="text-sm uppercase tracking-[0.2em] font-semibold text-emerald-300">Audience</p>
        <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">Who this product is for</h2>
        <div className="mt-10 grid sm:grid-cols-2 gap-6">
          {AUDIENCES.map((a) => (
            <div key={a.title} className="rounded-2xl bg-white/5 border border-white/10 p-6">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-emerald-400/15 text-emerald-300">
                <a.icon className="w-5 h-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold">{a.title}</h3>
              <p className="mt-2 text-sm text-emerald-100/70 leading-relaxed">{a.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const COMPETITORS = [
  {
    icon: Ban,
    name: "Gamban / BetBlocker",
    type: "Software blockers",
    price: "$0–7/mo",
    misses: [
      "Blind to the physiology of craving",
      "Bypassed by a new device or an offshore site",
      "Online only — useless inside a casino",
    ],
  },
  {
    icon: Landmark,
    name: "GamStop / BetStop",
    type: "National registries",
    price: "Free",
    misses: [
      "Cover only licensed operators in one country",
      "Offshore sites and crypto casinos stay outside the registry",
      "Self-exclusion runs for months; an urge lasts seconds",
    ],
  },
  {
    icon: Watch,
    name: "Pavlok",
    type: "Generic habit band",
    price: "from $149",
    misses: [
      "No sensors — cannot detect an urge by itself",
      "No geofencing or support circle",
      "Zero gambling specificity",
    ],
  },
  {
    icon: FlaskConical,
    name: "Academic JITAI research",
    type: "Research, not a product",
    price: "—",
    misses: [
      "Apple Watch + surveys: craving studies are still collecting data",
      "No commercial product, no removal sensor",
      "Years from a paper to the market",
    ],
  },
];

const MOAT = [
  "Biometric craving detection (HRV + EDA)",
  "Geofencing of casinos and betting shops",
  "Removal sensor + alert to a trusted person",
  "Clinical reports for therapists",
  "A unique dataset of gambling-craving physiology",
];

function Landscape() {
  return (
    <section id="landscape" className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
      <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Market landscape</p>
      <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight max-w-3xl">
        No direct competitors. Indirect ones don't cover the moment of urge
      </h2>
      <p className="mt-4 text-muted-foreground max-w-3xl leading-relaxed">
        We validated the market before building: nobody sells a band designed for problem gambling
        today. The closest alternatives work either on site access or on habits in general — but
        not on the physiology of gambling craving.
      </p>
      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {COMPETITORS.map((c) => (
          <div key={c.name} className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-muted text-muted-foreground">
                <c.icon className="w-5 h-5" />
              </span>
              <span className="text-xs font-semibold text-muted-foreground">{c.price}</span>
            </div>
            <h3 className="mt-4 font-bold">{c.name}</h3>
            <p className="text-xs uppercase tracking-wider text-muted-foreground mt-0.5">{c.type}</p>
            <ul className="mt-4 space-y-2">
              {c.misses.map((m) => (
                <li key={m} className="flex gap-2 text-sm text-muted-foreground leading-snug">
                  <X className="w-4 h-4 mt-0.5 shrink-0 text-destructive/70" />
                  {m}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-2xl border-2 border-primary bg-secondary/60 p-6 lg:p-8">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-lg font-bold">StopBet Band — the only one working at the moment of urge</h3>
            <p className="text-sm text-muted-foreground">$199 per device + $9.99/mo subscription</p>
          </div>
        </div>
        <ul className="mt-5 grid sm:grid-cols-2 gap-3">
          {MOAT.map((m) => (
            <li key={m} className="flex gap-2 text-sm font-medium leading-snug">
              <Check className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
              {m}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-xs text-muted-foreground leading-relaxed">
          A separate business-model precedent — SCRAM Systems (court-ordered alcohol monitoring
          bracelets, B2G): proof that a wearable + regulator channel scales. Sources:
          Gamban/BetBlocker — official pages and GamCare comparisons (2026); Pavlok — company
          data; JITAI — JMIR Research Protocols, Feb 2026 (craving study on Apple Watch,
          Switzerland–Korea).
        </p>
      </div>
    </section>
  );
}

function Model() {
  return (
    <section id="model" className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
      <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Business model</p>
      <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">How the startup earns</h2>
      <div className="mt-10 grid md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Device</p>
          <p className="mt-2 text-4xl font-black">$199</p>
          <p className="mt-2 text-sm text-muted-foreground">
            One-time purchase of the band. Target hardware margin — 55–60%.
          </p>
        </div>
        <div className="rounded-2xl border-2 border-primary bg-card p-6 relative">
          <span className="absolute -top-3 left-6 rounded-full bg-primary text-primary-foreground px-3 py-0.5 text-xs font-bold">
            Core stream
          </span>
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Subscription</p>
          <p className="mt-2 text-4xl font-black">
            $9.99<span className="text-base font-normal text-muted-foreground">/mo</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            ML detection, support circle, reports, geozone database updates.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">B2B / B2G</p>
          <p className="mt-2 text-4xl font-black">$50k+</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Clinic licenses, white-label for operators, regulator and insurer programs.
          </p>
        </div>
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        Target LTV per user — $330–450 (device + 14 months of subscription on average).
      </p>
      <div className="mt-10">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Market — responsible-gaming solutions
        </h3>
        <div className="mt-4 grid sm:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-border bg-secondary/50 p-6">
            <p className="text-3xl font-black text-primary">
              $1.82B <span className="text-muted-foreground font-medium">→</span> $4.2B
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              2025 → 2032, CAGR 12.7% (360iResearch).
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-secondary/50 p-6">
            <p className="text-3xl font-black text-primary">
              $2.49B <span className="text-muted-foreground font-medium">→</span> $5.8B
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              2025 → 2035, alternative estimate (WiseGuyReports).
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
          Sources: 360iResearch, Responsible Gaming Solutions Market (2026); WiseGuyReports
          (alternative estimate). Two independent third-party estimates are shown rather than
          picking the larger number; no TAM/SAM/SOM breakdown is claimed beyond these published
          figures.
        </p>
      </div>
    </section>
  );
}

const PHASES = [
  {
    phase: "Stage 0 · now",
    title: "Validation",
    text: "Interviews with players, families, and therapists. Waitlist building. Grant applications: Ukrainian Startup Fund and EIC programs.",
  },
  {
    phase: "Stage 1 · 0–6 mo",
    title: "Software MVP",
    text: "A Wear OS / Apple Watch app on existing watch sensors: geofencing, intervention, support circle. No custom hardware yet.",
  },
  {
    phase: "Stage 2 · 6–12 mo",
    title: "Crowdfunding + pilot",
    text: "An Indiegogo campaign and a pilot of 50–100 users together with 2–3 clinics. Collecting a craving-physiology dataset.",
  },
  {
    phase: "Stage 3 · 12–24 mo",
    title: "Own band",
    text: "nRF52-based hardware: PPG + EDA + GPS, removal sensor. An independent effectiveness study with partner clinics.",
  },
  {
    phase: "Stage 4 · 24+ mo",
    title: "B2G scaling",
    text: "Regulators, insurers, white-label for operators. EIC Accelerator grants up to €2.5M.",
  },
];

function Roadmap() {
  return (
    <section id="roadmap" className="bg-[#ECF7F2]">
      <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
        <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Plan</p>
        <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">Roadmap</h2>
        <div className="mt-10 space-y-4">
          {PHASES.map((p) => (
            <div
              key={p.phase}
              className="rounded-2xl bg-white border border-border p-6 grid sm:grid-cols-[200px_1fr] gap-2 sm:gap-6"
            >
              <p className="text-sm font-bold text-primary">{p.phase}</p>
              <div>
                <h3 className="text-lg font-bold">{p.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{p.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Team() {
  if (TEAM.length === 0) return null;
  return (
    <section id="team" className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
      <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Team</p>
      <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">Who is building StopBet Band</h2>
      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {TEAM.map((member) => (
          <div key={member.name} className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-lg font-bold">{member.name}</h3>
            <p className="text-sm font-semibold text-primary">{member.role}</p>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{member.bio}</p>
            {member.linkedin && (
              <a
                href={member.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
              >
                LinkedIn
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

const EVIDENCE_LINKS = [
  {
    label: "WHO — ICD-11, gambling disorder (6C50)",
    href: "https://icd.who.int",
  },
  {
    label: "NCPG — National Problem Gambling Helpline data",
    href: "https://www.ncpgambling.org",
  },
  {
    label: "360iResearch — Responsible Gaming Solutions Market",
    href: "https://www.360iresearch.com",
  },
  {
    label: "EIC — Ukrainian deep-tech call (TRL 4 → 6–7)",
    href: "https://eic.ec.europa.eu",
  },
];

function Grants({ count }) {
  return (
    <section id="grants" className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
      <div className="rounded-3xl bg-[#0B1F1A] text-white p-8 lg:p-12 grid lg:grid-cols-2 gap-10">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] font-semibold text-emerald-300">
            For grant committees
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Transparency instead of promises</h2>
          <p className="mt-4 text-emerald-100/70 leading-relaxed">
            We are preparing applications to the Ukrainian Startup Fund and to EIC programs,
            including the Ukrainian deep-tech call. Every number in an application is openly
            sourced and re-checkable on this page.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm text-emerald-100/80">
            <li className="flex gap-2.5">
              <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-300" />
              <span>
                <strong className="text-white">Current stage: TRL 3–4</strong> (algorithm +
                software MVP validation); the EIC Ukrainian deep-tech call funds TRL 4 → 6–7.
              </span>
            </li>
            <li className="flex gap-2.5">
              <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-300" />
              <span>UA legal entity incorporation planned before USF submission.</span>
            </li>
            <li className="flex gap-2.5">
              <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-300" />
              <span>Civilian use only — a consumer wellness product with no military application.</span>
            </li>
          </ul>
          <div className="mt-8">
            <p className="text-sm font-semibold text-white">Evidence &amp; sources</p>
            <ul className="mt-3 space-y-2 text-sm">
              {EVIDENCE_LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-emerald-100/80 underline underline-offset-4 hover:text-emerald-300"
                  >
                    {l.label}
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8 flex items-center gap-3">
            <Building2 className="w-5 h-5 text-emerald-300" />
            <a href="mailto:hello@stopbet.band" className="underline underline-offset-4 hover:text-emerald-300">
              hello@stopbet.band
            </a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <p className="text-3xl font-black text-emerald-300" data-testid="grants-counter">{count}</p>
            <p className="mt-1 text-sm text-emerald-100/70">live waitlist signups</p>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <p className="text-3xl font-black text-emerald-300">40%</p>
            <p className="mt-1 text-sm text-emerald-100/70">of grant to hardware &amp; ML, 25% to the pilot program</p>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <p className="text-3xl font-black text-emerald-300">$25–50k</p>
            <p className="mt-1 text-sm text-emerald-100/70">target first grant (USF)</p>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <p className="text-3xl font-black text-emerald-300">0</p>
            <p className="mt-1 text-sm text-emerald-100/70">user data sold to third parties</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function WaitlistForm({ onJoined }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [segment, setSegment] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState({ state: "idle" });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: "loading" });
    try {
      const resp = await fetch(`${API}/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, segment, message: message || undefined }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(data.detail || "Submission error");
      }
      setStatus({
        state: "success",
        count: data.count,
        already: data.already_registered,
      });
      onJoined(data.count);
    } catch (err) {
      setStatus({ state: "error", error: err.message });
    }
  };

  if (status.state === "success") {
    return (
      <div
        className="rounded-2xl border border-primary/30 bg-secondary p-8 text-center"
        data-testid="waitlist-success"
      >
        <CheckCircle2 className="w-10 h-10 text-primary mx-auto" />
        <h3 className="mt-4 text-xl font-bold">
          {status.already ? "You're already on the list" : "Thank you — you're on the waitlist"}
        </h3>
        <p className="mt-2 text-muted-foreground">
          Together with you we are now <strong>{status.count}</strong>. We'll write as soon as the
          first device batch and the pilot program open.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-6 lg:p-8 space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="wl-name" className="text-sm font-semibold">Name</label>
          <Input
            id="wl-name"
            data-testid="waitlist-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
            placeholder="Your name"
            className="mt-1.5"
          />
        </div>
        <div>
          <label htmlFor="wl-email" className="text-sm font-semibold">Email</label>
          <Input
            id="wl-email"
            data-testid="waitlist-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="name@email.com"
            className="mt-1.5"
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-semibold">Who you are</label>
        <Select value={segment} onValueChange={setSegment} required>
          <SelectTrigger className="mt-1.5" data-testid="waitlist-segment">
            <SelectValue placeholder="Choose an option" />
          </SelectTrigger>
          <SelectContent>
            {SEGMENTS.map((s) => (
              <SelectItem key={s.value} value={s.value} data-testid={`segment-${s.value}`}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <label htmlFor="wl-message" className="text-sm font-semibold">
          Comment <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <Textarea
          id="wl-message"
          data-testid="waitlist-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Tell us about your situation or what you expect from the product"
          className="mt-1.5"
        />
      </div>
      {status.state === "error" && (
        <p className="text-sm text-destructive" data-testid="waitlist-error">
          Couldn't submit your request: {status.error}. Please try again or email hello@stopbet.band.
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={status.state === "loading" || !segment}
        data-testid="waitlist-submit"
      >
        {status.state === "loading" ? "Submitting…" : "Join the waitlist"}
      </Button>
      <p className="text-xs text-muted-foreground text-center">
        By leaving your email you agree to receive launch updates. No spam, no data selling —{" "}
        <a href="#privacy-policy" className="underline underline-offset-2 hover:text-foreground">
          Privacy Policy
        </a>
      </p>
    </form>
  );
}

function Waitlist({ onJoined }) {
  return (
    <section id="waitlist" className="max-w-3xl mx-auto px-6 py-16 lg:py-24">
      <div className="text-center">
        <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Waitlist</p>
        <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">
          Become one of the first users
        </h2>
        <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
          A no-payment pre-order: you lock in the $199 price and a seat in the pilot program — and
          we get proof of demand for grant applications and the first production batch.
        </p>
      </div>
      <div className="mt-10">
        <WaitlistForm onJoined={onJoined} />
      </div>
    </section>
  );
}

const FAQ_ITEMS = [
  {
    q: "Is this a medical device?",
    a: "No. StopBet Band is a wellness product, not a medical device. It does not diagnose, treat, or prevent any disease — including gambling disorder — and it does not replace professional care. A separate validation and certification track with partner clinics is planned at stages 2–3.",
  },
  {
    q: "What stops a person from just taking the band off?",
    a: "A removal sensor logs the event and — with the user's consent — notifies their trusted person. This is the sponsor model from Gamblers Anonymous: not control, but support in a moment of weakness.",
  },
  {
    q: "How does the aversive stimulus work?",
    a: "It's strictly opt-in: a mild discomfort signal (Pavlok-level) that the user enabled themselves and can switch off anytime. The default flow is vibration, a breathing exercise, and a cooling-off timer.",
  },
  {
    q: "What about data privacy?",
    a: "Physiological data is encrypted, never sold to third parties, and belongs to the user. Reports reach a therapist only with explicit consent. GDPR by design — see the Privacy by design section above.",
  },
  {
    q: "How are you different from GamStop or Gamban?",
    a: "They block software and are bypassed by a new device in minutes. We work with the physiology of craving (HRV, EDA), a physical barrier on the wrist, and a support circle — with the moment of urge itself, not just site access.",
  },
  {
    q: "When does the product ship and how much does it cost?",
    a: "A Wear OS / Apple Watch app ships first (0–6 months); the own band follows after a crowdfunding campaign. The band costs $199, the app subscription is $9.99/mo.",
  },
];

function Faq() {
  return (
    <section id="faq" className="max-w-3xl mx-auto px-6 py-16 lg:py-24">
      <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">FAQ</p>
      <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">Frequently asked questions</h2>
      <Accordion type="single" collapsible className="mt-8">
        {FAQ_ITEMS.map((item, i) => (
          <AccordionItem key={i} value={`item-${i}`}>
            <AccordionTrigger className="text-left font-semibold" data-testid={`faq-q-${i}`}>
              {item.q}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground leading-relaxed">
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

const LEGAL_UPDATED = "September 19, 2026";

function Legal() {
  return (
    <section id="legal" className="bg-[#ECF7F2]">
      <div className="max-w-3xl mx-auto px-6 py-16 lg:py-24" data-testid="legal">
        <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Legal</p>
        <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">
          Privacy Policy &amp; Terms of Use
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: {LEGAL_UPDATED}.</p>

        <h3 id="privacy-policy" className="mt-12 text-xl font-bold" data-testid="privacy-policy">
          Privacy Policy
        </h3>
        <div className="mt-4 space-y-3 text-muted-foreground leading-relaxed">
          <p>
            <strong className="text-foreground">What we collect.</strong> When you join the
            waitlist, we store the details you submit: name, email address, the segment you
            select (player, relative, clinician, operator, or investor), your optional message,
            and the submission timestamp. Like most websites, our server keeps standard technical
            logs. This site runs no third-party analytics, no advertising trackers, and no
            session-recording scripts.
          </p>
          <p>
            <strong className="text-foreground">Why we collect it.</strong> To send you launch
            updates you asked for, to answer your inquiries, and to measure aggregate demand —
            only the total number of signups is displayed publicly on this page, never individual
            entries. We use the segment information solely to plan the pilot program and product
            priorities.
          </p>
          <p>
            <strong className="text-foreground">What we never do.</strong> We do not sell, rent,
            or share your personal data with advertisers or data brokers. The future product
            follows the same principle by design: physiological data (heart-rate variability and
            stress markers) is processed to detect craving patterns, stays encrypted on your
            device and our servers, belongs to you, and is never sold. Reports reach a therapist
            or trusted person only with your explicit consent, and can be switched off at any
            time.
          </p>
          <p>
            <strong className="text-foreground">Storage and retention.</strong> Waitlist data is
            stored in an access-controlled database available only to the core team. We keep
            entries only while they serve the purposes above and delete them upon request.
          </p>
          <p>
            <strong className="text-foreground">Your rights.</strong> You may request access to,
            correction of, or deletion of your data at any time by writing to{" "}
            <a href="mailto:hello@stopbet.band" className="text-primary underline underline-offset-4">
              hello@stopbet.band
            </a>
            . We action such requests within 30 days. Joining the waitlist is voluntary and
            reversible: ask us, and your entry is removed.
          </p>
        </div>

        <h3 id="terms" className="mt-12 text-xl font-bold" data-testid="terms">
          Terms of Use
        </h3>
        <div className="mt-4 space-y-3 text-muted-foreground leading-relaxed">
          <p>
            <strong className="text-foreground">Wellness, not medical.</strong> StopBet Band is a
            wellness product. It is not a medical device, does not diagnose, treat, cure, or
            prevent any disease — including gambling disorder — and is not a substitute for
            professional medical or psychological care. If you need help, please contact your
            national problem-gambling helpline or a licensed specialist.
          </p>
          <p>
            <strong className="text-foreground">No outcome guarantee.</strong> The product is
            designed to support self-control in moments of craving. We make no guarantee that it
            will prevent gambling, losses, or debt in any individual case. The optional aversive
            stimulus is strictly opt-in and off by default.
          </p>
          <p>
            <strong className="text-foreground">Waitlist and pre-orders.</strong> Joining the
            waitlist is free and creates no payment obligation. It reserves the $199 launch price
            and a seat in the pilot program for waitlist members. Final purchase terms will be
            presented at launch, before any payment is taken.
          </p>
          <p>
            <strong className="text-foreground">Site use and content.</strong> Don't misuse this
            site (attempt to breach it, submit others' data without consent, or submit false
            information). Text, visuals, and branding on this page belong to StopBet Band and may
            not be copied for commercial use without permission. Statistics are quoted from the
            third-party sources listed in the footer, which are responsible for their own
            content.
          </p>
          <p>
            <strong className="text-foreground">Governing terms.</strong> A corporate entity is
            being incorporated in Ukraine; once registered, these terms will be governed by the
            laws of Ukraine. We may update this page as the product and company evolve — the
            "last updated" date above always reflects the current version.
          </p>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#0B1F1A] text-white">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div>
            <div className="flex items-center gap-2 font-bold text-lg">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-400/15 text-emerald-300">
                <Watch className="w-5 h-5" />
              </span>
              StopBet Band
            </div>
            <p className="mt-3 text-sm text-emerald-100/60 max-w-sm leading-relaxed">
              A wellness wearable against problem gambling. StopBet Band is not a medical device:
              it does not diagnose, treat, or prevent any disease and does not replace
              professional care. If you or a loved one needs help, please reach out to your
              national problem-gambling helpline.
            </p>
          </div>
          <div className="text-sm text-emerald-100/60 space-y-2">
            <p className="font-semibold text-white">Contact</p>
            <p>
              <a href="mailto:hello@stopbet.band" className="hover:text-emerald-300">
                hello@stopbet.band
              </a>
            </p>
            <p>
              <a href="#grants" className="hover:text-emerald-300">
                For grant committees &amp; partners
              </a>
            </p>
            <p>
              <a href="#privacy" className="hover:text-emerald-300">
                Privacy by design
              </a>
            </p>
            <p>
              <a href="#privacy-policy" className="hover:text-emerald-300" data-testid="footer-privacy-policy">
                Privacy Policy
              </a>
            </p>
            <p>
              <a href="#terms" className="hover:text-emerald-300" data-testid="footer-terms">
                Terms of Use
              </a>
            </p>
          </div>
          <div className="text-sm text-emerald-100/60 space-y-2 max-w-xs">
            <p className="font-semibold text-white">Statistics sources</p>
            <p>National Council on Problem Gambling, Helpline Report 2025</p>
            <p>360iResearch — Responsible Gaming Solutions Market, 2026</p>
            <p>WHO, ICD-11 (gambling disorder)</p>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-white/10 text-xs text-emerald-100/40 flex flex-col sm:flex-row justify-between gap-2">
          <span>© 2026 StopBet Band. All rights reserved.</span>
          <span>Made in Ukraine</span>
        </div>
      </div>
    </footer>
  );
}

export default function Landing() {
  const [count, setCount] = useState(null);

  useEffect(() => {
    fetch(`${API}/waitlist/count`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setCount(d.count))
      .catch(() => setCount(null));
  }, []);

  const displayCount = count === null ? "—" : count;

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <Hero count={displayCount} />
      <Problem />
      <HowItWorks />
      <Features />
      <Privacy />
      <Audiences />
      <Landscape />
      <Model />
      <Roadmap />
      <Team />
      <Grants count={displayCount} />
      <Waitlist onJoined={setCount} />
      <Faq />
      <Legal />
      <Footer />
    </div>
  );
}
