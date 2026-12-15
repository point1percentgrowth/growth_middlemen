import Link from 'next/link';
import { Logo } from './logo';

const COLUMNS = [
  {
    title: 'For Job Seekers',
    links: [
      { href: '/jobs', label: 'Browse Jobs' },
      { href: '/jobs?work_mode=remote', label: 'Remote Jobs' },
      { href: '/resources', label: 'Career Resources' },
      { href: '/dashboard', label: 'My Dashboard' },
    ],
  },
  {
    title: 'For Employers',
    links: [
      { href: '/candidates', label: 'Find Talent' },
      { href: '/employer/jobs/new', label: 'Post a Job' },
      { href: '/employer', label: 'Recruiter Dashboard' },
      { href: '/signup?role=employer', label: 'Create Employer Account' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/companies', label: 'Top Companies' },
      { href: '/resources#how-it-works', label: 'How It Works' },
      { href: '/resources#about', label: 'About .1%Growth' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              Small opportunities. Compounding careers. The professional job &
              recruitment marketplace.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold">{col.title}</h3>
              <ul className="mt-4 space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} .1%Growth. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Built for ambitious careers.
          </p>
        </div>
      </div>
    </footer>
  );
}
