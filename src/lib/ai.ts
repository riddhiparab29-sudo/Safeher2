import { supabase } from '@/lib/supabase';
import type { ChatMessage } from '@/lib/supabase';

const FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-assistant`;

export async function fetchAIReply(messages: { role: 'user' | 'assistant'; content: string }[]): Promise<string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const session = (await supabase.auth.getSession()).data.session;
  if (session) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }
  headers['apikey'] = import.meta.env.VITE_SUPABASE_ANON_KEY;

  const res = await fetch(FUNCTION_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({ messages }),
  });
  if (!res.ok) {
    throw new Error(`AI request failed (${res.status})`);
  }
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.reply as string;
}

export async function loadChatHistory(userId: string): Promise<ChatMessage[]> {
  const { data } = await supabase
    .from('chat_history')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  return (data as ChatMessage[]) ?? [];
}

export async function saveChatMessage(userId: string, role: 'user' | 'assistant', content: string) {
  await supabase.from('chat_history').insert({ user_id: userId, role, content });
}

export async function clearChatHistory(userId: string) {
  await supabase.from('chat_history').delete().eq('user_id', userId);
}
