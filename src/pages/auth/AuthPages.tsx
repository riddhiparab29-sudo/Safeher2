import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowLeft, Mail, Lock, User as UserIcon, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/context/ToastContext';
import { Spinner } from '@/components/ui';

export function AuthLayout({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left visual */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0">
          <div className="absolute left-10 top-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        </div>
        <Link to="/" className="relative flex items-center gap-2 text-white">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold">SafeHer</span>
        </Link>
        <div className="relative text-white">
          <h2 className="text-4xl font-bold leading-tight">Your Safety,<br />Our Priority.</h2>
          <p className="mt-4 max-w-sm text-white/80">Join thousands of women who navigate the world with confidence, powered by AI safety tools and a caring community.</p>
          <div className="mt-10 flex gap-6">
            <div>
              <p className="text-3xl font-bold">10k+</p>
              <p className="text-sm text-white/70">Active users</p>
            </div>
            <div>
              <p className="text-3xl font-bold">50k+</p>
              <p className="text-sm text-white/70">Reports mapped</p>
            </div>
            <div>
              <p className="text-3xl font-bold">24/7</p>
              <p className="text-sm text-white/70">AI support</p>
            </div>
          </div>
        </div>
        <p className="relative text-xs text-white/60">© 2026 SafeHer. Empowering women everywhere.</p>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center bg-slate-50 p-6 dark:bg-slate-950 md:p-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-violet-600">
            <ArrowLeft className="h-4 w-4" /> Back home
          </Link>
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500">
                <ShieldCheck className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900 dark:text-white">SafeHer</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}

export function Field({
  label,
  icon: Icon,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  label: string;
  icon: typeof Mail;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
      <div className="relative">
        <Icon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type={isPassword && show ? 'text' : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="input-field pl-12"
        />
        {isPassword && (
          <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
            {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        )}
      </div>
    </label>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    toast('Welcome back to SafeHer', 'success');
    const from = (location.state as { from?: string })?.from ?? '/app/dashboard';
    navigate(from);
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to access your safety dashboard.">
      <form onSubmit={handleLogin} className="space-y-5">
        <Field label="Email" icon={Mail} type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />
        <Field label="Password" icon={Lock} type="password" value={password} onChange={setPassword} placeholder="••••••••" autoComplete="current-password" />
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <input type="checkbox" className="rounded border-slate-300 text-violet-600" /> Remember me
          </label>
          <Link to="/forgot-password" className="text-sm font-medium text-violet-600 hover:underline">Forgot password?</Link>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? <Spinner /> : <>Sign in</>}
        </button>
        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          Don't have an account? <Link to="/signup" className="font-semibold text-violet-600 hover:underline">Sign up free</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

export function SignupPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast('Password must be at least 6 characters', 'error');
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) {
      setLoading(false);
      toast(error.message, 'error');
      return;
    }
    // create profile row
    // Create profile only after signup succeeds and a session exists
if (data.user && data.session) {
  const { error: profileError } = await supabase
    .from("profiles")
    .upsert({
      id: data.user.id,
      full_name: fullName,
    });

  if (profileError) {
    console.error(profileError);
  }
}
    setLoading(false);
    toast('Account created! Welcome to SafeHer', 'success');
    navigate('/app/dashboard');
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join SafeHer and take charge of your safety.">
      <form onSubmit={handleSignup} className="space-y-5">
        <Field label="Full name" icon={UserIcon} value={fullName} onChange={setFullName} placeholder="Ananya Rao" autoComplete="name" />
        <Field label="Email" icon={Mail} type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />
        <Field label="Password" icon={Lock} type="password" value={password} onChange={setPassword} placeholder="At least 6 characters" autoComplete="new-password" />
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? <Spinner /> : <>Create account</>}
        </button>
        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          Already have an account? <Link to="/login" className="font-semibold text-violet-600 hover:underline">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    setLoading(false);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    setSent(true);
    toast('Reset link sent to your email', 'success');
  };

  return (
    <AuthLayout title="Reset password" subtitle="We'll email you a secure link to reset your password.">
      {sent ? (
        <div className="glass-card p-6 text-center">
          <Mail className="mx-auto h-10 w-10 text-violet-500" />
          <p className="mt-4 font-semibold text-slate-900 dark:text-white">Check your inbox</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">We sent a reset link to {email}.</p>
          <Link to="/login" className="btn-primary mt-6 w-full">Back to sign in</Link>
        </div>
      ) : (
        <form onSubmit={handleReset} className="space-y-5">
          <Field label="Email" icon={Mail} type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Spinner /> : <>Send reset link</>}
          </button>
          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            Remembered it? <Link to="/login" className="font-semibold text-violet-600 hover:underline">Sign in</Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
