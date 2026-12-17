'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { useAuth } from '@/lib/auth-context';

type Conversation = { id: string; members: { id: string; full_name: string; email: string }[]; last_message: string | null };
type Message = { id: string; sender_id: string; body: string; full_name: string; created_at: string };

export default function MessagesPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState('');
  useEffect(() => { fetch('/api/conversations').then((response) => response.ok ? response.json() : null).then((result) => { if (result) { setConversations(result.conversations); setActive(searchParams.get('conversation') || result.conversations[0]?.id || null); } }).catch(() => {}); }, [searchParams]);
  useEffect(() => { if (active) fetch(`/api/conversations/${active}/messages`).then((response) => response.json()).then((result) => setMessages(result.messages || [])).catch(() => {}); }, [active]);
  async function send() { if (!active || !body.trim()) return; const response = await fetch(`/api/conversations/${active}/messages`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ body }) }); if (response.ok) { setBody(''); const result = await response.json(); setMessages((items) => [...items, result.message]); } }
  if (!user) return <><Navbar /><main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-16"><p>Please sign in to use messages.</p></main><Footer /></>;
  return <div className="flex min-h-screen flex-col"><Navbar /><main className="flex-1"><div className="mx-auto max-w-5xl px-4 py-10 sm:px-6"><h1 className="text-3xl font-bold">Messages</h1><div className="mt-6 grid min-h-[28rem] overflow-hidden rounded-xl border md:grid-cols-[16rem_1fr]"><aside className="border-b p-3 md:border-b-0 md:border-r"><p className="px-2 py-2 text-sm font-semibold">Conversations</p>{conversations.map((conversation) => <button key={conversation.id} onClick={() => setActive(conversation.id)} className={`w-full rounded-lg px-2 py-3 text-left text-sm ${active === conversation.id ? 'bg-muted' : 'hover:bg-muted/60'}`}>{conversation.members?.[0]?.full_name || 'Conversation'}<span className="mt-1 block truncate text-xs text-muted-foreground">{conversation.last_message || 'No messages yet'}</span></button>)}{conversations.length === 0 && <p className="px-2 text-sm text-muted-foreground">Start a conversation from a candidate or company profile.</p>}</aside><section className="flex flex-col"><div className="flex-1 space-y-3 overflow-y-auto p-4">{messages.map((message) => <div key={message.id} className={`flex ${message.sender_id === user.id ? 'justify-end' : 'justify-start'}`}><p className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${message.sender_id === user.id ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{message.body}</p></div>)}</div><form onSubmit={(event) => { event.preventDefault(); send(); }} className="flex gap-2 border-t p-3"><Input value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a message…" /><Button type="submit" size="icon"><Send className="h-4 w-4" /></Button></form></section></div></div></main><Footer /></div>;
}
