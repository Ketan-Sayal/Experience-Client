import { useState } from "react";
import { Compass, Landmark, Mountain, Utensils, Waves, ImageOff } from "lucide-react";
import {
  getCategoryFallbackLabel,
  isValidHttpUrl,
} from "../services/placeMediaService";

interface ListingImageProps {
  src?: string | null;
  alt: string;
  category?: string;
  className?: string;
  loading?: "lazy" | "eager";
}

const CategoryIcon = ({ category }: { category?: string }) => {
  switch ((category || "").toLowerCase()) {
    case "nature":
      return <Mountain className="w-8 h-8 text-emerald-500" />;
    case "water":
      return <Waves className="w-8 h-8 text-sky-500" />;
    case "food":
      return <Utensils className="w-8 h-8 text-amber-500" />;
    case "culture":
      return <Landmark className="w-8 h-8 text-orange-500" />;
    default:
      return <Compass className="w-8 h-8 text-amber-500" />;
  }
};

/**
 * Displays a verified listing photograph.
 * If no valid image URL exists or loading fails, shows a clearly labeled generic category fallback
 * rather than substituting an unrelated photo.
 */
const ListingImage = ({
  src,
  alt,
  category = "adventure",
  className = "w-full h-full object-cover",
  loading = "lazy",
}: ListingImageProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const valid = isValidHttpUrl(src) && failedSrc !== src;

  if (!valid) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800/90 text-center p-4"
        role="img"
        aria-label={`${alt} (${getCategoryFallbackLabel(category)})`}
      >
        <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-sm">
          {src ? <ImageOff className="w-6 h-6 text-slate-400" /> : <CategoryIcon category={category} />}
        </div>
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 max-w-[200px]">
          {getCategoryFallbackLabel(category)}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src!}
      alt={alt}
      loading={loading}
      className={className}
      onError={() => setFailedSrc(src || null)}
    />
  );
};

export default ListingImage;
