import { forwardRef, type InputHTMLAttributes } from "react";

interface IInput extends InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string;
  className?: string;
}

const Input = forwardRef<HTMLInputElement, IInput>(({
  type = "text",
  placeholder = "",
  className = "",
  ...props
}, ref) => {
  return (
    <input
      type={type}
      ref={ref}
      placeholder={placeholder}
      className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 
        bg-white dark:bg-gray-800/90 
        text-gray-900 dark:text-gray-100 
        placeholder:text-gray-400 dark:placeholder:text-gray-500 
        border border-gray-200 dark:border-gray-700/80 
        focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 
        focus:ring-2 focus:ring-amber-500/20 dark:focus:ring-amber-400/20 
        shadow-sm hover:border-gray-300 dark:hover:border-gray-600 ${className}`}
      {...props}
    />
  );
});

Input.displayName = "Input";

export default Input;
