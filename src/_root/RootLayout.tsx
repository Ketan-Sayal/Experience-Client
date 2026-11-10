import { Outlet, useNavigate } from "react-router-dom";
import TopBar from "../components/TopBar";
import Logo from "../icons/Logo";
import { Compass, ShieldCheck, Sparkles } from "lucide-react";

const RootLayout = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      <TopBar />
      <main className="flex-1 w-full">
        <Outlet />
      </main>

      {/* Global Footer */}
      <footer className="w-full bg-white dark:bg-gray-900/90 border-t border-gray-200/80 dark:border-gray-800/80 pt-10 sm:pt-16 pb-8 sm:pb-12 transition-colors">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-gray-200 dark:border-gray-800">
            
            {/* Brand Col */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <Logo />
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-sm leading-relaxed mt-2">
                Booklit connects curious travelers with handcrafted, immersive experiences hosted by world-class local creators across India and beyond.
              </p>
              <div className="flex items-center gap-2 pt-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <Sparkles className="w-4 h-4" />
                <span>Crafting unforgettable moments since 2026</span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white">
                Explore
              </h4>
              <ul className="flex flex-col gap-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                <li>
                  <button onClick={() => navigate("/")} className="hover:text-amber-500 transition-colors">
                    Trending Experiences
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate("/search/Goa")} className="hover:text-amber-500 transition-colors">
                    Goa Coastal Escapes
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate("/search/Trek")} className="hover:text-amber-500 transition-colors">
                    Mountain Treks
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate("/search/Food")} className="hover:text-amber-500 transition-colors">
                    Food & Culinary Tours
                  </button>
                </li>
              </ul>
            </div>

            {/* Guest Resources */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white">
                Account
              </h4>
              <ul className="flex flex-col gap-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                <li>
                  <button onClick={() => navigate("/purchases")} className="hover:text-amber-500 transition-colors">
                    My Bookings
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate("/login")} className="hover:text-amber-500 transition-colors">
                    Sign In
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate("/signup")} className="hover:text-amber-500 transition-colors">
                    Register Account
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate("/admin/login")} className="hover:text-amber-500 transition-colors">
                    Host & Admin Portal
                  </button>
                </li>
              </ul>
            </div>

            {/* Trust & Guarantee */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white">
                Trust & Safety
              </h4>
              <div className="flex flex-col gap-2.5 text-xs text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span>100% Verified Local Guides</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <span>Secure Razorpay Checkout</span>
                </div>
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-sky-500 flex-shrink-0" />
                  <span>24/7 Dedicated Support</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400 dark:text-gray-500">
            <p>© 2026 Booklit Experiences Inc. Handcrafted with passion.</p>
            <div className="flex items-center gap-6">
              <span className="hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer">Privacy Policy</span>
              <span className="hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer">Terms of Service</span>
              <span className="hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer">Safety Guidelines</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RootLayout;
