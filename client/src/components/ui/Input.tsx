import { InputHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-stone-700">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            'rounded-xl border px-3.5 py-2.5 text-sm shadow-sm outline-none transition-all duration-200 font-sans',
            'placeholder:text-stone-400',
            'focus:border-primary-400 focus:ring-3 focus:ring-primary-500/15 focus:shadow-md',
            error
              ? 'border-red-400 bg-red-50/60 text-red-900 focus:border-red-500 focus:ring-red-500/15'
              : 'border-cream-300 bg-white text-stone-900 hover:border-stone-300',
            className,
          )}
          {...props}
        />
        {error && (
          <p className="flex items-center gap-1 text-xs text-red-500">
            <span className="inline-block h-1 w-1 rounded-full bg-red-500" />
            {error}
          </p>
        )}
        {hint && !error && <p className="text-xs text-stone-400">{hint}</p>}
      </div>
    );
  },
);

Input.displayName = 'Input';
