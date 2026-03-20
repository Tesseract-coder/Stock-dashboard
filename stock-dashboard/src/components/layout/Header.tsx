'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TrendingUp } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Dashboard' },
    { href: '/portfolio', label: 'Portfolio' },
  ];

  return (
    <header style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
      <div className="max-w-[1600px] mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp size={22} style={{ color: 'var(--accent-green)' }} />
          <span className="font-bold text-lg tracking-tight" style={{ color: 'var(--text-primary)' }}>
            India<span style={{ color: 'var(--accent-cyan)' }}>Markets</span>
          </span>
        </div>
        <nav className="flex items-center gap-1">
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className="px-4 py-1.5 rounded text-sm font-medium transition-colors"
              style={{
                color: pathname === link.href ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                background: pathname === link.href ? 'rgba(0,212,255,0.08)' : 'transparent',
              }}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
