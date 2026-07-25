import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Siren,
  Bot,
  Map,
  MapPin,
  Phone,
  BarChart3,
  ArrowRight,
  Menu,
  X,
  Moon,
  Sun,
  ChevronDown,
  Quote,
  Star,
} from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '@/context/ThemeContext';

const features = [
  { icon: Siren, title: 'Smart SOS', desc: 'One-tap emergency alerts that share your live location with trusted contacts instantly.', color: 'from-rose-500 to-red-500' },
  { icon: Bot, title: 'AI Safety Assistant', desc: 'Gemini-powered chatbot offering safety advice, self-defence tips, and helpline info 24/7.', color: 'from-violet-500 to-fuchsia-500' },
  { icon: Map, title: 'Safe Route Planner', desc: 'Find the safest path with safety scores, reported unsafe spots, and estimated travel time.', color: 'from-blue-500 to-cyan-500' },
  { icon: MapPin, title: 'Community Safety Map', desc: 'Real-time incident reports from the community, filterable by category and date.', color: 'from-emerald-500 to-teal-500' },
  { icon: BarChart3, title: 'Safety Analytics', desc: 'Visual insights into incident trends, hotspots, and your area safety score.', color: 'from-amber-500 to-orange-500' },
  { icon: Phone, title: 'Emergency Contacts', desc: 'Manage trusted contacts and set a primary emergency contact for instant alerts.', color: 'from-pink-500 to-rose-500' },
];

const steps = [
  { num: '01', title: 'Create your account', desc: 'Sign up in seconds and build your personal safety profile.' },
  { num: '02', title: 'Set emergency contacts', desc: 'Add trusted people who will be notified when you trigger SOS.' },
  { num: '03', title: 'Stay informed & safe', desc: 'Use AI tips, safe routes, and community reports to navigate confidently.' },
];

const testimonials = [
  { name: 'Ananya R.', role: 'College Student', text: 'SafeHer gives me confidence to travel alone at night. The SOS button and safe route feature are lifesavers — literally.', rating: 5 },
  { name: 'Priya M.', role: 'Working Professional', text: 'The AI assistant gave me quick self-defence tips before a late shift. The community map helps me avoid unsafe areas.', rating: 5 },
  { name: 'Sneha K.', role: 'Mother of two', text: 'I set SafeHer up for my daughter going to college. The peace of mind it gives our family is priceless.', rating: 5 },
];

const faqs = [
  { q: 'Is SafeHer free to use?', a: 'Yes. SafeHer is a community-driven safety platform. Core features including SOS, AI assistant, and incident reporting are free.' },
  { q: 'How does the SOS feature work?', a: 'When you press the SOS button, SafeHer captures your live GPS location and sends an emergency alert to your saved contacts with a map link — all in seconds.' },
  { q: 'Can I report incidents anonymously?', a: 'Absolutely. The Report Incident form has an anonymous toggle. Your identity is never attached to anonymous reports.' },
  { q: 'Is my data private and secure?', a: 'Yes. We use Supabase with row-level security. Your contacts, chat history, and reports are only accessible to you (and admins for moderation).' },
  { q: 'Which areas does SafeHer cover?', a: 'SafeHer works anywhere with an internet connection. Incident data grows with community participation in your area.' },
];

export function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-pink-50 dark:from-slate-950 dark:via-slate-950 dark:to-violet-950/40">
      {/* Nav */}
      <header className="fixed top-0 z-50 w-full">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 shadow-lg shadow-violet-500/30">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">SafeHer</span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="nav-link">Features</a>
            <a href="#how" className="nav-link">How it works</a>
            <a href="#testimonials" className="nav-link">Testimonials</a>
            <a href="#faq" className="nav-link">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="rounded-xl p-2.5 text-slate-600 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-slate-800">
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>
            <Link to="/login" className="hidden btn-ghost sm:inline-flex">Sign in</Link>
            <Link to="/signup" className="btn-primary">Get Started <ArrowRight className="h-4 w-4" /></Link>
            <button onClick={() => setMenuOpen((o) => !o)} className="rounded-xl p-2.5 md:hidden">
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass mx-4 rounded-3xl p-4 md:hidden">
            <div className="flex flex-col gap-3">
              <a href="#features" onClick={() => setMenuOpen(false)} className="nav-link">Features</a>
              <a href="#how" onClick={() => setMenuOpen(false)} className="nav-link">How it works</a>
              <a href="#testimonials" onClick={() => setMenuOpen(false)} className="nav-link">Testimonials</a>
              <a href="#faq" onClick={() => setMenuOpen(false)} className="nav-link">FAQ</a>
              <Link to="/login" className="btn-ghost w-full">Sign in</Link>
            </div>
          </motion.div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-20 md:pt-44 md:pb-32">
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-1/4 top-20 h-72 w-72 rounded-full bg-violet-400/30 blur-3xl" />
          <div className="absolute right-1/4 top-40 h-72 w-72 rounded-full bg-pink-400/30 blur-3xl" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:grid-cols-2 md:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-4 py-1.5 text-xs font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
              <ShieldCheck className="h-3.5 w-3.5" /> AI-Powered Women's Safety
            </span>
            <h1 className="mt-6 text-5xl font-bold leading-[1.1] tracking-tight text-slate-900 dark:text-white md:text-7xl">
              Your Safety,<br />
              <span className="bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">Our Priority.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg text-slate-600 dark:text-slate-300">
              SafeHer combines AI guidance, instant SOS alerts, community safety maps, and smart route planning — so you always feel empowered, informed, and protected.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/signup" className="btn-primary">Start now — it's free <ArrowRight className="h-4 w-4" /></Link>
              <a href="#features" className="btn-ghost">Explore features</a>
            </div>
            <div className="mt-10 flex items-center gap-6">
              <div className="flex -space-x-3">
                {['A', 'P', 'S', 'R'].map((c, i) => (
                  <div key={i} className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-bold text-white dark:border-slate-900">{c}</div>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Trusted by 10,000+ women</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative"
          >
            <div className="glass-card relative mx-auto max-w-md p-8">
              <div className="absolute -top-6 -right-6 flex h-16 w-16 animate-float items-center justify-center rounded-3xl bg-gradient-to-br from-rose-500 to-red-500 shadow-xl shadow-rose-500/40">
                <Siren className="h-8 w-8 text-white" />
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-2xl bg-violet-50 p-4 dark:bg-violet-500/10">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500 text-white"><MapPin className="h-5 w-5" /></div>
                  <div>
                    <p className="text-sm font-semibold">Live location shared</p>
                    <p className="text-xs text-slate-500">3 contacts notified</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white"><ShieldCheck className="h-5 w-5" /></div>
                  <div>
                    <p className="text-sm font-semibold">Route safety score: 82/100</p>
                    <p className="text-xs text-slate-500">Well-lit, busy path</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-pink-50 p-4 dark:bg-pink-500/10">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500 text-white"><Bot className="h-5 w-5" /></div>
                  <div>
                    <p className="text-sm font-semibold">AI tip of the day</p>
                    <p className="text-xs text-slate-500">"Share live location before night travel."</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-14 text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-violet-600">Features</span>
            <h2 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 dark:text-white md:text-5xl">Everything you need to stay safe</h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600 dark:text-slate-400">A complete safety toolkit designed for women, by people who care.</p>
          </motion.div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="glass-card group p-6 transition-all hover:-translate-y-1.5 hover:shadow-xl"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.color} shadow-lg`}>
                  <f.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-white/50 py-20 dark:bg-slate-900/30 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-14 text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-violet-600">How it works</span>
            <h2 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 dark:text-white md:text-5xl">Three steps to safer days</h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <motion.div key={s.num} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="relative">
                <div className="glass-card p-8">
                  <span className="text-5xl font-bold text-violet-200 dark:text-violet-500/30">{s.num}</span>
                  <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">{s.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-14 text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-violet-600">Testimonials</span>
            <h2 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 dark:text-white md:text-5xl">Loved by women everywhere</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <motion.div key={t.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="glass-card p-8">
                <Quote className="h-8 w-8 text-violet-300" />
                <p className="mt-4 text-slate-700 dark:text-slate-300">{t.text}</p>
                <div className="mt-6 flex items-center gap-1 text-amber-400">
                  {[...Array(t.rating)].map((_, j) => <Star key={j} className="h-4 w-4 fill-current" />)}
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 font-bold text-white">{t.name[0]}</div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-white/50 py-20 dark:bg-slate-900/30 md:py-28">
        <div className="mx-auto max-w-3xl px-4 md:px-8">
          <div className="mb-14 text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-violet-600">FAQ</span>
            <h2 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 dark:text-white md:text-5xl">Frequently asked questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <div key={i} className="glass-card overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex w-full items-center justify-between p-5 text-left">
                  <span className="font-semibold text-slate-900 dark:text-white">{f.q}</span>
                  <ChevronDown className={`h-5 w-5 text-violet-500 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-400">
                    {f.a}
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-5xl px-4 md:px-8">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-violet-600 to-fuchsia-500 p-12 text-center text-white shadow-2xl shadow-violet-500/30">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
            <ShieldCheck className="mx-auto h-12 w-12" />
            <h2 className="mt-6 text-4xl font-bold md:text-5xl">Your safety starts today</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/80">Join thousands of women who feel safer every day with SafeHer.</p>
            <Link to="/signup" className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-sm font-bold text-violet-700 shadow-xl transition-all hover:-translate-y-0.5">
              Create free account <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/70 py-12 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-1">
              <Link to="/" className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500">
                  <ShieldCheck className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold text-slate-900 dark:text-white">SafeHer</span>
              </Link>
              <p className="mt-3 text-sm text-slate-500">Empowering women with AI-driven safety, one step at a time.</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Product</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                <li><a href="#features" className="hover:text-violet-600">Features</a></li>
                <li><Link to="/signup" className="hover:text-violet-600">Get started</Link></li>
                <li><a href="#how" className="hover:text-violet-600">How it works</a></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Emergency</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                <li>112 — All emergency</li>
                <li>1091 — Women's helpline</li>
                <li>1098 — Child helpline</li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Company</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                <li>About</li>
                <li>Privacy</li>
                <li>Contact</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 border-t border-slate-200/70 pt-6 text-center text-xs text-slate-400 dark:border-slate-800">
            © 2026 SafeHer. Built for a safer world.
          </div>
        </div>
      </footer>
    </div>
  );
}
