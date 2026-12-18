import { useState, useMemo, useEffect } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import Cookies from "js-cookie";
import Card from "../../components/Card";
import LiveDestinationsMap from "../../components/LiveDestinationsMap";
import {
  GetExperiencesByLimit,
  GetRecommendations,
} from "../../utils/react-queries/queries/query-mutations";
import {
  Sparkles,
  Compass,
  MapPin,
  Search,
  Flame,
  Mountain,
  Waves,
  Utensils,
  Landmark,
  ShieldCheck,
  Star,
  ArrowRight,
  ArrowUpDown,
} from "lucide-react";

const CATEGORIES = [
  { id: "all", label: "All Experiences", icon: Compass },
  { id: "trending", label: "Trending", icon: Flame },
  { id: "nature", label: "Mountain & Trek", icon: Mountain },
  { id: "water", label: "Water & Beach", icon: Waves },
  { id: "food", label: "Culinary & Food", icon: Utensils },
  { id: "culture", label: "Culture & Heritage", icon: Landmark },
];

const Home = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [filterSearch, setFilterSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const token = Cookies.get("auth-booklit-token") || "";

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filterSearch.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [filterSearch]);

  const {
    data: items,
    hasNextPage,
    fetchNextPage,
    isLoading,
    isError,
    refetch,
  } = GetExperiencesByLimit({
    search: debouncedSearch,
    category: activeCategory,
    sort: sortBy,
  });

  const { data: recData } = GetRecommendations(token || undefined);
  const recommendedExperiences = recData?.experiences || [];
  const isPersonalized = Boolean(recData?.personalized);

  const allExperiences = useMemo(() => {
    if (!items?.pages) return [];
    return items.pages.flatMap((page) => page?.data || []);
  }, [items]);

  const totalDataLength = allExperiences.length;

  return (
    <div className="min-h-screen flex flex-col w-full overflow-x-hidden">
      {/* 3D Hero Section */}
      <section className="relative w-full border-b border-gray-200/70 dark:border-gray-800/80 bg-gradient-to-b from-amber-500/[0.03] via-transparent to-transparent">
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-0" />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6 z-10 text-center lg:text-left items-center lg:items-start">
            <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 text-xs sm:text-sm font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 animate-spin-slow" />
              <span>Curated Adventures • 2026 Collection</span>
            </div>

            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-950 dark:text-white leading-[1.2]">
              Experience The World <br />
              <span className="gradient-text">Like Never Before</span>
            </h1>

            <p className="text-xs sm:text-base lg:text-lg text-gray-600 dark:text-gray-300 max-w-xl leading-relaxed">
              Discover and book extraordinary, handcrafted experiences hosted by passionate local
              guides. From sunrise treks to secret dining, your next story begins here.
            </p>

            {/* In-Hero Search Input */}
            <div className="w-full max-w-lg relative flex items-center shadow-lg rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-1 sm:p-1.5">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 ml-2.5 sm:ml-3 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Where to? Try 'Goa', 'Hiking'..."
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    document.getElementById("experiences-grid")?.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm bg-transparent text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none"
              />
              {filterSearch && (
                <button
                  onClick={() => setFilterSearch("")}
                  className="px-1.5 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  Clear
                </button>
              )}
              <button
                onClick={() => {
                  document.getElementById("experiences-grid")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex items-center gap-1.5 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 whitespace-nowrap flex-shrink-0"
              >
                <span>Find</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>

            {/* Trust Metrics Bar */}
            <div className="pt-2 grid grid-cols-3 gap-2 sm:gap-6 border-t border-gray-200/80 dark:border-gray-800/80 w-full max-w-lg text-left">
              <div className="flex flex-col">
                <span className="text-lg sm:text-2xl font-bold text-gray-950 dark:text-white">500+</span>
                <span className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-amber-500 flex-shrink-0" /> Places
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg sm:text-2xl font-bold text-gray-950 dark:text-white">4.9/5</span>
                <span className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500 flex-shrink-0" /> Rating
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg sm:text-2xl font-bold text-gray-950 dark:text-white">100%</span>
                <span className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-green-500 flex-shrink-0" /> Verified
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Live Data-Driven OpenStreetMap Destination Explorer */}
          <div className="lg:col-span-5 h-[320px] sm:h-[380px] lg:h-[440px] w-full relative">
            <LiveDestinationsMap />
          </div>
        </div>
      </section>

      {/* Personalized Recommendations Strip (when not actively filtering) */}
      {!debouncedSearch && activeCategory === "all" && recommendedExperiences.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 w-full">
          <div className="flex items-center justify-between mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <Sparkles className="w-3.5 h-3.5" />
                {isPersonalized ? "Tailored For You" : "Traveler Favorites"}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-950 dark:text-white tracking-tight mt-0.5">
                {isPersonalized ? "Recommended Based on Your Activity" : "Top Picked Experiences"}
              </h2>
            </div>
          </div>

          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {recommendedExperiences.map(
              (exp: {
                _id: string;
                title: string;
                pic: string;
                place: string;
                price: number;
                category?: string;
                duration?: string;
                averageRating?: number;
                reviewCount?: number;
                description: string;
              }) => (
                <Card
                  key={`rec-${exp._id}`}
                  _id={exp._id}
                  title={exp.title}
                  pic={exp.pic}
                  place={exp.place}
                  price={exp.price}
                  category={exp.category}
                  duration={exp.duration}
                  averageRating={exp.averageRating}
                  reviewCount={exp.reviewCount}
                  description={exp.description}
                />
              )
            )}
          </div>
        </section>
      )}

      {/* Main Experience Listing Section */}
      <section id="experiences-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1">
        <div className="flex flex-col gap-5 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-950 dark:text-white tracking-tight">
                Featured Experiences
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                Handpicked activities updated daily by local creators.
              </p>
            </div>

            <div className="relative flex items-center w-fit">
              <ArrowUpDown className="w-3.5 h-3.5 absolute left-3 text-gray-400 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort experiences"
                className="pl-8 pr-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto thin-scrollbar pb-1">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                    isSelected
                      ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 scale-[1.02]"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 flex flex-col gap-4 animate-pulse shadow-sm"
              >
                <div className="w-full aspect-[16/10] rounded-xl bg-gray-200 dark:bg-gray-800" />
                <div className="w-2/3 h-5 rounded-lg bg-gray-200 dark:bg-gray-800" />
                <div className="w-full h-8 rounded-lg bg-gray-200 dark:bg-gray-800" />
                <div className="flex justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                  <div className="w-16 h-5 rounded-md bg-gray-200 dark:bg-gray-800" />
                  <div className="w-20 h-5 rounded-md bg-gray-200 dark:bg-gray-800" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="w-full py-14 flex flex-col items-center justify-center text-center gap-4 bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-8">
            <h3 className="text-lg font-bold text-gray-950 dark:text-white">
              Unable to load experiences
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Our servers might be waking up. Please try again in a moment.
            </p>
            <button
              onClick={() => refetch()}
              className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-semibold text-sm shadow hover:bg-amber-600 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <InfiniteScroll
            className="w-full"
            dataLength={totalDataLength}
            next={fetchNextPage}
            hasMore={Boolean(hasNextPage)}
            loader={
              <div className="w-full py-8 flex justify-center items-center">
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  Loading more adventures...
                </div>
              </div>
            }
            endMessage={
              totalDataLength > 0 ? (
                <div className="w-full py-10 text-center text-xs sm:text-sm text-gray-400 dark:text-gray-500">
                  ✨ You've explored all current experiences. Check back soon for new arrivals!
                </div>
              ) : null
            }
          >
            {allExperiences.length > 0 ? (
              <div className="w-full grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {allExperiences.map((exp, index) => (
                  <Card
                    key={exp._id || index}
                    _id={exp._id}
                    title={exp.title}
                    pic={exp.pic}
                    place={exp.place}
                    price={exp.price}
                    category={exp.category}
                    duration={exp.duration}
                    averageRating={exp.averageRating}
                    reviewCount={exp.reviewCount}
                    description={exp.description}
                  />
                ))}
              </div>
            ) : (
              <div className="w-full py-16 flex flex-col items-center justify-center text-center gap-4 bg-gray-50 dark:bg-gray-800/40 rounded-3xl border border-dashed border-gray-300 dark:border-gray-700 p-8">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                  <Compass className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  No experiences found
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md">
                  We couldn't find any experiences matching your current filter
                  {debouncedSearch ? ` "${debouncedSearch}"` : ""}. Try another destination or reset
                  filters.
                </p>
                <button
                  onClick={() => {
                    setFilterSearch("");
                    setActiveCategory("all");
                    setSortBy("newest");
                  }}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-semibold text-sm shadow hover:bg-amber-600 transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </InfiniteScroll>
        )}
      </section>
    </div>
  );
};

export default Home;
