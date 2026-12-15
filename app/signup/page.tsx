'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Briefcase, Building2 } from 'lucide-react';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import type { UserRole } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import type { UserRole } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();
  const { toast } = useToast();
  const [role, setRole] = useState<UserRole>(
    searchParams.get('role') === 'employer' ? 'employer' : 'seeker'
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 12) {
      toast({ title: 'Password too short', description: 'Use at least 12 characters.', variant: 'destructive' });
      return;
    }
    if (role === 'employer' && !companyName.trim()) {
      toast({ title: 'Company name required', description: 'Tell us the company you are hiring for.', variant: 'destructive' });
      return;
    }
    setLoading(true);
    const response = await fetch('/api/auth/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, fullName, role, companyName }) });
    const result = await response.json();
    if (!response.ok) {
      setLoading(false);
      toast({
        title: 'Sign up failed',
        description: result.error,
        variant: 'destructive',
      });
      return;
    }
    await refreshUser();
    setLoading(false);
    toast({ title: 'Account created', description: 'Complete your profile to get started.' });
    router.push(role === 'employer' ? '/employer/profile' : '/dashboard/profile');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <div className="rounded-2xl border bg-card p-8 shadow-sm">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm text-muted-foreground">Join .1%Growth in under a minute.</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {([
              { value: 'seeker', label: 'Job Seeker', icon: Briefcase },
              { value: 'employer', label: 'Employer', icon: Building2 },
            ] as const).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRole(opt.value)}
                className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-all ${
                  role === opt.value
                    ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary'
                    : 'hover:border-primary/40'
                }`}
              >
                <opt.icon className="h-5 w-5" />
                {opt.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Alex Morgan" className="mt-2" />
            </div>
            {role === 'employer' && (
              <div>
                <Label htmlFor="companyName">Company name</Label>
                <Input id="companyName" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Acme Inc." className="mt-2" />
              </div>
            )}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-2" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required minLength={12} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 12 characters" className="mt-2" />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating account…' : `Create ${role === 'employer' ? 'employer' : 'job seeker'} account`}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-primary hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}
