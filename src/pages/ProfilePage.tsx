import { useState } from 'react';
import { User, Lock, Bell, Phone, Save, Shield } from 'lucide-react';
import { Card, Badge, Spinner } from '@/components/ui';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export function ProfilePage() {
  const { profile, session, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? '');
  const [notifyEmail, setNotifyEmail] = useState(profile?.notify_email ?? true);
  const [notifyPush, setNotifyPush] = useState(profile?.notify_push ?? true);
  const [notifySms, setNotifySms] = useState(profile?.notify_sms ?? false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  const saveProfile = async () => {
    if (!session?.user) return;
    setSavingProfile(true);
    const { error } = await supabase.from('profiles').update({ full_name: fullName, phone, avatar_url: avatarUrl }).eq('id', session.user.id);
    setSavingProfile(false);
    if (error) { toast(error.message, 'error'); return; }
    await refreshProfile();
    toast('Profile updated', 'success');
  };

  const saveNotifications = async () => {
    if (!session?.user) return;
    const { error } = await supabase.from('profiles').update({ notify_email: notifyEmail, notify_push: notifyPush, notify_sms: notifySms }).eq('id', session.user.id);
    if (error) { toast(error.message, 'error'); return; }
    toast('Notification preferences saved', 'success');
  };

  const changePassword = async () => {
    if (newPassword.length < 6) { toast('Password must be at least 6 characters', 'error'); return; }
    setChangingPass(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setChangingPass(false);
    if (error) { toast(error.message, 'error'); return; }
    setNewPassword('');
    toast('Password updated', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">User Profile</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Manage your account, security, and notification settings.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile card */}
        <Card className="text-center">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-3xl font-bold text-white">
            {(fullName?.[0] ?? 'U').toUpperCase()}
          </div>
          <p className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{fullName || 'User'}</p>
          <p className="text-sm text-slate-500">{session?.user?.email}</p>
          <Badge color="violet">{profile?.role === 'admin' ? 'Administrator' : 'Member'}</Badge>
          <p className="mt-4 text-xs text-slate-400">Joined {new Date(profile?.created_at ?? Date.now()).toLocaleDateString()}</p>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          {/* Personal info */}
          <Card>
            <div className="mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Personal information</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Full name</span>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Phone</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91..." className="input-field" />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Avatar URL</span>
                <input value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." className="input-field" />
              </label>
            </div>
            <button onClick={saveProfile} disabled={savingProfile} className="btn-primary mt-4"><Save className="h-4 w-4" /> {savingProfile ? <Spinner /> : 'Save changes'}</button>
          </Card>

          {/* Password */}
          <Card>
            <div className="mb-4 flex items-center gap-2">
              <Lock className="h-5 w-5 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Change password</h2>
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">New password</span>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 6 characters" className="input-field" />
            </label>
            <button onClick={changePassword} disabled={changingPass} className="btn-primary mt-4">{changingPass ? <Spinner /> : 'Update password'}</button>
          </Card>

          {/* Notifications */}
          <Card>
            <div className="mb-4 flex items-center gap-2">
              <Bell className="h-5 w-5 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Notification settings</h2>
            </div>
            <div className="space-y-3">
              {[['Email notifications', notifyEmail, setNotifyEmail], ['Push notifications', notifyPush, setNotifyPush], ['SMS alerts', notifySms, setNotifySms]].map(([label, val, set]) => (
                <label key={label as string} className="flex items-center justify-between rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/50">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label as string}</span>
                  <button onClick={() => (set as (v: boolean) => void)(!(val as boolean))} className={`relative h-6 w-11 rounded-full transition-colors ${val ? 'bg-violet-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${(val as boolean) ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </label>
              ))}
            </div>
            <button onClick={saveNotifications} className="btn-primary mt-4"><Save className="h-4 w-4" /> Save preferences</button>
          </Card>

          {/* Emergency contact shortcut */}
          <Card className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/15"><Phone className="h-5 w-5" /></div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Emergency contacts</p>
                <p className="text-xs text-slate-500">Manage who gets alerted during SOS</p>
              </div>
            </div>
            <a href="/app/contacts" className="btn-ghost">Manage</a>
          </Card>
        </div>
      </div>
    </div>
  );
}
