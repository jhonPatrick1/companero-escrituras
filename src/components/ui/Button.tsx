import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'md' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full text-base font-medium transition ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ' +
  'disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]';

const variants: Record<Variant, string> = {
  primary: 'bg-blue-600 text-white hover:bg-blue-500',
  secondary: 'border border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800',
  ghost: 'text-slate-300 hover:bg-slate-800/70 hover:text-white',
};

const sizes: Record<Size, string> = {
  md: 'px-4',
  icon: 'h-11 w-11 shrink-0 p-0',
};

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}