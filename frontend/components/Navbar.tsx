'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/lib/auth';

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/generate', label: 'Generate' },
  { href: '/library', label: 'Library' },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="border-b border-neutral-800 bg-black/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/dashboard" className="text-xl font-bold tracking-tight text-white">
          Testify
        </Link>
        <div className="flex items-center gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                pathname === link.href ? 'bg-white text-black' : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <button onClick={logout} className="app-button-secondary px-3 py-2 text-sm" type="button">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
