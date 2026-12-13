'use client';

import { Suspense, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const HIDDEN_PREFIXES = ['/welcome', '/onboarding', '/checkout'];

function subscribeOrderId(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('savebite-order-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('savebite-order-change', callback);
  };
}

function getLastOrderIdSnapshot() {
  if (typeof window === 'undefined') return 'SB-98231';
  return localStorage.getItem('savebite_last_order_id') || 'SB-98231';
}

function getServerOrderIdSnapshot() {
  return 'SB-98231';
}

function subscribeUser(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('savebite-user-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('savebite-user-change', callback);
  };
}

function getHasUserSnapshot() {
  if (typeof window === 'undefined') return false;
  return Boolean(localStorage.getItem('savebite_user'));
}

function getServerHasUserSnapshot() {
  return false;
}

function HomeIcon({ active }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={active ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={active ? 1.8 : 2}
      className="h-5 w-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6h-5v6H4a1 1 0 01-1-1v-9.5z"
      />
    </svg>
  );
}

function ExploreIcon({ active }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.4 : 2}
      className="h-5 w-5"
    >
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
    </svg>
  );
}

function CommunityIcon({ active }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={active ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={active ? 1.8 : 2}
      className="h-5 w-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17 20h5v-2a4 4 0 00-4-4h-1m-4 6H2v-2a4 4 0 014-4h3a4 4 0 014 4v2zm-4-9a4 4 0 100-8 4 4 0 000 8zm8-1a3 3 0 100-6 3 3 0 000 6z"
      />
    </svg>
  );
}

function OrderIcon({ active }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={active ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={active ? 1.8 : 2}
      className="h-5 w-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
      />
    </svg>
  );
}

function AccountIcon({ active }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={active ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={active ? 1.8 : 2}
      className="h-5 w-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  );
}

function BottomNavInner() {
  const pathname = usePathname() || '/';
  const lastOrderId = useSyncExternalStore(
    subscribeOrderId,
    getLastOrderIdSnapshot,
    getServerOrderIdSnapshot
  );
  const isLoggedIn = useSyncExternalStore(
    subscribeUser,
    getHasUserSnapshot,
    getServerHasUserSnapshot
  );

  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  const navItems = [
    {
      href: '/',
      label: 'Beranda',
      active: pathname === '/',
      Icon: HomeIcon,
    },
    {
      href: '/explore',
      label: 'Explore',
      active: pathname.startsWith('/explore'),
      Icon: ExploreIcon,
    },
    {
      href: '/community',
      label: 'Community',
      active: pathname.startsWith('/community'),
      Icon: CommunityIcon,
    },
    {
      href: `/orders/${lastOrderId}`,
      label: 'Pesanan',
      active: pathname.startsWith('/orders'),
      Icon: OrderIcon,
    },
    {
      href: '/login',
      label: isLoggedIn ? 'Akun' : 'Masuk',
      active: pathname.startsWith('/login'),
      Icon: AccountIcon,
    },
  ];

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md border-t border-line bg-white/95 px-2 py-2 backdrop-blur-xs"
    >
      <div className="grid grid-cols-5 gap-1">
        {navItems.map(({ href, label, active, Icon }) => (
          <Link
            key={label}
            href={href}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition ${
              active
                ? 'bg-mint/70 font-semibold text-brand-dark'
                : 'text-muted hover:text-brand-dark'
            }`}
          >
            <Icon active={active} />
            <span>{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

export default function BottomNav() {
  return (
    <Suspense fallback={null}>
      <BottomNavInner />
    </Suspense>
  );
}
