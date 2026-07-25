import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, Trash2, User, ShieldCheck, Lightbulb } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { fetchAIReply, loadChatHistory, saveChatMessage, clearChatHistory } from '@/lib/ai';
import type { ChatMessage } from '@/lib/supabase';
import { Card, Spinner } from '@/components/ui';

const SUGGESTIONS = [
  'I feel unsafe walking home at night, what should I do?',
  'Give me self-defence tips for beginners',
  'What emergency helpline numbers should I save?',
  'How can I stay safe using rideshare apps?',
];

const WELCOME = "Hi! I'm SafeHer AI, your personal safety assistant. I can help with emergency guidance, travel safety, self-defence tips, and helpline information. What's on your mind?";

export function AssistantPage() {
  const { session } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!session?.user) return;
    loadChatHistory(session.user.id).then((h) => {
      if (h.length === 0) {
        setMessages([{ id: 'welcome', user_id: session.user.id, role: 'assistant', content: WELCOME, created_at: new Date().toISOString() }]);
      } else {
        setMessages(h);
      }
      setLoading(false);
    });
  }, [session?.user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const send = async (text: string) => {
    if (!text.trim() || sending || !session?.user) return;
    setInput('');
    setSending(true);
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, user_id: session.user.id, role: 'user', content: text, created_at: new Date().toISOString() };
    setMessages((m) => [...m, userMsg]);
    await saveChatMessage(session.user.id, 'user', text);

    try {
      const history = [...messages.filter((m) => m.id !== 'welcome'), userMsg].map((m) => ({ role: m.role, content: m.content }));
      const reply = await fetchAIReply(history);
      const aiMsg: ChatMessage = { id: `a-${Date.now()}`, user_id: session.user.id, role: 'assistant', content: reply, created_at: new Date().toISOString() };
      setMessages((m) => [...m, aiMsg]);
      await saveChatMessage(session.user.id, 'assistant', reply);
    } catch (err) {
      toast('Could not reach AI assistant. Try again.', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    if (!session?.user) return;
    await clearChatHistory(session.user.id);
    setMessages([{ id: 'welcome', user_id: session.user.id, role: 'assistant', content: WELCOME, created_at: new Date().toISOString() }]);
    toast('Chat cleared', 'info');
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">AI Safety Assistant</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">Gemini-powered guidance, available 24/7.</p>
        </div>
        <button onClick={handleClear} className="btn-ghost"><Trash2 className="h-4 w-4" /> Clear chat</button>
      </div>

      <Card className="flex flex-1 flex-col overflow-hidden p-0">
        {/* Messages */}
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-6">
          {loading ? (
            <div className="flex h-full items-center justify-center"><Spinner className="!border-violet-300 !border-t-violet-600 dark:!border-violet-700 dark:!border-t-violet-400 !h-8 !w-8" /></div>
          ) : (
            <AnimatePresence>
              {messages.map((m) => (
                <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${m.role === 'user' ? 'bg-gradient-to-br from-violet-600 to-fuchsia-500' : 'bg-gradient-to-br from-emerald-500 to-teal-500'} text-white`}>
                    {m.role === 'user' ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
                  </div>
                  <div className={`max-w-[75%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm ${m.role === 'user' ? 'bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white' : 'glass text-slate-800 dark:text-slate-100'}`}>
                    {m.content}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
          {sending && (
            <div className="flex gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white"><Bot className="h-5 w-5" /></div>
              <div className="glass flex items-center gap-2 rounded-2xl px-4 py-3">
                <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400" style={{ animationDelay: '0ms' }} />
                <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400" style={{ animationDelay: '150ms' }} />
                <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="border-t border-slate-200/70 p-4 dark:border-slate-800">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-500"><Lightbulb className="h-3.5 w-3.5" /> Try asking</div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700 transition-colors hover:bg-violet-100 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-slate-200/70 p-4 dark:border-slate-800">
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about safety, emergencies, travel tips..."
              className="input-field flex-1"
              disabled={sending}
            />
            <button type="submit" disabled={sending || !input.trim()} className="btn-primary !px-4 !py-3">
              {sending ? <Spinner /> : <Send className="h-4 w-4" />}
            </button>
          </form>
          <p className="mt-2 flex items-center gap-1 text-[10px] text-slate-400">
            <ShieldCheck className="h-3 w-3" /> In immediate danger? Call 112. AI is not a substitute for emergency services.
          </p>
        </div>
      </Card>
    </div>
  );
}
