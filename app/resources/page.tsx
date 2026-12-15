import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { BookOpen, Briefcase, FileText, Target, TrendingUp, Users } from 'lucide-react';

const GUIDES = [
  {
    icon: FileText,
    title: 'Write a resume that compounds',
    text: 'Structure your experience around outcomes, not duties. Quantify every bullet you can, keep the format simple, and tailor the top third of the first page to the role you want next.',
  },
  {
    icon: Target,
    title: 'Nail the interview with stories',
    text: 'Prepare five stories that show impact: a project you led, a conflict you resolved, a failure you learned from, a metric you moved, and a time you changed your mind with data.',
  },
  {
    icon: TrendingUp,
    title: 'Choose roles that compound',
    text: 'Early in a career, optimization beats maximization: pick the role that teaches you the most, expands your surface area, and puts you next to people who raise your bar.',
  },
  {
    icon: Briefcase,
    title: 'Evaluate an offer properly',
    text: 'Compare offers on growth rate, manager quality, and scope — not just salary. A role with 1.2x compensation but 2x learning usually wins over a five-year horizon.',
  },
  {
    icon: Users,
    title: 'Build a network before you need it',
    text: 'One thoughtful message a week to someone whose work you respect compounds into a network that surfaces opportunities long before they are posted.',
  },
  {
    icon: BookOpen,
    title: 'Negotiate with confidence',
    text: 'Never accept on the call. Ask for the offer in writing, express enthusiasm, and negotiate the package — not just the salary. Recruiters expect it.',
  },
];

export default function ResourcesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6">
            <p className="text-sm font-medium text-primary">Career Resources</p>
            <h1 className="mx-auto mt-3 max-w-2xl text-3xl font-bold sm:text-5xl">
              Playbooks for careers that compound
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Practical guides from the .1%Growth team on searching, interviewing,
              and growing — for every stage of your career.
            </p>
            <Button size="lg" className="mt-8" asChild>
              <Link href="/jobs">Find your next role</Link>
            </Button>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {GUIDES.map((g) => (
              <article key={g.title} className="rounded-2xl border bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <g.icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-semibold">{g.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{g.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="about" className="border-t bg-white py-16">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h2 className="text-2xl font-bold sm:text-3xl">About .1%Growth</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              .1%Growth is a professional job and recruitment marketplace built on a
              simple idea: careers are built from small opportunities that compound.
              We connect ambitious job seekers with serious companies, and give both
              sides the tools to find each other faster — transparent tracking for
              candidates, structured pipelines for recruiters, and a marketplace
              free of noise.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
