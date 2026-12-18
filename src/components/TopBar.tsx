import { useRef, useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Logo from "../icons/Logo";
import Button from "./Button";
import { useNavigate, useLocation } from "react-router-dom";
import { useAppSelector } from "../hooks/useRootState";
import { useAppDispatch } from "../hooks/useAppDispatch";
import { logout } from "../features/authSlice";
import Cookies from "js-cookie";
import { adminLogout } from "../features/adminSlice";
import { toast } from "sonner";
import ThemeToggle from "./ThemeToggle";
import {
  GetUserNotifications,
  MarkAllNotificationsReadMutation,
  MarkNotificationReadMutation,
} from "../utils/react-queries/queries/query-mutations";
import {
  Search,
  LogOut,
  ShoppingBag,
  LayoutDashboard,
  LogIn,
  UserPlus,
  Menu,
  X,
  Compass,
  Sparkles,
  User as UserIcon,
  ShieldAlert,
  Bell,
  CheckCheck,
} from "lucide-react";

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

const TopBar = () => {
  const user = useAppSelector((state) => state.auth).value;
  const admin = useAppSelector((state) => state.admin).value;
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const searchRef = useRef<HTMLInputElement | null>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isUserLoggedIn = Boolean(user && user._id != null);
  const isAdminLoggedIn = Boolean(admin && admin._id != null);
  const token = isUserLoggedIn ? Cookies.get("auth-booklit-token") || "" : "";

  const { data: notifData } = GetUserNotifications(token);
  const { mutate: markRead } = MarkNotificationReadMutation();
  const { mutate: markAllRead } = MarkAllNotificationsReadMutation();

  const notifications: NotificationItem[] = notifData?.notifications || [];
  const unreadCount: number = notifData?.unreadCount || 0;

  const handleSearch = (ref: React.RefObject<HTMLInputElement | null>) => {
    const searchVal = ref?.current?.value?.trim();
    if (ref && ref.current && searchVal) {
      ref.current.value = "";
      navigate(`/search/${encodeURIComponent(searchVal)}`);
      setOpen(false);
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    ref: React.RefObject<HTMLInputElement | null>
  ) => {
    if (e.key === "Enter") {
      handleSearch(ref);
    }
  };

  useEffect(() => {
    setOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleUserLogout = () => {
    dispatch(logout());
    Cookies.remove("auth-booklit-token");
    queryClient.clear();
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleAdminLogout = () => {
    dispatch(adminLogout());
    Cookies.remove("admin-auth-booklit-token");
    queryClient.clear();
    toast.success("Admin logged out");
    navigate("/");
  };

  return (
    <header
      className="sticky top-0 z-40 w-full glass-effect border-b border-gray-200/70 dark:border-gray-800/80 transition-colors duration-200"
      ref={menuRef}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3.5 flex items-center justify-between gap-4">
        {/* Left: Brand Logo & Navigation */}
        <div className="flex items-center gap-6">
          <Logo setFn={setOpen} />

          <nav className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => navigate("/")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                location.pathname === "/"
                  ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800/60"
              }`}
            >
              <Compass className="w-4 h-4" />
              Explore
            </button>

            {isUserLoggedIn && (
              <button
                onClick={() => navigate("/purchases")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === "/purchases"
                    ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800/60"
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                My Bookings
              </button>
            )}

            {isAdminLoggedIn && (
              <button
                onClick={() => navigate("/admin/dashboard")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === "/admin/dashboard"
                    ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800/60"
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-amber-500" />
                Admin Dashboard
              </button>
            )}
          </nav>
        </div>

        {/* Center/Right: Search Bar & Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Desktop Search */}
          <div className="relative hidden md:flex items-center">
            <Search className="w-4 h-4 absolute left-3.5 text-gray-400 dark:text-gray-500 pointer-events-none" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Search experiences, destinations..."
              onKeyDown={(e) => handleKeyDown(e, searchRef)}
              className="w-52 lg:w-68 pl-10 pr-12 py-2 rounded-xl text-sm bg-gray-100/80 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700/60 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
            />
            <button
              onClick={() => handleSearch(searchRef)}
              className="absolute right-1.5 p-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-medium transition-all active:scale-95 shadow-sm"
              title="Search"
              aria-label="Search"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Notifications Bell for Logged-In Users */}
          {isUserLoggedIn && (
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative w-10 h-10 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 hover:text-amber-500 hover:border-amber-400/50 transition-all flex items-center justify-center active:scale-95"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-extrabold flex items-center justify-center shadow-sm">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-950 dark:text-white">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => markAllRead({ token })}
                        className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto thin-scrollbar divide-y divide-gray-100 dark:divide-gray-800">
                    {notifications.length > 0 ? (
                      notifications.map((n) => (
                        <button
                          key={n._id}
                          onClick={() => {
                            if (!n.isRead) {
                              markRead({ token, id: n._id });
                            }
                            if (n.type !== "system") {
                              navigate("/purchases");
                              setNotifOpen(false);
                            }
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors flex flex-col gap-1 ${
                            !n.isRead ? "bg-amber-500/5" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
                              {n.title}
                            </span>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                            {n.message}
                          </p>
                          <span className="text-[10px] text-gray-400">
                            {new Date(n.createdAt).toLocaleString()}
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-8 text-center text-xs text-gray-500 dark:text-gray-400">
                        No notifications yet.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Auth Controls (Desktop) */}
          <div className="hidden md:flex items-center gap-2">
            {isUserLoggedIn ? (
              <div className="flex items-center gap-2 pl-1">
                <button
                  onClick={() => navigate("/profile")}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 hover:border-amber-400 transition-colors"
                  title="Account Profile"
                >
                  <div className="w-6 h-6 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                    {user.username ? user.username.charAt(0) : <UserIcon className="w-3 h-3" />}
                  </div>
                  <span className="text-sm font-semibold text-gray-800 dark:text-gray-200 max-w-[100px] truncate">
                    {user.username || "User"}
                  </span>
                </button>
                <Button
                  onClick={handleUserLogout}
                  variant="outline"
                  padding="px-3 py-2"
                  text="Logout"
                  startIcon={<LogOut className="w-4 h-4 text-red-500" />}
                />
              </div>
            ) : isAdminLoggedIn ? (
              <div className="flex items-center gap-2 pl-1">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400">
                  <ShieldAlert className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Admin</span>
                </div>
                <Button
                  onClick={handleAdminLogout}
                  variant="outline"
                  padding="px-3 py-2"
                  text="Logout"
                  startIcon={<LogOut className="w-4 h-4 text-red-500" />}
                />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  text="Sign In"
                  variant="ghost"
                  padding="px-4 py-2"
                  onClick={() => navigate("/login")}
                  startIcon={<LogIn className="w-4 h-4 text-gray-600 dark:text-gray-400" />}
                />
                <Button
                  text="Get Started"
                  padding="px-4 py-2"
                  onClick={() => navigate("/signup")}
                  startIcon={<Sparkles className="w-4 h-4 text-slate-950" />}
                />
              </div>
            )}
          </div>

          {/* Mobile Menu Hamburger Button */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden w-10 h-10 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md text-gray-700 dark:text-gray-300 hover:text-amber-500 dark:hover:text-amber-400 transition-all duration-200 flex items-center justify-center active:scale-95 flex-shrink-0"
            aria-label="Toggle menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden border-t border-gray-200/80 dark:border-gray-800 bg-white/95 dark:bg-gray-900/95 backdrop-blur-2xl px-4 sm:px-6 py-5 rounded-b-3xl flex flex-col gap-4 animate-in slide-in-from-top-4 duration-200 shadow-2xl">
          {/* Mobile Search */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                ref={mobileSearchRef}
                type="text"
                placeholder="Search experiences..."
                onKeyDown={(e) => handleKeyDown(e, mobileSearchRef)}
                className="w-full pl-10 pr-3 py-2.5 rounded-xl text-sm bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <button
              onClick={() => handleSearch(mobileSearchRef)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 font-semibold text-slate-950 text-sm shadow-sm active:scale-95"
            >
              Search
            </button>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-col gap-1.5 pt-2">
            <button
              onClick={() => {
                navigate("/");
                setOpen(false);
              }}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 text-left"
            >
              <Compass className="w-4 h-4 text-amber-500" />
              Explore All Experiences
            </button>

            {isUserLoggedIn && (
              <>
                <button
                  onClick={() => {
                    navigate("/purchases");
                    setOpen(false);
                  }}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 text-left"
                >
                  <ShoppingBag className="w-4 h-4 text-amber-500" />
                  My Bookings & Passes
                </button>
                <button
                  onClick={() => {
                    navigate("/profile");
                    setOpen(false);
                  }}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 text-left"
                >
                  <UserIcon className="w-4 h-4 text-amber-500" />
                  My Profile
                </button>
              </>
            )}

            {isAdminLoggedIn && (
              <button
                onClick={() => {
                  navigate("/admin/dashboard");
                  setOpen(false);
                }}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 text-left"
              >
                <LayoutDashboard className="w-4 h-4 text-amber-500" />
                Admin Dashboard
              </button>
            )}
          </div>

          <div className="h-px bg-gray-200 dark:bg-gray-800 my-1" />

          {/* Mobile Auth Actions */}
          <div className="flex flex-col gap-2 pt-1">
            {isUserLoggedIn ? (
              <>
                <div className="px-3.5 py-2 text-xs text-gray-500 dark:text-gray-400">
                  Signed in as{" "}
                  <strong className="text-gray-800 dark:text-gray-200">
                    {user.username || user.email}
                  </strong>
                </div>
                <Button
                  onClick={() => {
                    handleUserLogout();
                    setOpen(false);
                  }}
                  variant="danger"
                  text="Logout"
                  startIcon={<LogOut className="w-4 h-4" />}
                />
              </>
            ) : isAdminLoggedIn ? (
              <>
                <div className="px-3.5 py-2 text-xs text-gray-500 dark:text-gray-400">
                  Signed in as Administrator
                </div>
                <Button
                  onClick={() => {
                    handleAdminLogout();
                    setOpen(false);
                  }}
                  variant="danger"
                  text="Logout"
                  startIcon={<LogOut className="w-4 h-4" />}
                />
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={() => {
                    navigate("/login");
                    setOpen(false);
                  }}
                  variant="outline"
                  text="Sign In"
                  startIcon={<LogIn className="w-4 h-4" />}
                />
                <Button
                  onClick={() => {
                    navigate("/signup");
                    setOpen(false);
                  }}
                  text="Sign Up"
                  startIcon={<UserPlus className="w-4 h-4" />}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default TopBar;
