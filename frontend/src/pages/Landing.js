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
  FlaskConical,
  Gavel,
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

const API = process.env.REACT_APP_BACKEND_URL
  ? `${process.env.REACT_APP_BACKEND_URL}/api`
  : "/api";

const NAV = [
  { href: "#problem", label: "Проблема" },
  { href: "#how", label: "Як це працює" },
  { href: "#features", label: "Функції" },
  { href: "#for", label: "Для кого" },
  { href: "#landscape", label: "Конкуренти" },
  { href: "#model", label: "Модель" },
  { href: "#roadmap", label: "Роадмап" },
  { href: "#faq", label: "FAQ" },
];

const SEGMENTS = [
  { value: "player", label: "Я гравець і хочу кинути" },
  { value: "relative", label: "Я родич / близька людина" },
  { value: "clinician", label: "Клініка / терапевт" },
  { value: "operator", label: "Оператор / регулятор" },
  { value: "investor", label: "Інвестор / грантова комісія" },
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
            <Button data-testid="cta-preorder">Передзамовити</Button>
          </a>
          <button
            className="lg:hidden p-2"
            onClick={() => setOpen(!open)}
            aria-label="Меню"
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
            Передзамовити
          </a>
        </nav>
      )}
    </header>
  );
}

function BraceletMock() {
  return (
    <div className="relative mx-auto w-64 sm:w-72" aria-hidden="true">
      <div className="mx-auto w-40 sm:w-44">
        <div className="h-16 rounded-t-[2rem] bg-gradient-to-b from-[#0c3a2c] to-[#0B1F1A]" />
        <div className="relative rounded-[2.5rem] bg-[#0B1F1A] p-5 shadow-2xl border border-white/10">
          <div className="rounded-2xl bg-[#10291f] px-4 py-6 text-center">
            <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-300/70">Пульс · HRV</p>
            <svg viewBox="0 0 120 36" className="w-full h-9 my-2">
              <polyline
                className="pulse-line"
                fill="none"
                stroke="#34d399"
                strokeWidth="2.5"
                strokeLinecap="round"
                points="0,22 18,22 26,22 32,8 40,32 48,14 54,22 72,22 80,22 86,10 94,30 102,16 108,22 120,22"
              />
            </svg>
            <p className="text-2xl font-bold text-white">
              72 <span className="text-xs font-normal text-emerald-300/70">уд/хв</span>
            </p>
            <p className="mt-1 text-[11px] text-emerald-200/80">Ризик пориву: низький</p>
          </div>
          <div className="absolute -right-1 top-1/2 h-8 w-1.5 -translate-y-1/2 rounded bg-emerald-400/60" />
        </div>
        <div className="h-16 rounded-b-[2rem] bg-gradient-to-b from-[#0B1F1A] to-[#0c3a2c]" />
      </div>
      <div className="absolute -left-6 top-6 rounded-lg bg-white shadow-lg border border-border px-3 py-2 text-xs font-semibold flex items-center gap-1.5">
        <MapPin className="w-3.5 h-3.5 text-primary" /> Геофенсинг
      </div>
      <div className="absolute -right-4 bottom-10 rounded-lg bg-white shadow-lg border border-border px-3 py-2 text-xs font-semibold flex items-center gap-1.5">
        <Activity className="w-3.5 h-3.5 text-primary" /> EDA-сенсор
      </div>
    </div>
  );
}

function Hero({ count }) {
  return (
    <section id="top" className="bg-gradient-to-b from-[#ECF7F2] to-white">
      <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary text-secondary-foreground px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
            Wellness-пристрій · MVP-етап
          </span>
          <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05]">
            Браслет, який зупиняє порив грати
          </h1>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-xl">
            StopBet Band розпізнає фізіологічні ознаки азартного потягу та втручається за секунди
            до ставки: вібрацією, дихальною вправою і сигналом людині, якій ви довіряєте.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a href="#waitlist">
              <Button size="lg" data-testid="hero-cta-preorder">
                Залишити передзамовлення — $199
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </a>
            <a href="#for">
              <Button size="lg" variant="outline" data-testid="hero-cta-b2b">
                Для клінік і партнерів
              </Button>
            </a>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-primary" />
              <strong className="text-foreground" data-testid="waitlist-counter">{count}</strong>&nbsp;у списку очікування
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-primary" /> Дані не продаються
            </span>
          </div>
        </div>
        <BraceletMock />
      </div>
    </section>
  );
}

const STATS = [
  {
    value: "1–3%",
    label: "дорослих — проблемні гравці, ще 5–8% у групі ризику",
    source: "ВООЗ, ICD-11",
  },
  {
    value: "31%",
    label: "звернень на гарячі лінії — через онлайн-гемблінг (рік тому — 23%)",
    source: "NCPG, 2025",
  },
  {
    value: "73%",
    label: "звернень за допомогою мотивовані фінансовою руїною",
    source: "NCPG, 2025",
  },
  {
    value: "$4.2 млрд",
    label: "прогноз ринку responsible-gaming рішень до 2032 (CAGR 12.7%)",
    source: "360iResearch, 2026",
  },
];

function Problem() {
  return (
    <section id="problem" className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
      <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Проблема</p>
      <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight max-w-2xl">
        Казино переїхало в кишеню. Бар'єри — ні
      </h2>
      <p className="mt-4 text-muted-foreground max-w-3xl leading-relaxed">
        Існуючі інструменти — GamStop, Gamban, BetBlocker — це лише софт, який обходиться новим
        пристроєм чи акаунтом за п'ять хвилин. Момент пориву залишається нічим не прикритим:
        між думкою «ще одна ставка» і списанням грошей проходять секунди.
      </p>
      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {STATS.map((s) => (
          <div key={s.value} className="rounded-2xl border border-border bg-card p-6">
            <p className="text-3xl font-black text-primary">{s.value}</p>
            <p className="mt-2 text-sm text-muted-foreground leading-snug">{s.label}</p>
            <p className="mt-3 text-xs text-muted-foreground/70">Джерело: {s.source}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const STEPS = [
  {
    icon: Activity,
    title: "1. Виявлення",
    text: "Сенсори пульсу (HRV) і електродермальної активності (EDA) помічають патерн азартного збудження. GPS розпізнає наближення до казино чи букмекерського пункту.",
  },
  {
    icon: Vibrate,
    title: "2. Втручання",
    text: "Віброімпульс перериває автоматичну реакцію, на екрані — дихальна вправа і 15-хвилинний таймер охолодження. Опційно — м'який аверсивний стимул (лише opt-in).",
  },
  {
    icon: ShieldCheck,
    title: "3. Блокування",
    text: "Компаньйон-застосунок у момент спайку стресу тимчасово блокує гемблінг-застосунки та сайти на телефоні.",
  },
  {
    icon: Users,
    title: "4. Підтримка",
    text: "Довірена людина або терапевт отримує сигнал при рецидиві чи знятті браслета — модель «спонсора», як у програмах анонімних гравців.",
  },
];

function HowItWorks() {
  return (
    <section id="how" className="bg-[#ECF7F2]">
      <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
        <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Рішення</p>
        <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">Як це працює</h2>
        <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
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
    title: "Біометрична детекція",
    text: "ML-модель на сигналах HRV + EDA вчиться розпізнавати саме ваш патерн потягу.",
  },
  {
    icon: MapPin,
    title: "Геофенсинг",
    text: "База казино, букмекерських пунктів та ігрових зон. Превентивний сигнал до входу.",
  },
  {
    icon: Vibrate,
    title: "Інтервенція в реальному часі",
    text: "Вібрація, дихальні вправи, таймер охолодження, опційний аверсивний стимул.",
  },
  {
    icon: ShieldCheck,
    title: "Блокування контенту",
    text: "Синхронізація з телефоном: гемблінг-застосунки і сайти недоступні в момент ризику.",
  },
  {
    icon: Users,
    title: "Коло підтримки",
    text: "Дружина, друг чи терапевт — у контурі. Датчик зняття браслета захищає від «тихого» рецидиву.",
  },
  {
    icon: LineChart,
    title: "Звіти для терапевта",
    text: "Дашборд прогресу, тригери, динаміка — дані, яких сьогодні не має жодна клініка.",
  },
];

function Features() {
  return (
    <section id="features" className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
      <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Продукт</p>
      <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">Функції браслета</h2>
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

const AUDIENCES = [
  {
    icon: HandHeart,
    title: "Гравцям",
    text: "Фізичний «якір тверезості» на зап'ясті: бар'єр у момент пориву, коли сила волі вже програє хімії мозку.",
  },
  {
    icon: Heart,
    title: "Родинам",
    text: "Спосіб допомогти близькій людині без тотального контролю: сигнал приходить тільки в момент реального ризику.",
  },
  {
    icon: Stethoscope,
    title: "Клінікам і терапевтам",
    text: "Об'єктивні дані між сесіями: коли виникає потяг, що його тригерить, чи працює терапія.",
  },
  {
    icon: Landmark,
    title: "Операторам і регуляторам",
    text: "White-label програма відповідальної гри: вимірний захист гравців замість декларацій у звітах.",
  },
];

function Audiences() {
  return (
    <section id="for" className="bg-[#0B1F1A] text-white">
      <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
        <p className="text-sm uppercase tracking-[0.2em] font-semibold text-emerald-300">Аудиторія</p>
        <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">Для кого цей продукт</h2>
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
    type: "Софт-блокери",
    price: "$0–7/міс",
    misses: [
      "Не бачать фізіологію потягу",
      "Обходяться новим пристроєм або офшорним сайтом",
      "Працюють лише онлайн — не в казино",
    ],
  },
  {
    icon: Landmark,
    name: "GamStop / BetStop",
    type: "Державні реєстри",
    price: "Безкоштовно",
    misses: [
      "Покривають лише ліцензійних операторів однієї країни",
      "Офшорні сайти й крипто-казино поза реєстром",
      "Самовиключення активне місяцями, порив — секунди",
    ],
  },
  {
    icon: Watch,
    name: "Pavlok",
    type: "Універсальний браслет звичок",
    price: "від $149",
    misses: [
      "Немає сенсорів — не виявляє потяг сам",
      "Без геофенсингу та кола підтримки",
      "Жодної специфіки для гемблінгу",
    ],
  },
  {
    icon: FlaskConical,
    name: "Наукові JITAI-дослідження",
    type: "Академія, не продукт",
    price: "—",
    misses: [
      "Apple Watch + опитування: дослідження потягу лише набирає дані",
      "Немає комерційного продукту та датчика зняття",
      "Шлях від статті до ринку — роки",
    ],
  },
];

const MOAT = [
  "Біометрична детекція потягу (HRV + EDA)",
  "Геофенсинг казино і букмекерських пунктів",
  "Датчик зняття + сигнал довіреній людині",
  "Клінічні звіти для терапевта",
  "Унікальний датасет фізіології азартного потягу",
];

function Landscape() {
  return (
    <section id="landscape" className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
      <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Ринковий ландшафт</p>
      <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight max-w-3xl">
        Прямих конкурентів немає. Непрямі — не закривають момент пориву
      </h2>
      <p className="mt-4 text-muted-foreground max-w-3xl leading-relaxed">
        Ми перевірили ринок перед запуском: браслета саме проти лудоманії сьогодні не продає ніхто.
        Найближчі альтернативи працюють або з доступом до сайту, або зі звичкою взагалі — але не з
        фізіологією азартного потягу.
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
            <h3 className="text-lg font-bold">StopBet Band — єдиний, хто працює з моментом пориву</h3>
            <p className="text-sm text-muted-foreground">$199 за пристрій + $9.99/міс підписка</p>
          </div>
        </div>
        <ul className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MOAT.map((m) => (
            <li key={m} className="flex gap-2 text-sm font-medium leading-snug">
              <Check className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
              {m}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-xs text-muted-foreground leading-relaxed">
          Окремий прецедент бізнес-моделі — SCRAM Systems (судові браслета від алкоголю, B2G):
          доказує, що «носимий пристрій + регулятор» масштабується. Джерела: Gamban/BetBlocker —
          офіційні сторінки та порівняння GamCare (2026); Pavlok — дані компанії; JITAI — JMIR
          Research Protocols, 02/2026 (дослідження потягу на Apple Watch, Швейцарія–Корея).
        </p>
      </div>
    </section>
  );
}

function Model() {
  return (
    <section id="model" className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
      <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Бізнес-модель</p>
      <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">Як стартап заробляє</h2>
      <div className="mt-10 grid md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Пристрій</p>
          <p className="mt-2 text-4xl font-black">$199</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Разова покупка браслета. Цільова маржа заліза — 55–60%.
          </p>
        </div>
        <div className="rounded-2xl border-2 border-primary bg-card p-6 relative">
          <span className="absolute -top-3 left-6 rounded-full bg-primary text-primary-foreground px-3 py-0.5 text-xs font-bold">
            Основний потік
          </span>
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Підписка</p>
          <p className="mt-2 text-4xl font-black">
            $9.99<span className="text-base font-normal text-muted-foreground">/міс</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            ML-детекція, коло підтримки, звіти, оновлення бази геозон.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">B2B / B2G</p>
          <p className="mt-2 text-4xl font-black">$50k+</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Ліцензії для клінік, white-label для операторів, програми регуляторів і страхових.
          </p>
        </div>
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        Цільовий LTV на користувача — $330–450 (пристрій + у середньому 14 місяців підписки).
      </p>
    </section>
  );
}

const PHASES = [
  {
    phase: "Етап 0 · зараз",
    title: "Валідація",
    text: "Інтерв'ю з гравцями, родинами й терапевтами. Список очікування. Грантові заявки: Ukrainian Startup Fund, Seeds of Bravery.",
  },
  {
    phase: "Етап 1 · 0–6 міс",
    title: "Софт-MVP",
    text: "Застосунок для Wear OS / Apple Watch на наявних сенсорах годинників: геофенсинг, втручання, коло підтримки. Без власного заліза.",
  },
  {
    phase: "Етап 2 · 6–12 міс",
    title: "Краудфандинг + пілот",
    text: "Кампанія на Indiegogo і клінічний пілот 50–100 користувачів із 2–3 клініками. Збір датасету фізіології потягу.",
  },
  {
    phase: "Етап 3 · 12–24 міс",
    title: "Власний браслет",
    text: "Залізо на nRF52: PPG + EDA + GPS, датчик зняття. Клінічне дослідження ефективності.",
  },
  {
    phase: "Етап 4 · 24+ міс",
    title: "B2G-масштабування",
    text: "Регулятори, страхові, white-label для операторів. Гранти EIC Accelerator до €2.5 млн.",
  },
];

function Roadmap() {
  return (
    <section id="roadmap" className="bg-[#ECF7F2]">
      <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
        <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">План</p>
        <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">Дорожня карта</h2>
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

function Grants({ count }) {
  return (
    <section id="grants" className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
      <div className="rounded-3xl bg-[#0B1F1A] text-white p-8 lg:p-12 grid lg:grid-cols-2 gap-10">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] font-semibold text-emerald-300">
            Для грантодавців
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Прозорість замість обіцянок</h2>
          <p className="mt-4 text-emerald-100/70 leading-relaxed">
            Ми готуємо заявки до Ukrainian Startup Fund, Seeds of Bravery та EIC. Кожен показник,
            який ми вказуємо в заявках, відкрито зібраний на цьому сайті.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <Building2 className="w-5 h-5 text-emerald-300" />
            <a href="mailto:hello@stopbet.band" className="underline underline-offset-4 hover:text-emerald-300">
              hello@stopbet.band
            </a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <p className="text-3xl font-black text-emerald-300" data-testid="grants-counter">{count}</p>
            <p className="mt-1 text-sm text-emerald-100/70">заявок у списку очікування</p>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <p className="text-3xl font-black text-emerald-300">40%</p>
            <p className="mt-1 text-sm text-emerald-100/70">гранту — на залізо та ML, 25% — на клінічний пілот</p>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <p className="text-3xl font-black text-emerald-300">$25–50k</p>
            <p className="mt-1 text-sm text-emerald-100/70">цільовий перший грант (USF)</p>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <p className="text-3xl font-black text-emerald-300">0</p>
            <p className="mt-1 text-sm text-emerald-100/70">даних користувачів продається третім сторонам</p>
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
        throw new Error(data.detail || "Помилка відправки");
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
          {status.already ? "Ви вже у списку" : "Дякуємо, ви у списку очікування"}
        </h3>
        <p className="mt-2 text-muted-foreground">
          Разом із вами нас уже <strong>{status.count}</strong>. Ми напишемо, щойно відкриється
          перша партія пристроїв і пілотна програма.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-6 lg:p-8 space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="wl-name" className="text-sm font-semibold">Ім'я</label>
          <Input
            id="wl-name"
            data-testid="waitlist-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
            placeholder="Ваше ім'я"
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
            placeholder="you@example.com"
            className="mt-1.5"
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-semibold">Хто ви</label>
        <Select value={segment} onValueChange={setSegment} required>
          <SelectTrigger className="mt-1.5" data-testid="waitlist-segment">
            <SelectValue placeholder="Оберіть варіант" />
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
          Коментар <span className="font-normal text-muted-foreground">(необов'язково)</span>
        </label>
        <Textarea
          id="wl-message"
          data-testid="waitlist-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Розкажіть про вашу ситуацію або очікування від продукту"
          className="mt-1.5"
        />
      </div>
      {status.state === "error" && (
        <p className="text-sm text-destructive" data-testid="waitlist-error">
          Не вдалося надіслати заявку: {status.error}. Спробуйте ще раз або напишіть на hello@stopbet.band.
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={status.state === "loading" || !segment}
        data-testid="waitlist-submit"
      >
        {status.state === "loading" ? "Надсилаємо…" : "Долучитися до списку очікування"}
      </Button>
      <p className="text-xs text-muted-foreground text-center">
        Надаючи email, ви погоджуєтесь отримати листи про запуск продукту. Жодного спаму й продажу даних.
      </p>
    </form>
  );
}

function Waitlist({ onJoined }) {
  return (
    <section id="waitlist" className="max-w-3xl mx-auto px-6 py-16 lg:py-24">
      <div className="text-center">
        <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">Список очікування</p>
        <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">
          Станьте одним із перших користувачів
        </h2>
        <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
          Передзамовлення без оплати: ви фіксуєте ціну $199 і місце в пілотній програмі, а ми —
          доказ попиту для грантових заявок і виробництва першої партії.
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
    q: "Це медичний виріб?",
    a: "Ні. StopBet Band позиціонується як wellness-пристрій і не замінює професійне лікування. Клінічна валідація та сертифікація йдуть окремим треком на етапах 2–3 разом із клініками-партнерами.",
  },
  {
    q: "Що заважає людині просто зняти браслет?",
    a: "Датчик зняття фіксує подію і за згодою користувача повідомляє довірену людину. Це модель «спонсора» з програм анонімних гравців: не контроль, а опора в момент слабкості.",
  },
  {
    q: "Як працює аверсивний стимул?",
    a: "Це строго опційна функція: м'який дискомфортний сигнал (рівня Pavlok), який користувач увімкнув сам і може вимкнути будь-коли. Базовий сценарій — вібрація, дихальна вправа й таймер охолодження.",
  },
  {
    q: "Що з приватністю даних?",
    a: "Фізіологічні дані шифруються, не продаються третім сторонам і належать користувачу. Звіти терапевту передаються лише за явною згодою. Архітектура — GDPR by design.",
  },
  {
    q: "Чим ви відрізняєтесь від GamStop чи Gamban?",
    a: "Вони блокують лише софт і обходяться новим пристроєм за лічені хвилини. Ми працюємо з фізіологією потягу (HRV, EDA), фізичним бар'єром на зап'ясті та колом підтримки — з моментом пориву, а не лише з доступом до сайту.",
  },
  {
    q: "Коли вийде продукт і скільки коштує?",
    a: "Першим вийде застосунок для Wear OS / Apple Watch (0–6 місяців), власний браслет — після краудфандингової кампанії. Ціна браслета — $199, підписка на додаток — $9.99/міс.",
  },
];

function Faq() {
  return (
    <section id="faq" className="max-w-3xl mx-auto px-6 py-16 lg:py-24">
      <p className="text-sm uppercase tracking-[0.2em] font-semibold text-primary">FAQ</p>
      <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight">Часті питання</h2>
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
              Wellness-пристрій проти ігрової залежності. Не замінює професійне лікування. Якщо ви
              чи близька людина потребуєте допомоги — зверніться на національну гарячу лінію з
              проблем гемблінгу.
            </p>
          </div>
          <div className="text-sm text-emerald-100/60 space-y-2">
            <p className="font-semibold text-white">Контакти</p>
            <p>
              <a href="mailto:hello@stopbet.band" className="hover:text-emerald-300">
                hello@stopbet.band
              </a>
            </p>
            <p>
              <a href="#grants" className="hover:text-emerald-300">
                Для грантодавців і партнерів
              </a>
            </p>
          </div>
          <div className="text-sm text-emerald-100/60 space-y-2 max-w-xs">
            <p className="font-semibold text-white">Джерела статистики</p>
            <p>National Council on Problem Gambling, Helpline Report 2025</p>
            <p>360iResearch — Responsible Gaming Solutions Market, 2026</p>
            <p>ВООЗ, ICD-11 (ігровий розлад)</p>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-white/10 text-xs text-emerald-100/40 flex flex-col sm:flex-row justify-between gap-2">
          <span>© 2026 StopBet Band. Всі права захищено.</span>
          <span>Зроблено в Україні</span>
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
      <Audiences />
      <Landscape />
      <Model />
      <Roadmap />
      <Grants count={displayCount} />
      <Waitlist onJoined={setCount} />
      <Faq />
      <Footer />
    </div>
  );
}
