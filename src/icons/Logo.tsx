import { useNavigate } from "react-router-dom";
import type React from "react";

interface LogoProps {
  setFn?: React.Dispatch<React.SetStateAction<boolean>>;
}

const Logo = ({ setFn }: LogoProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/");
    if (setFn) {
      setFn(false);
    }
  };

  return (
    <div
      onClick={handleClick}
      className="flex items-center gap-2.5 cursor-pointer group select-none"
    >
      <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-md shadow-amber-500/20 group-hover:shadow-amber-500/35 group-hover:scale-105 transition-all duration-300 flex-shrink-0">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 64 64"
          fill="none"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="nav-bookit-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#111C33" />
              <stop offset="100%" stopColor="#090F1D" />
            </linearGradient>
            <linearGradient id="nav-bookit-amber" x1="18" y1="12" x2="46" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="16" fill="url(#nav-bookit-bg)" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M21 13H34.5C41.4 13 45.5 16.6 45.5 22.1C45.5 25.8 43.4 28.6 40 29.8C44.3 31 46.8 34.2 46.8 38.7C46.8 45.2 41.8 49.5 34.3 49.5H31.8L29.5 46L27.2 49.5H21V34.2C22.9 34.2 24.4 32.7 24.4 30.8C24.4 28.9 22.9 27.4 21 27.4V13ZM36.2 19.3L28.5 23L27.2 29.2L34.7 25.6L36.2 19.3ZM29.5 45.8C27.2 42.4 26 39.8 26 37.5C26 34.8 28 32.9 30.5 32.9C33 32.9 35 34.8 35 37.5C35 39.8 33.8 42.4 29.5 45.8Z"
            fill="url(#nav-bookit-amber)"
          />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="text-lg sm:text-xl font-bold tracking-tight text-gray-950 dark:text-white flex items-center leading-none">
          Book<span className="text-amber-500">It</span>
          <span className="text-amber-500">.</span>
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
          Experiences
        </span>
      </div>
    </div>
  );
};

export default Logo;
