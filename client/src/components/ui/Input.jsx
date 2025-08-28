import { forwardRef } from 'react';
import { cn } from '../../utils/helpers';

const Input = forwardRef(({ 
  label, 
  error, 
  helper, 
  type = 'text', 
  className,
  required = false,
  ...props 
}, ref) => {
  const inputStyles = cn(
    'block w-full rounded-lg border border-secondary-300 px-3 py-2 text-secondary-900 placeholder-secondary-500 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 sm:text-sm transition-colors duration-200',
    error && 'border-danger-300 focus:border-danger-500 focus:ring-danger-500',
    className
  );

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-secondary-700">
          {label}
          {required && <span className="text-danger-500 ml-1">*</span>}
        </label>
      )}
      <input
        ref={ref}
        type={type}
        className={inputStyles}
        {...props}
      />
      {error && (
        <p className="text-sm text-danger-600">{error}</p>
      )}
      {helper && !error && (
        <p className="text-sm text-secondary-500">{helper}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
