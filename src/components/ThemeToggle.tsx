import { useAppSelector } from "../hooks/useRootState";
import { useAppDispatch } from "../hooks/useAppDispatch";
import { toggleTheme } from "../features/themeSlice";
import { Sun, Moon } from "lucide-react";

const ThemeToggle = () => {
  const theme = useAppSelector((state) => state.theme.theme);
  const dispatch = useAppDispatch();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={() => dispatch(toggleTheme())}
      className="w-10 h-10 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md text-gray-700 dark:text-gray-300 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-400/50 dark:hover:border-amber-500/50 hover:shadow-sm transition-all duration-200 flex items-center justify-center active:scale-95 group flex-shrink-0"
      aria-label="Toggle theme"
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-amber-400 transition-transform duration-300 group-hover:rotate-45" />
      ) : (
        <Moon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-gray-700 transition-transform duration-300 group-hover:-rotate-12" />
      )}
    </button>
  );
};

export default ThemeToggle;
