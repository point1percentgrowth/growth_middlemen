'use client';

import { useEffect, useState } from 'react';
import { Heart, MessageCircle, Repeat2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { useAuth } from '@/lib/auth-context';

type Post = { id: string; title: string | null; body: string | null; media_url: string | null; media_type: string | null; full_name: string; created_at: string; likes: number; comments: number; shares: number; liked: boolean };

export default function NewsPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [media, setMedia] = useState<{ url: string; mediaType: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    const response = await fetch('/api/posts', { cache: 'no-store' });
    if (response.ok) setPosts((await response.json()).posts || []);
    setLoading(false);
  }
  useEffect(() => { load().catch(() => setLoading(false)); }, []);

  async function publish() {
    if (!title.trim() && !body.trim()) return;
    const response = await fetch('/api/posts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title, body, mediaUrl: media?.url, mediaType: media?.mediaType }) });
    if (response.ok) { setTitle(''); setBody(''); setMedia(null); load(); }
  }
  async function uploadMedia(file: File) { setUploading(true); const form = new FormData(); form.append('file', file); const response = await fetch('/api/uploads/media', { method: 'POST', body: form }); const result = await response.json(); if (response.ok) setMedia({ url: result.url, mediaType: result.mediaType }); setUploading(false); }
  async function like(id: string) {
    const response = await fetch(`/api/posts/${id}/like`, { method: 'POST' });
    if (!response.ok) return;
    const result = await response.json();
    setPosts((items) => items.map((post) => post.id === id ? { ...post, liked: result.liked, likes: result.count } : post));
  }
  async function share(id: string) {
    await fetch(`/api/posts/${id}/share`, { method: 'POST' });
    if (navigator.share) await navigator.share({ title: 'Career post', url: `${window.location.origin}/news#${id}` }).catch(() => {});
  }

  return <div className="flex min-h-screen flex-col"><Navbar /><main className="flex-1"><div className="mx-auto max-w-3xl px-4 py-10 sm:px-6"><h1 className="text-3xl font-bold">Community</h1><p className="mt-2 text-muted-foreground">Share your work, ideas, and career progress.</p>
    {user && <section className="mt-8 rounded-xl border bg-card p-5 shadow-sm"><h2 className="font-semibold">Create a post</h2><Input className="mt-3" placeholder="Title (optional)" value={title} onChange={(event) => setTitle(event.target.value)} /><Textarea className="mt-3" placeholder="Share something useful with the community…" value={body} onChange={(event) => setBody(event.target.value)} rows={4} /><input className="mt-3 block text-sm" type="file" accept="image/*,video/mp4,video/webm,application/pdf" onChange={(event) => { const file = event.target.files?.[0]; if (file) uploadMedia(file); }} />{media && <p className="mt-2 text-xs text-muted-foreground">Media attached.</p>}<Button className="mt-3" onClick={publish} disabled={uploading}><Send className="mr-2 h-4 w-4" />{uploading ? 'Uploading…' : 'Publish'}</Button></section>}
    <div className="mt-8 space-y-5">{loading ? <div className="h-40 animate-pulse rounded-xl bg-muted" /> : posts.length === 0 ? <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">No community posts yet.</div> : posts.map((post) => <article id={post.id} key={post.id} className="rounded-xl border bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">{post.full_name} · {new Date(post.created_at).toLocaleDateString()}</p>{post.title && <h2 className="mt-2 text-xl font-semibold">{post.title}</h2>}{post.body && <p className="mt-3 whitespace-pre-line text-sm leading-6">{post.body}</p>}{post.media_url && (post.media_type === 'video' ? <video controls className="mt-4 max-h-96 w-full rounded-lg" src={post.media_url} /> : <img className="mt-4 max-h-96 w-full rounded-lg object-cover" src={post.media_url} alt="Post media" />)}<div className="mt-4 flex gap-2 border-t pt-3"><Button variant="ghost" size="sm" onClick={() => like(post.id)}><Heart className={`mr-1 h-4 w-4 ${post.liked ? 'fill-current text-red-500' : ''}`} />{post.likes}</Button><Button variant="ghost" size="sm"><MessageCircle className="mr-1 h-4 w-4" />{post.comments}</Button><Button variant="ghost" size="sm" onClick={() => share(post.id)}><Repeat2 className="mr-1 h-4 w-4" />{post.shares}</Button></div></article>)}</div>
  </div></main><Footer /></div>;
}
