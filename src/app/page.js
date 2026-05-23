"use client";

import React, { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { loginAction } from './actions';

export default function LoginPage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(loginAction, null);

  useEffect(() => {
    if (state?.success) {
      router.push('/dashboard');
      router.refresh();
    }
  }, [state, router]);

  return (
    <main className="min-h-screen bg-bg-surface flex items-center justify-center p-6 w-full">
      <div className="w-full max-w-[440px] space-y-6">
        <div className="bg-bg-card border border-border-dim rounded-[24px] p-8 shadow-xl shadow-black/[0.01]">
        
        <div className="flex flex-col items-center text-center space-y-1.5">
          <div className="w-10 h-10 bg-accent-blue rounded-xl flex items-center justify-center text-white shadow-xl shadow-accent-blue/15">
            <ShieldCheck size={22} strokeWidth={2.5} />
          </div>
          <h1 className="text-xl mb-3 font-semibold text-text-muted uppercase tracking-wider mt-2">VAT Gateway</h1>
          <p className="text-xs text-text-muted mb-6">Welcome! Please login to access your account.</p>
        </div>

          <form action={formAction} className="space-y-4">
            <div className="space-y-1.5">
              {/* <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary ml-1">Username</label> */}
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                <input name="username" type="text" required placeholder="admin" className="w-full bg-bg-surface border border-border-dim rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-accent-blue transition-all" />
              </div>
            </div>

            <div className="space-y-1.5">
              {/* <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary ml-1">Password</label> */}
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                <input name="password" type="password" required placeholder="admin123" className="w-full bg-bg-surface border border-border-dim rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-accent-blue transition-all" />
              </div>
            </div>

            {state?.error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-xs p-3 rounded-xl font-medium">{state.error}</div>
            )}

<div className='my-7'>
            <button type="submit" disabled={isPending} className="w-full bg-accent-blue hover:bg-blue-700 text-white py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-accent-blue/20 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed mt-2 flex items-center justify-center">
              {isPending ? "Authorizing..." : (<>LOGIN</>)}
            </button>
</div>
          </form>
        </div>
      </div>
    </main>
  );
}