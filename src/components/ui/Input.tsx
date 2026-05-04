// ============================================
// Input Component - ورودی با Floating Label
// ============================================

import {
  InputHTMLAttributes,
  ReactNode,
  forwardRef,
  useId,
  useState,
} from 'react';
import { cn } from '@/utils/cn';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      className,
      type = 'text',
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      disabled,
      placeholder,
      dir = 'rtl',
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === 'password';
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
    const isRtl = dir !== 'ltr';

    const hasStartIcon = Boolean(leftIcon);
    const hasEndIcon = Boolean(rightIcon || isPassword);

    return (
      <div className="w-full" dir={dir}>
        <div className="relative">
          {leftIcon && (
            <span
              className={cn(
                'absolute top-1/2 z-10 -translate-y-1/2 text-gray-400 dark:text-gray-500',
                isRtl ? 'right-3' : 'left-3'
              )}
            >
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            type={inputType}
            disabled={disabled}
            dir={dir}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `${inputId}-error`
                : hint
                  ? `${inputId}-hint`
                  : undefined
            }
            placeholder={label ? ' ' : placeholder}
            className={cn(
              'peer w-full rounded-lg border bg-white px-4 pt-6 pb-2 text-gray-900 transition-all duration-200 dark:bg-gray-800 dark:text-gray-100',
              'focus:border-primary focus:ring-2 focus:ring-primary/50 focus:outline-none',
              'disabled:cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-gray-900',
              error
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50'
                : 'border-gray-300 dark:border-gray-700',
              hasStartIcon && (isRtl ? 'pr-10' : 'pl-10'),
              hasEndIcon && (isRtl ? 'pl-10' : 'pr-10'),
              className
            )}
            {...props}
          />

          {label && (
            <label
              htmlFor={inputId}
              className={cn(
                'pointer-events-none absolute top-1.5 translate-y-0 text-xs font-medium text-gray-500 transition-all duration-200 dark:text-gray-400',
                isRtl ? 'right-4' : 'left-4',
                'peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm',
                'peer-focus:top-1.5 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:font-medium',
                hasStartIcon &&
                  (isRtl
                    ? 'peer-placeholder-shown:right-10 peer-focus:right-4'
                    : 'peer-placeholder-shown:left-10 peer-focus:left-4'),
                error && 'text-red-500'
              )}
            >
              {label}
            </label>
          )}

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className={cn(
                'absolute top-1/2 z-10 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300',
                isRtl ? 'left-3' : 'right-3'
              )}
              tabIndex={-1}
              aria-label={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'}
            >
              {showPassword ? (
                <EyeSlashIcon className="h-5 w-5" />
              ) : (
                <EyeIcon className="h-5 w-5" />
              )}
            </button>
          )}

          {rightIcon && !isPassword && (
            <span
              className={cn(
                'absolute top-1/2 z-10 -translate-y-1/2 text-gray-400 dark:text-gray-500',
                isRtl ? 'left-3' : 'right-3'
              )}
            >
              {rightIcon}
            </span>
          )}
        </div>

        {error && (
          <p id={`${inputId}-error`} className="mt-1 text-sm text-red-500">
            {error}
          </p>
        )}

        {hint && !error && (
          <p
            id={`${inputId}-hint`}
            className="mt-1 text-sm text-gray-500 dark:text-gray-400"
          >
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;