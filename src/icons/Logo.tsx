import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import type React from "react";
import { Compass } from "lucide-react";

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
      <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 flex items-center justify-center shadow-md shadow-amber-500/25 group-hover:shadow-amber-500/40 group-hover:scale-105 transition-all duration-300">
        <img
          src={logo}
          alt="Logo"
          className="w-6 h-6 object-contain"
          onError={(e) => {
            // Fallback if logo fails to render
            (e.currentTarget as HTMLElement).style.display = 'none';
          }}
        />
        <Compass className="w-5 h-5 text-slate-950 absolute transition-transform duration-500 group-hover:rotate-45" />
      </div>
      <div className="flex flex-col">
        <span className="text-lg sm:text-xl font-bold tracking-tight text-gray-950 dark:text-white flex items-center gap-1 leading-none">
          Booklit<span className="text-amber-500">.</span>
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
          Experiences
        </span>
      </div>
    </div>
  );
};

export default Logo;
