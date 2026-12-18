import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { GetExperienceBySearchVal } from "../../utils/react-queries/queries/query-mutations";
import SearchPageSkeleton from "../../components/SearchPageSkeleton";
import Card from "../../components/Card";
import { Search, Compass, ArrowLeft, ArrowUpDown, AlertCircle, SlidersHorizontal } from "lucide-react";
import Button from "../../components/Button";
import Input from "../../components/Input";

const SearchPage = () => {
  const { searchVal } = useParams();
  const navigate = useNavigate();
  const decodedQuery = decodeURIComponent(searchVal || "");
  const [sortBy, setSortBy] = useState("newest");
  const [category, setCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const minNum = minPrice ? Number(minPrice) : undefined;
  const maxNum = maxPrice ? Number(maxPrice) : undefined;

  const {
    isLoading,
    data: experienceData,
    isError,
    refetch,
  } = GetExperienceBySearchVal(decodedQuery || "", sortBy, category, minNum, maxNum);

  if (isLoading) {
    return <SearchPageSkeleton />;
  }

  const experiences = experienceData?.experiences || [];

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/50 pb-20">
      {/* Search Header */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-8 border-b border-gray-200/80 dark:border-gray-800">
        <div className="flex flex-col gap-4">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-amber-500 w-fit transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Experiences</span>
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 sm:p-3 rounded-2xl bg-amber-500/10 text-amber-500 flex-shrink-0">
                <Search className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-950 dark:text-white tracking-tight">
                  Search Results for <span className="gradient-text">"{decodedQuery}"</span>
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                  Found {experiences.length} experience{experiences.length !== 1 ? "s" : ""} matching
                  your query
                </p>
              </div>
            </div>

            <Button
              onClick={() => navigate("/")}
              variant="outline"
              text="Clear Search"
              padding="px-4 py-2"
            />
          </div>

          {/* Advanced Filters Bar */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-500" />
              <span>Filters:</span>
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-200"
            >
              <option value="all">All Categories</option>
              <option value="adventure">Adventure</option>
              <option value="nature">Mountain & Trek</option>
              <option value="water">Water & Beach</option>
              <option value="food">Culinary & Food</option>
              <option value="culture">Culture & Heritage</option>
            </select>

            <Input
              type="number"
              min={0}
              placeholder="Min ₹"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-24 py-1.5 text-xs"
            />

            <Input
              type="number"
              min={0}
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-24 py-1.5 text-xs"
            />

            <div className="relative flex items-center ml-auto">
              <ArrowUpDown className="w-3.5 h-3.5 absolute left-3 text-gray-400 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort search results"
                className="pl-8 pr-4 py-2 rounded-xl text-xs font-medium bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-200"
              >
                <option value="newest">Newest</option>
                <option value="rating_desc">Top Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-10">
        {isError ? (
          <div className="max-w-md mx-auto py-14 px-6 text-center bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 flex flex-col items-center gap-4">
            <AlertCircle className="w-10 h-10 text-red-500" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Search could not be completed
            </h3>
            <Button onClick={() => refetch()} text="Try Again" />
          </div>
        ) : experiences.length > 0 ? (
          <div className="w-full grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {experiences.map(
              (
                {
                  title,
                  pic,
                  place,
                  price,
                  description,
                  category: cat,
                  duration,
                  averageRating,
                  reviewCount,
                  _id,
                }: {
                  title: string;
                  pic: string;
                  place: string;
                  price: number;
                  description: string;
                  category?: string;
                  duration?: string;
                  averageRating?: number;
                  reviewCount?: number;
                  _id: string;
                },
                i: number
              ) => (
                <Card
                  key={_id || i}
                  _id={_id}
                  title={title}
                  pic={pic}
                  place={place}
                  price={price}
                  category={cat}
                  duration={duration}
                  averageRating={averageRating}
                  reviewCount={reviewCount}
                  description={description}
                />
              )
            )}
          </div>
        ) : (
          <div className="max-w-lg mx-auto py-16 px-6 text-center bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Compass className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              No matching experiences
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-sm">
              We couldn't find any results for "{decodedQuery}". Try adjusting your filters or
              searching for another city.
            </p>
            <Button
              onClick={() => {
                setCategory("all");
                setMinPrice("");
                setMaxPrice("");
                navigate("/");
              }}
              text="Explore All Experiences"
              className="mt-2 px-6 py-3 font-semibold shadow-md shadow-amber-500/20"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
