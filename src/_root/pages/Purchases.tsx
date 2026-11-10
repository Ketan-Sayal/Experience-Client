import { GetUserPurchases } from "../../utils/react-queries/queries/query-mutations";
import SearchPageSkeleton from "../../components/SearchPageSkeleton";
import Cookies from "js-cookie";
import Card from "../../components/Card";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { ShoppingBag, Compass } from "lucide-react";
import Button from "../../components/Button";

const Purchases = () => {
  const token = Cookies.get("auth-booklit-token");
  const navigate = useNavigate();

  if (!token) {
    navigate("/login");
  }

  const { isLoading, data: experienceData, isError } = GetUserPurchases(token || "");

  if (isLoading) {
    return <SearchPageSkeleton />;
  }

  if (isError) {
    toast.error("Could not fetch purchases. Please check your connection.");
  }

  const experiences = experienceData?.experiences || [];

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/50 pb-20">
      
      {/* Purchases Header */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-8 border-b border-gray-200/80 dark:border-gray-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                <ShoppingBag className="w-5 h-5" />
              </span>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-950 dark:text-white tracking-tight">
                My Bookings & Purchases
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Manage your upcoming adventures, past tours, and active booking passes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-bold w-fit">
              {experiences.length} Total Bookings
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-10">
        {experiences.length > 0 ? (
          <div className="w-full grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {experiences.map(
              (
                {
                  title,
                  pic,
                  place,
                  price,
                  description,
                  _id,
                }: {
                  title: string;
                  pic: string;
                  place: string;
                  price: number;
                  description: string;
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
              No purchases found yet
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-sm">
              You haven't reserved any experiences yet. Browse our curated adventures and plan your next journey!
            </p>
            <Button
              onClick={() => navigate("/")}
              text="Explore Experiences"
              className="mt-2 px-6 py-3 font-semibold shadow-md shadow-amber-500/20"
              startIcon={<Compass className="w-4 h-4" />}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Purchases;
