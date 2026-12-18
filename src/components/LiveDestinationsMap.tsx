import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, ArrowRight, Compass, Star } from "lucide-react";
import InteractiveMap, { type MapMarker } from "./InteractiveMap";
import ListingImage from "./ListingImage";
import { GetMapListings } from "../utils/react-queries/queries/query-mutations";
import type { MapListingItem } from "../services/placeMediaService";

/**
 * Data-driven Hero Destination Map & Listing Spotlight.
 * Displays actual bookable listings from the database at their verified OpenStreetMap coordinates.
 */
const LiveDestinationsMap = () => {
  const navigate = useNavigate();
  const { data: listings = [], isLoading } = GetMapListings();
  const [selectedId, setSelectedId] = useState<string>("");

  const verifiedListings = useMemo(
    () =>
      listings.filter(
        (item) =>
          item.location?.verified &&
          typeof item.location.lat === "number" &&
          typeof item.location.lon === "number"
      ),
    [listings]
  );

  const activeListing: MapListingItem | undefined = useMemo(() => {
    if (!verifiedListings.length) return undefined;
    return verifiedListings.find((l) => l._id === selectedId) || verifiedListings[0];
  }, [verifiedListings, selectedId]);

  const markers: MapMarker[] = useMemo(
    () =>
      verifiedListings.map((item) => ({
        id: item._id,
        lat: item.location.lat as number,
        lon: item.location.lon as number,
        label: item.title,
        sublabel: `${item.place} • ₹${item.price}`,
        type: activeListing?._id === item._id ? "primary" : "attraction",
      })),
    [verifiedListings, activeListing]
  );

  if (isLoading) {
    return (
      <div className="w-full h-full rounded-3xl bg-gray-100 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-800 animate-pulse flex flex-col items-center justify-center gap-2 p-6">
        <Compass className="w-8 h-8 text-amber-500/60 animate-spin" />
        <span className="text-xs text-gray-500">Loading verified destination map...</span>
      </div>
    );
  }

  if (!activeListing) {
    return (
      <div className="w-full h-full rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex flex-col items-center justify-center gap-3 p-6 text-center">
        <MapPin className="w-8 h-8 text-amber-500" />
        <p className="text-sm font-bold text-gray-900 dark:text-white">
          Verified Real-World Locations
        </p>
        <p className="text-xs text-gray-500 max-w-xs">
          Every BookIt listing is geocoded to its actual destination on OpenStreetMap.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full rounded-3xl bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 shadow-xl overflow-hidden flex flex-col">
      {/* Real Interactive OpenStreetMap Tile Viewport */}
      <div className="relative flex-1 min-h-[210px]">
        <InteractiveMap
          centerLat={activeListing.location.lat as number}
          centerLon={activeListing.location.lon as number}
          initialZoom={4}
          markers={markers}
          heightClassName="h-full min-h-[210px] rounded-none border-0"
          onMarkerSelect={(marker) => setSelectedId(marker.id)}
        />

        {/* Quick Destination Pills */}
        <div className="absolute top-2.5 left-2.5 right-12 z-20 flex items-center gap-1.5 overflow-x-auto thin-scrollbar">
          {verifiedListings.map((item) => (
            <button
              key={item._id}
              type="button"
              onClick={() => setSelectedId(item._id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap backdrop-blur-md border transition-all shadow-sm ${
                activeListing._id === item._id
                  ? "bg-amber-500 text-slate-950 border-amber-400"
                  : "bg-white/90 dark:bg-gray-900/90 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:border-amber-400"
              }`}
            >
              {item.location.city || item.place}
            </button>
          ))}
        </div>
      </div>

      {/* Active Real Listing Preview Strip */}
      <div
        onClick={() => navigate(`/experience/details/${activeListing._id}`)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            navigate(`/experience/details/${activeListing._id}`);
          }
        }}
        className="p-3.5 bg-white dark:bg-gray-900 border-t border-gray-200/80 dark:border-gray-800 flex items-center justify-between gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 border border-gray-200 dark:border-gray-700">
            <ListingImage
              src={activeListing.pic}
              alt={activeListing.title}
              category={activeListing.category}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400">
              <MapPin className="w-3 h-3 text-amber-500 flex-shrink-0" />
              <span className="truncate">
                {[activeListing.location.city, activeListing.location.country]
                  .filter(Boolean)
                  .join(", ") || activeListing.place}
              </span>
              {activeListing.reviewCount ? (
                <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold ml-1">
                  <Star className="w-3 h-3 fill-amber-500" />
                  {activeListing.averageRating?.toFixed(1)}
                </span>
              ) : null}
            </div>
            <h3 className="text-sm font-bold text-gray-950 dark:text-white truncate">
              {activeListing.title}
            </h3>
            <p className="text-[11px] font-mono text-gray-400">
              {(activeListing.location.lat as number).toFixed(4)}°,{" "}
              {(activeListing.location.lon as number).toFixed(4)}°
              {typeof activeListing.location.elevationMeters === "number"
                ? ` • ${activeListing.location.elevationMeters}m elev`
                : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end flex-shrink-0 gap-1">
          <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400">
            ₹{activeListing.price}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-700 dark:text-gray-300">
            Inspect <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </div>
  );
};

export default LiveDestinationsMap;
