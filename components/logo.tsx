import Link from 'next/link';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 ${className}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
        .1
      </span>
      <span className="text-lg font-bold tracking-tight">
        .1%<span className="text-primary">Growth</span>
      </span>
    </Link>
  );
}
