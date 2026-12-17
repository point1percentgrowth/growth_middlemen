'use client';

import { FormEvent, useState } from 'react';
import { Bot, Loader2, MessageCircle, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Message = { role: 'user' | 'assistant'; content: string };

const welcome: Message = {
  role: 'assistant',
  content: 'Hi! I can help you find jobs, improve your profile, prepare applications, and use the platform.',
};

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [loading, setLoading] = useState(false);

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    const message = input.trim();
    if (!message || loading) return;

    const nextMessages = [...messages, { role: 'user' as const, content: message }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message, history: nextMessages.slice(-8) }),
      });
      const result = await response.json();
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: result.reply || 'I could not answer that right now. Please try again.' },
      ]);
    } catch {
      setMessages((current) => [...current, { role: 'assistant', content: 'I could not connect right now. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <section className="flex h-[min(30rem,calc(100vh-7rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border bg-background shadow-xl" aria-label="Career assistant">
          <header className="flex items-center justify-between border-b bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              <div>
                <p className="text-sm font-semibold">Career Assistant</p>
                <p className="text-xs opacity-80">Here to help with your next step</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10" onClick={() => setOpen(false)} aria-label="Close assistant">
              <X className="h-4 w-4" />
            </Button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.map((item, index) => (
              <div key={`${item.role}-${index}`} className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <p className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${item.role === 'user' ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm bg-muted'}`}>
                  {item.content}
                </p>
              </div>
            ))}
            {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-label="Assistant is typing" />}
          </div>
          <form onSubmit={sendMessage} className="flex gap-2 border-t p-3">
            <Input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about jobs or your profile…" maxLength={1000} aria-label="Message assistant" />
            <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label="Send message">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </section>
      )}
      <Button size="lg" className="h-12 rounded-full px-5 shadow-lg" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Close career assistant' : 'Open career assistant'}>
        {open ? <X className="mr-2 h-5 w-5" /> : <MessageCircle className="mr-2 h-5 w-5" />}
        {open ? 'Close' : 'Ask assistant'}
      </Button>
    </div>
  );
}
