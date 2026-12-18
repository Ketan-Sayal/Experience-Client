import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../hooks/useRootState";
import ThemeToggle from "../components/ThemeToggle";
import Logo from "../icons/Logo";

const AuthLayout = () => {
  const user = useAppSelector((state) => state.auth).value;
  const admin = useAppSelector((state) => state.admin).value;

  if (user._id !== null || admin._id !== null) {
    return <Navigate to="/" />;
  }

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-gray-50/50 dark:bg-gray-950/90">
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-sky-500/10 blur-3xl" />

      <header className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6">
        <Outlet />
      </main>

      <footer className="relative z-10 w-full py-4 text-center text-xs text-gray-400 dark:text-gray-600">
        © 2026 BookIt Experiences. All rights reserved.
      </footer>
    </div>
  );
};

export default AuthLayout;
