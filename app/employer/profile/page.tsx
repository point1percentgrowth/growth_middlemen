'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Save, Globe, MapPin, Users, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import { companyInitials } from '@/lib/format';
import type { Company } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import { companyInitials } from '@/lib/format';
import type { Company } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

export default function EmployerProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [company, setCompany] = useState<Partial<Company>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login?next=/employer/profile'); return; }
    if (user.role !== 'employer') { router.push('/dashboard'); return; }
    createClient()
      .from('companies')
      .select('*')
      .eq('owner_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setCompany(data as Company);
        setLoading(false);
      });
  }, [user, authLoading, router]);

  function set<K extends keyof Company>(key: K, value: Company[K]) {
    setCompany((c) => ({ ...c, [key]: value }));
  }

  async function handleLogoUpload(file: File) {
    if (!user) return;
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Maximum logo size is 2 MB.', variant: 'destructive' });
      return;
    }
    setUploading(true);
    const body = new FormData();
    body.append('file', file);
    const response = await fetch('/api/uploads/image', { method: 'POST', body });
    const result = await response.json();
    if (!response.ok) {
      toast({ title: 'Upload failed', description: result.error, variant: 'destructive' });
      setUploading(false);
      return;
    }
    set('logo_url', result.url);
    setUploading(false);
  }

  async function handleSave() {
    if (!user) return;
    if (!company.name?.trim()) {
      toast({ title: 'Company name required', variant: 'destructive' });
      return;
    }
    setSaving(true);
<<<<<<< HEAD
    const postgres = createClient();
=======
    const supabase = createClient();
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
    const payload = {
      name: company.name.trim(),
      logo_url: company.logo_url || null,
      industry: company.industry || null,
      location: company.location || null,
      size: company.size || null,
      website: company.website || null,
      description: company.description || null,
      culture: company.culture || null,
      benefits: company.benefits || null,
    };
<<<<<<< HEAD
    const { data: existing } = await postgres.from('companies').select('id').eq('owner_id', user.id).maybeSingle();
    let error;
    if (existing) {
      ({ error } = await postgres.from('companies').update(payload).eq('id', existing.id));
    } else {
      ({ error } = await postgres.from('companies').insert({ ...payload, owner_id: user.id }));
=======
    const { data: existing } = await supabase.from('companies').select('id').eq('owner_id', user.id).maybeSingle();
    let error;
    if (existing) {
      ({ error } = await supabase.from('companies').update(payload).eq('id', existing.id));
    } else {
      ({ error } = await supabase.from('companies').insert({ ...payload, owner_id: user.id }));
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
    }
    setSaving(false);
    if (error) {
      toast({ title: 'Could not save company profile', description: 'Please try again.', variant: 'destructive' });
      return;
    }
    toast({ title: 'Company profile saved' });
  }

  if (authLoading || !user || loading) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <h1 className="text-2xl font-bold sm:text-3xl">Company Profile</h1>
            <p className="mt-1 text-muted-foreground">This is what candidates see about your company.</p>
          </div>
        </div>

        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          <div className="space-y-6">
            <section className="rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="font-semibold">Logo & basics</h2>
              <div className="mt-4 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border bg-muted text-xl font-bold text-primary">
                  {company.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={company.logo_url} alt="Company logo" className="h-full w-full object-cover" />
                  ) : (
                    companyInitials(company.name || '?')
                  )}
                </div>
                <div>
                  <Button variant="outline" size="sm" disabled={uploading} onClick={() => document.getElementById('logo-upload')?.click()}>
                    <Upload className="mr-2 h-4 w-4" /> {uploading ? 'Uploading…' : 'Upload logo'}
                  </Button>
                  <input id="logo-upload" type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleLogoUpload(f); }} />
                  <p className="mt-2 text-xs text-muted-foreground">PNG or JPG, max 2 MB.</p>
                </div>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Company name *</Label>
                  <Input value={company.name || ''} onChange={(e) => set('name', e.target.value)} className="mt-2" />
                </div>
                <div>
                  <Label>Industry</Label>
                  <Input value={company.industry || ''} onChange={(e) => set('industry', e.target.value)} placeholder="e.g. Software & Technology" className="mt-2" />
                </div>
                <div>
                  <Label>Location</Label>
                  <Input value={company.location || ''} onChange={(e) => set('location', e.target.value)} placeholder="e.g. London, UK" className="mt-2" />
                </div>
                <div>
                  <Label>Company size</Label>
                  <Select value={company.size || 'none'} onValueChange={(v) => set('size', v === 'none' ? null : v)}>
                    <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Not set</SelectItem>
                      <SelectItem value="1-10">1-10</SelectItem>
                      <SelectItem value="11-50">11-50</SelectItem>
                      <SelectItem value="51-200">51-200</SelectItem>
                      <SelectItem value="201-500">201-500</SelectItem>
                      <SelectItem value="501-1,000">501-1,000</SelectItem>
                      <SelectItem value="1,001-5,000">1,001-5,000</SelectItem>
                      <SelectItem value="5,000+">5,000+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <Label>Website</Label>
                  <Input value={company.website || ''} onChange={(e) => set('website', e.target.value)} placeholder="https://yourcompany.com" className="mt-2" />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="font-semibold">Tell candidates about you</h2>
              <div className="mt-4 space-y-4">
                <div>
                  <Label>Description</Label>
                  <Textarea value={company.description || ''} onChange={(e) => set('description', e.target.value)} rows={5} placeholder="What does your company do, and why do people love working there?" className="mt-2" />
                </div>
                <div>
                  <Label>Culture</Label>
                  <Textarea value={company.culture || ''} onChange={(e) => set('culture', e.target.value)} rows={3} placeholder="How does the team work? What values matter?" className="mt-2" />
                </div>
                <div>
                  <Label>Benefits (comma separated)</Label>
                  <Input value={company.benefits || ''} onChange={(e) => set('benefits', e.target.value)} placeholder="Health cover, equity, 25 days leave…" className="mt-2" />
                </div>
              </div>
            </section>

            <div className="flex justify-end">
              <Button size="lg" onClick={handleSave} disabled={saving}>
                <Save className="mr-2 h-4 w-4" /> {saving ? 'Saving…' : 'Save company profile'}
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
