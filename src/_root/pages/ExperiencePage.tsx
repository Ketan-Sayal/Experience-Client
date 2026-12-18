import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Cookies from "js-cookie";
import type { AxiosError } from "axios";
import Button from "../../components/Button";
import BottomBar from "../../components/BottomBar";
import Card from "../../components/Card";
import TextArea from "../../components/TextArea";
import ListingImage from "../../components/ListingImage";
import InteractiveMap, { type MapMarker } from "../../components/InteractiveMap";
import {
  AddReviewMutation,
  GetExperienceById,
  GetExperienceEnrichment,
  GetExperienceReviews,
  GetRelatedExperiences,
  RecordViewMutation,
  ToggleSavedMutation,
} from "../../utils/react-queries/queries/query-mutations";
import ExperiencePageSkeleton from "../../components/ExperiencePageSkeleton";
import { useAppSelector } from "../../hooks/useRootState";
import { useAppDispatch } from "../../hooks/useAppDispatch";
import { decrease, increase } from "../../features/quantitySlice";
import { setSubTotal } from "../../features/subTotalSlice";
import { setDate } from "../../features/dateSlice";
import { setTime } from "../../features/timeSlice";
import { setExperience } from "../../features/experienceSlice";
import { setSavedIds } from "../../features/authSlice";
import { toast } from "sonner";
import type {
  NearbyPlaceItem,
  VerifiedMediaItem,
} from "../../services/placeMediaService";
import {
  ArrowLeft,
  MapPin,
  Users,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  CalendarCheck,
  AlertCircle,
  Heart,
  Star,
  MessageSquare,
  ExternalLink,
  Navigation,
  Utensils,
  Landmark,
  Building2,
  Ticket,
  Box,
  Camera,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

const RealModel3DViewer = lazy(() =>
  import("../../components/3d/RealModel3DViewer").then((m) => ({
    default: m.RealModel3DViewer,
  }))
);

const SERVICE_FEE = 59;

interface ReviewItem {
  _id: string;
  user?: { _id: string; username: string };
  rating: number;
  comment: string;
  verifiedBooking: boolean;
  createdAt: string;
}

const ExperiencePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { data: experienceData, isLoading, isError, refetch } = GetExperienceById(id || "");
  const { data: enrichment, isLoading: isLoadingEnrichment } = GetExperienceEnrichment(id || "");
  const { data: reviewsData } = GetExperienceReviews(id || "");
  const { data: relatedData } = GetRelatedExperiences(id || "");

  const { mutateAsync: toggleSaved, isPending: isSavingWishlist } = ToggleSavedMutation();
  const { mutate: recordView } = RecordViewMutation();
  const { mutateAsync: submitReview, isPending: isSubmittingReview } = AddReviewMutation();

  const quantity = useAppSelector((state) => state.quantity);
  const subtotal = useAppSelector((state) => state.subTotal);
  const date = useAppSelector((state) => state.date);
  const time = useAppSelector((state) => state.time);
  const user = useAppSelector((state) => state.auth).value;

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [nearbyTab, setNearbyTab] = useState<"all" | "attraction" | "dining" | "facility">("all");
  const [visualMode, setVisualMode] = useState<"map" | "pass3d" | "model3d">("map");
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [reviewRatingFilter, setReviewRatingFilter] = useState<"all" | 5 | 4 | 3 | 2 | 1>("all");
  const [reviewVerifiedOnly, setReviewVerifiedOnly] = useState(false);
  const [reviewWithCommentsOnly, setReviewWithCommentsOnly] = useState(false);
  const [reviewSearch, setReviewSearch] = useState("");
  const [reviewSort, setReviewSort] = useState<"newest" | "oldest" | "highest" | "lowest">("newest");

  const exp = experienceData?.experience;
  const basePrice = Number(exp?.price) || 0;
  const maxGuests = Number(exp?.maxGuests) || 10;
  const token = Cookies.get("auth-booklit-token") || "";
  const isSaved = Boolean(exp?._id && user.savedExperiences?.includes(exp._id));

  const setDateFn = (d: string | null) => {
    dispatch(setDate(d));
  };
  const setTimeFn = (t: string) => {
    dispatch(setTime(t));
  };

  useEffect(() => {
    if (basePrice >= 0 && exp) {
      dispatch(setSubTotal(basePrice * quantity.value));
    }
  }, [basePrice, quantity.value, exp, dispatch]);

  useEffect(() => {
    setActiveImageIdx(0);
    setVisualMode("map");
    setReviewRatingFilter("all");
    setReviewVerifiedOnly(false);
    setReviewWithCommentsOnly(false);
    setReviewSearch("");
    setReviewSort("newest");
    if (id && token && user._id) {
      recordView({ token, experienceId: id });
    }
  }, [id, token, user._id, recordView]);

  const mediaItems: VerifiedMediaItem[] = useMemo(() => {
    if (!exp) return [];
    if (enrichment?.media?.length) {
      return enrichment.media;
    }
    const fallbackItems: VerifiedMediaItem[] = [];
    if (exp.pic) {
      fallbackItems.push({
        url: exp.pic,
        thumbnailUrl: exp.pic,
        title: exp.title,
        source: "Listing Database",
        attribution: "Provided by experience host",
        license: "Host Listing Asset",
        sourceUrl: "",
        isExactMatch: true,
      });
    }
    for (const gUrl of exp.gallery || []) {
      if (gUrl && gUrl !== exp.pic) {
        fallbackItems.push({
          url: gUrl,
          thumbnailUrl: gUrl,
          title: exp.title,
          source: "Listing Gallery",
          attribution: "Provided by experience host",
          license: "Host Listing Asset",
          sourceUrl: "",
          isExactMatch: true,
        });
      }
    }
    return fallbackItems;
  }, [exp, enrichment]);

  const locationMeta = enrichment?.location;
  const nearbyPlaces: NearbyPlaceItem[] = useMemo(
    () => enrichment?.nearby || [],
    [enrichment]
  );
  const filteredNearby = useMemo(
    () =>
      nearbyTab === "all"
        ? nearbyPlaces
        : nearbyPlaces.filter((n) => n.category === nearbyTab),
    [nearbyPlaces, nearbyTab]
  );

  const mapMarkers: MapMarker[] = useMemo(() => {
    const list: MapMarker[] = [];
    if (
      locationMeta?.verified &&
      typeof locationMeta.lat === "number" &&
      typeof locationMeta.lon === "number"
    ) {
      list.push({
        id: "primary-listing",
        lat: locationMeta.lat,
        lon: locationMeta.lon,
        label: exp?.title || exp?.place || "Experience Location",
        sublabel: locationMeta.displayName || exp?.place,
        type: "primary",
        href: locationMeta.osmUrl,
      });
      for (const n of filteredNearby) {
        list.push({
          id: `nearby-${n.name}-${n.lat}`,
          lat: n.lat,
          lon: n.lon,
          label: n.name,
          sublabel: `${n.subType} • ${n.distanceMeters}m away (${n.source})`,
          type: n.category,
          href: n.sourceUrl,
        });
      }
    }
    return list;
  }, [locationMeta, filteredNearby, exp]);

  const reviews: ReviewItem[] = useMemo(
    () => (Array.isArray(reviewsData?.reviews) ? reviewsData.reviews : []),
    [reviewsData]
  );

  const reviewFilterStats = useMemo(() => {
    const byRating: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let verifiedCount = 0;
    let withCommentsCount = 0;
    for (const rev of reviews) {
      const bucket = Math.min(5, Math.max(1, Math.round(Number(rev.rating) || 5)));
      byRating[bucket] = (byRating[bucket] || 0) + 1;
      if (rev.verifiedBooking) verifiedCount += 1;
      if (typeof rev.comment === "string" && rev.comment.trim().length > 0) withCommentsCount += 1;
    }
    return { byRating, verifiedCount, withCommentsCount };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const query = reviewSearch.trim().toLowerCase();
    const filtered = reviews.filter((rev) => {
      if (reviewRatingFilter !== "all" && Math.round(rev.rating) !== reviewRatingFilter) {
        return false;
      }
      if (reviewVerifiedOnly && !rev.verifiedBooking) {
        return false;
      }
      if (reviewWithCommentsOnly && !(rev.comment && rev.comment.trim().length > 0)) {
        return false;
      }
      if (query) {
        const text = `${rev.comment || ""} ${rev.user?.username || "guest"}`.toLowerCase();
        if (!text.includes(query)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const tA = new Date(a.createdAt).getTime();
      const tB = new Date(b.createdAt).getTime();
      if (reviewSort === "oldest") return tA - tB;
      if (reviewSort === "highest") return b.rating - a.rating || tB - tA;
      if (reviewSort === "lowest") return a.rating - b.rating || tB - tA;
      return tB - tA;
    });
  }, [
    reviews,
    reviewRatingFilter,
    reviewVerifiedOnly,
    reviewWithCommentsOnly,
    reviewSearch,
    reviewSort,
  ]);

  const hasActiveReviewFilters =
    reviewRatingFilter !== "all" ||
    reviewVerifiedOnly ||
    reviewWithCommentsOnly ||
    reviewSearch.trim().length > 0 ||
    reviewSort !== "newest";

  const clearReviewFilters = () => {
    setReviewRatingFilter("all");
    setReviewVerifiedOnly(false);
    setReviewWithCommentsOnly(false);
    setReviewSearch("");
    setReviewSort("newest");
  };

  if (isLoading) {
    return <ExperiencePageSkeleton />;
  }

  if (isError || !exp) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-950 dark:text-white">
          Experience Unavailable
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md">
          We couldn't load this experience. It may have been removed or there was a network issue.
        </p>
        <div className="flex items-center gap-3">
          <Button variant="outline" text="Retry" onClick={() => refetch()} />
          <Button text="Back to Explore" onClick={() => navigate("/")} />
        </div>
      </div>
    );
  }

  const activeMedia = mediaItems[activeImageIdx] || mediaItems[0];
  const hasRealModel3d = Boolean(enrichment?.model3d?.available && enrichment.model3d.url);
  const averageRating: number = reviewsData?.averageRating ?? exp.averageRating ?? 0;
  const reviewCount: number = reviewsData?.reviewCount ?? exp.reviewCount ?? 0;
  const relatedExperiences = relatedData?.experiences || [];

  const handleToggleWishlist = async () => {
    if (!token || !user._id) {
      toast.info("Please sign in to save this experience");
      navigate("/login");
      return;
    }
    try {
      const res = await toggleSaved({ token, experienceId: exp._id });
      if (Array.isArray(res?.savedExperiences)) {
        dispatch(setSavedIds(res.savedExperiences.map((sid: string) => String(sid))));
      }
      toast.success(res?.saved ? "Saved to wishlist" : "Removed from wishlist");
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Could not update wishlist");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !user._id) {
      toast.info("Please sign in to leave a review");
      navigate("/login");
      return;
    }
    try {
      await submitReview({
        token,
        experienceId: exp._id,
        rating: ratingInput,
        comment: commentInput.trim(),
      });
      setCommentInput("");
      toast.success("Thank you! Your review has been published.");
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Could not submit review");
    }
  };

  const handleIncrease = () => {
    if (!date.value || !time.value) {
      toast.error("Please select a date and time slot first");
      return;
    }
    if (quantity.value >= maxGuests) {
      toast.info(`Maximum ${maxGuests} guests allowed per booking`);
      return;
    }
    dispatch(increase());
  };

  const handleDecrease = () => {
    if (!date.value || !time.value) {
      toast.error("Please select a date and time slot first");
      return;
    }
    if (quantity.value <= 1) {
      toast.info("Minimum 1 participant required");
      return;
    }
    dispatch(decrease());
  };

  const hasAvailableSlots = (exp.bookingsData || []).some(
    (slot: { timings?: string[] }) => Array.isArray(slot.timings) && slot.timings.length > 0
  );
  const isBookingReady = Boolean(date.value && time.value);
  const computedSub = basePrice * quantity.value;
  const calculatedTotal = computedSub + SERVICE_FEE;

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/50 pb-16">
      {/* Top Breadcrumb Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-3">
        <button
          onClick={() => {
            setDateFn(null);
            setTimeFn("");
            navigate("/");
          }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200/80 dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Experiences</span>
        </button>

        <div className="flex items-center gap-3">
          {exp?.place && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
              <MapPin className="w-3.5 h-3.5 text-amber-500" />
              <span>
                {locationMeta?.city && locationMeta?.country
                  ? `${locationMeta.city}, ${locationMeta.country}`
                  : exp.place}
              </span>
            </div>
          )}

          <button
            type="button"
            disabled={isSavingWishlist}
            onClick={handleToggleWishlist}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
              isSaved
                ? "bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400"
                : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:border-rose-400"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? "fill-rose-500 text-rose-500" : ""}`} />
            <span>{isSaved ? "Saved" : "Save"}</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        {/* Verified Listing Photo Gallery */}
        <div className="flex flex-col gap-3">
          <div className="relative w-full h-[240px] sm:h-[360px] md:h-[460px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl bg-gray-900 border border-gray-200/50 dark:border-gray-800">
            <ListingImage
              src={activeMedia?.url || exp.pic}
              alt={activeMedia?.title || exp.title || "Experience"}
              category={exp.category}
              loading="eager"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />

            {/* Photo Source & Attribution Pill */}
            {activeMedia && (
              <div className="absolute top-3 right-3 sm:top-4 sm:right-4 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-white text-[10px] sm:text-[11px] flex items-center gap-1.5 max-w-[260px]">
                <Camera className="w-3 h-3 text-amber-400 flex-shrink-0" />
                <span className="truncate">
                  {activeMedia.source}
                  {activeMedia.attribution ? ` • ${activeMedia.attribution}` : ""}
                </span>
              </div>
            )}

            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 text-white">
              <div className="flex flex-col gap-1 sm:gap-1.5 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px] sm:text-xs tracking-wider uppercase w-fit">
                    <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    {exp.category || "Experience"}
                  </span>
                  {reviewCount > 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-xs font-semibold text-white">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      {averageRating.toFixed(1)} ({reviewCount})
                    </span>
                  )}
                </div>
                <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight drop-shadow-md leading-tight">
                  {exp?.title || "Experience"}
                </h1>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl border border-white/20 self-start sm:self-auto flex-shrink-0">
                <span className="text-[10px] sm:text-xs text-gray-300">from</span>
                <span className="text-lg sm:text-2xl font-black text-amber-400">₹{basePrice}</span>
                <span className="text-[10px] sm:text-xs text-gray-300">/ person</span>
              </div>
            </div>
          </div>

          {/* Real Photographs Thumbnail Strip with Attribution */}
          {mediaItems.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto thin-scrollbar pb-1">
              {mediaItems.map((item, idx) => (
                <button
                  key={`${item.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  title={`${item.title} (${item.source} - ${item.license})`}
                  className={`relative w-24 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 bg-gray-200 dark:bg-gray-800 ${
                    activeImageIdx === idx
                      ? "border-amber-500 shadow-md scale-[1.03]"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={item.thumbnailUrl || item.url}
                    alt={item.title || exp.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute bottom-0 inset-x-0 bg-black/65 text-[9px] text-white px-1 py-0.5 truncate">
                    {item.source}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Content 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 pt-6 sm:pt-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-8 flex flex-col gap-6 sm:gap-8">
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-gray-200/80 dark:border-gray-800 shadow-sm">
              <BottomBar
                experience={exp}
                date={date.value}
                time={time.value}
                setDate={setDateFn}
                setTime={setTimeFn}
              />
            </div>

            {/* Real Interactive Map, Nearby Places & Data-Driven 3D Pass/GLTF Viewer */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-950 dark:text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-amber-500" />
                    Verified Location, Directions & Preview
                  </h3>
                  <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400">
                    {locationMeta?.verified
                      ? `${locationMeta.displayName}${
                          typeof locationMeta.elevationMeters === "number"
                            ? ` • ${locationMeta.elevationMeters}m elevation`
                            : ""
                        }`
                      : exp.place}
                  </p>
                </div>

                {/* Mode Switcher: Real Map / 3D Digital Pass / Official GLB Model (only if provided) */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setVisualMode("map")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      visualMode === "map"
                        ? "bg-amber-500 text-slate-950 border-amber-500 shadow-sm"
                        : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Interactive Map</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVisualMode("pass3d")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      visualMode === "pass3d"
                        ? "bg-amber-500 text-slate-950 border-amber-500 shadow-sm"
                        : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    <span>3D Booking Pass</span>
                  </button>

                  {hasRealModel3d && (
                    <button
                      type="button"
                      onClick={() => setVisualMode("model3d")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        visualMode === "model3d"
                          ? "bg-amber-500 text-slate-950 border-amber-500 shadow-sm"
                          : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700"
                      }`}
                    >
                      <Box className="w-3.5 h-3.5" />
                      <span>3D Model</span>
                    </button>
                  )}
                </div>
              </div>

              {visualMode === "map" && (
                <>
                  {isLoadingEnrichment ? (
                    <div className="w-full h-72 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse flex items-center justify-center text-xs text-gray-500">
                      Resolving verified coordinates on OpenStreetMap...
                    </div>
                  ) : locationMeta?.verified &&
                    typeof locationMeta.lat === "number" &&
                    typeof locationMeta.lon === "number" ? (
                    <>
                      <InteractiveMap
                        centerLat={locationMeta.lat}
                        centerLon={locationMeta.lon}
                        initialZoom={14}
                        markers={mapMarkers}
                        heightClassName="h-72 sm:h-80"
                      />

                      {/* Coordinates & Directions Action Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300 font-mono">
                          <span className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                            {locationMeta.lat.toFixed(5)}°, {locationMeta.lon.toFixed(5)}°
                          </span>
                          <span className="text-[11px] font-sans text-gray-500">
                            via {locationMeta.provider}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          {locationMeta.directionsUrl && (
                            <a
                              href={locationMeta.directionsUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold hover:bg-amber-600 transition-colors"
                            >
                              <Navigation className="w-3.5 h-3.5" />
                              <span>Get Directions</span>
                            </a>
                          )}
                          {locationMeta.osmUrl && (
                            <a
                              href={locationMeta.osmUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold hover:underline"
                            >
                              <span>OpenStreetMap</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Real Nearby Landmarks, Dining & Facilities */}
                      {nearbyPlaces.length > 0 && (
                        <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-col gap-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white">
                              Verified Nearby Places ({filteredNearby.length})
                            </h4>
                            <div className="flex items-center gap-1.5">
                              {[
                                { id: "all" as const, label: "All" },
                                { id: "attraction" as const, label: "Attractions" },
                                { id: "dining" as const, label: "Dining" },
                                { id: "facility" as const, label: "Facilities" },
                              ].map((tab) => (
                                <button
                                  key={tab.id}
                                  type="button"
                                  onClick={() => setNearbyTab(tab.id)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                                    nearbyTab === tab.id
                                      ? "bg-amber-500 text-slate-950"
                                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"
                                  }`}
                                >
                                  {tab.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto thin-scrollbar pr-1">
                            {filteredNearby.map((place) => (
                              <a
                                key={`${place.name}-${place.lat}`}
                                href={place.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200/70 dark:border-gray-700/70 hover:border-amber-400 transition-colors flex items-center justify-between gap-2"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div
                                    className={`p-1.5 rounded-lg flex-shrink-0 ${
                                      place.category === "dining"
                                        ? "bg-emerald-500/10 text-emerald-500"
                                        : place.category === "facility"
                                        ? "bg-purple-500/10 text-purple-500"
                                        : "bg-sky-500/10 text-sky-500"
                                    }`}
                                  >
                                    {place.category === "dining" ? (
                                      <Utensils className="w-3.5 h-3.5" />
                                    ) : place.category === "facility" ? (
                                      <Building2 className="w-3.5 h-3.5" />
                                    ) : (
                                      <Landmark className="w-3.5 h-3.5" />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                                      {place.name}
                                    </p>
                                    <p className="text-[10px] text-gray-500 truncate">
                                      {place.subType} • {place.source}
                                    </p>
                                  </div>
                                </div>
                                <span className="text-[11px] font-mono font-semibold text-gray-500 flex-shrink-0">
                                  {place.distanceMeters >= 1000
                                    ? `${(place.distanceMeters / 1000).toFixed(1)}km`
                                    : `${place.distanceMeters}m`}
                                </span>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="p-6 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-dashed border-gray-300 dark:border-gray-700 text-center flex flex-col items-center gap-3">
                      <MapPin className="w-6 h-6 text-amber-500" />
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                        Exact map coordinates could not be verified automatically for "{exp.place}".
                      </p>
                      {locationMeta?.googleMapsUrl && (
                        <a
                          href={locationMeta.googleMapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                        >
                          <span>Search "{exp.place}" on Maps</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  )}
                </>
              )}

              {visualMode === "pass3d" && (
                <Suspense
                  fallback={
                    <div className="w-full h-72 rounded-2xl bg-gray-100 dark:bg-gray-800/60 animate-pulse flex items-center justify-center text-xs text-gray-500">
                      Loading 3D Digital Pass...
                    </div>
                  }
                >
                  <RealModel3DViewer
                    mode="bookingPass"
                    title={exp.title}
                    place={
                      locationMeta?.city && locationMeta?.country
                        ? `${locationMeta.city}, ${locationMeta.country}`
                        : exp.place
                    }
                    price={basePrice}
                    category={exp.category}
                    selectedDate={date.value}
                    selectedTime={time.value}
                  />
                </Suspense>
              )}

              {visualMode === "model3d" && hasRealModel3d && (
                <Suspense
                  fallback={
                    <div className="w-full h-72 rounded-2xl bg-gray-100 dark:bg-gray-800/60 animate-pulse flex items-center justify-center text-xs text-gray-500">
                      Loading verified GLB/GLTF model...
                    </div>
                  }
                >
                  <RealModel3DViewer
                    mode="gltf"
                    modelUrl={enrichment?.model3d?.url}
                    modelAttribution={enrichment?.model3d?.attribution}
                    title={exp.title}
                    place={exp.place}
                    price={basePrice}
                    category={exp.category}
                  />
                </Suspense>
              )}
            </div>

            {/* Experience Inclusions */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col gap-4">
              <h3 className="text-base sm:text-lg font-bold text-gray-950 dark:text-white">
                What's Included
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Certified professional local instructor</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>All necessary equipment & safety gear</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Refreshments & bottled water</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Digital high-res photos from the tour</span>
                </div>
              </div>
            </div>

            {/* Reviews & Ratings Section */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 dark:border-gray-800 pb-4">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-950 dark:text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-amber-500" />
                    Traveler Reviews & Ratings
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {reviewCount > 0
                      ? `${averageRating.toFixed(1)} average rating from ${reviewCount} review${
                          reviewCount > 1 ? "s" : ""
                        }`
                      : "Be the first traveler to review this experience"}
                  </p>
                </div>

                {reviewCount > 0 && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-sm">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span>{averageRating.toFixed(1)}</span>
                    <span className="text-xs font-normal text-gray-500">/ 5</span>
                  </div>
                )}
              </div>

              <form
                onSubmit={handleReviewSubmit}
                className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200/70 dark:border-gray-700/70 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    Rate your experience
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingInput(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= ratingInput
                              ? "text-amber-500 fill-amber-500"
                              : "text-gray-300 dark:text-gray-600"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <TextArea
                  rows={2}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Share highlights, guide quality, and tips for other travelers..."
                />

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    loading={isSubmittingReview}
                    loadingText="Submitting..."
                    text="Post Review"
                    padding="px-4 py-2"
                  />
                </div>
              </form>

              {reviews.length > 0 && (
                <div className="flex flex-col gap-4">
                  {/* Comments & Ratings Filter Bar */}
                  <div className="p-3.5 rounded-2xl bg-gray-50/80 dark:bg-gray-800/40 border border-gray-200/70 dark:border-gray-800 flex flex-col gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                      <div className="relative flex-1">
                        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={reviewSearch}
                          onChange={(e) => setReviewSearch(e.target.value)}
                          placeholder="Search comments or traveler name..."
                          aria-label="Search comments"
                          className="w-full pl-8 pr-8 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                        />
                        {reviewSearch && (
                          <button
                            type="button"
                            onClick={() => setReviewSearch("")}
                            aria-label="Clear comment search"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <select
                          value={reviewSort}
                          onChange={(e) =>
                            setReviewSort(
                              e.target.value as "newest" | "oldest" | "highest" | "lowest"
                            )
                          }
                          aria-label="Sort comments"
                          className="px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                        >
                          <option value="newest">Newest First</option>
                          <option value="oldest">Oldest First</option>
                          <option value="highest">Highest Rated</option>
                          <option value="lowest">Lowest Rated</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setReviewRatingFilter("all");
                          setReviewVerifiedOnly(false);
                          setReviewWithCommentsOnly(false);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          reviewRatingFilter === "all" &&
                          !reviewVerifiedOnly &&
                          !reviewWithCommentsOnly
                            ? "bg-amber-500 text-slate-950"
                            : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-amber-400"
                        }`}
                      >
                        All ({reviews.length})
                      </button>

                      <button
                        type="button"
                        onClick={() => setReviewVerifiedOnly((prev) => !prev)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          reviewVerifiedOnly
                            ? "bg-emerald-500 text-white"
                            : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-emerald-400"
                        }`}
                      >
                        Verified Guests ({reviewFilterStats.verifiedCount})
                      </button>

                      <button
                        type="button"
                        onClick={() => setReviewWithCommentsOnly((prev) => !prev)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          reviewWithCommentsOnly
                            ? "bg-amber-500 text-slate-950"
                            : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-amber-400"
                        }`}
                      >
                        With Comments ({reviewFilterStats.withCommentsCount})
                      </button>

                      {([5, 4, 3, 2, 1] as const).map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            setReviewRatingFilter((prev) => (prev === star ? "all" : star))
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                            reviewRatingFilter === star
                              ? "bg-amber-500 text-slate-950"
                              : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-amber-400"
                          }`}
                        >
                          <span>{star} ★</span>
                          <span className="opacity-75">
                            ({reviewFilterStats.byRating[star] || 0})
                          </span>
                        </button>
                      ))}

                      {hasActiveReviewFilters && (
                        <button
                          type="button"
                          onClick={clearReviewFilters}
                          className="ml-auto text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline px-1.5 py-1"
                        >
                          Clear Filters
                        </button>
                      )}
                    </div>

                    {hasActiveReviewFilters && (
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        Showing {filteredReviews.length} of {reviews.length} review
                        {reviews.length === 1 ? "" : "s"}
                      </p>
                    )}
                  </div>

                  {filteredReviews.length > 0 ? (
                    <div className="flex flex-col gap-3">
                      {filteredReviews.map((rev) => (
                        <div
                          key={rev._id}
                          className="p-4 rounded-2xl border border-gray-100 dark:border-gray-800 flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center justify-center uppercase">
                                {rev.user?.username?.charAt(0) || "G"}
                              </div>
                              <span className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white">
                                {rev.user?.username || "Guest"}
                              </span>
                              {rev.verifiedBooking && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold">
                                  Verified Guest
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                              <Star className="w-3.5 h-3.5 fill-amber-500" />
                              <span>{rev.rating}</span>
                            </div>
                          </div>
                          {rev.comment && (
                            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                              {rev.comment}
                            </p>
                          )}
                          <span className="text-[10px] text-gray-400">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 text-center flex flex-col items-center gap-2">
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                        No reviews match the selected filter criteria.
                      </p>
                      <button
                        type="button"
                        onClick={clearReviewFilters}
                        className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                      >
                        Reset Filters
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Sticky Booking Summary Card */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-gray-200 dark:border-gray-800 shadow-xl flex flex-col gap-5">
              <div className="flex items-baseline justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
                <div>
                  <span className="text-xs text-gray-500 block">Pricing</span>
                  <span className="text-2xl font-extrabold text-gray-950 dark:text-white">
                    ₹{basePrice}
                  </span>
                  <span className="text-xs text-gray-500"> / guest</span>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    hasAvailableSlots
                      ? "bg-green-500/10 text-green-600 dark:text-green-400"
                      : "bg-red-500/10 text-red-600 dark:text-red-400"
                  }`}
                >
                  {hasAvailableSlots ? "Available" : "Sold Out"}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-500" />
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Participants
                  </span>
                </div>

                <div className="flex items-center gap-3 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={handleDecrease}
                    aria-label="Decrease guests"
                    className="w-8 h-8 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600 shadow-sm transition-all"
                  >
                    -
                  </button>
                  <span className="text-sm font-bold w-4 text-center text-gray-900 dark:text-gray-100">
                    {quantity.value}
                  </span>
                  <button
                    type="button"
                    onClick={handleIncrease}
                    aria-label="Increase guests"
                    className="w-8 h-8 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600 shadow-sm transition-all"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200/70 dark:border-gray-700/60 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Date</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                    {date.value
                      ? new Date(date.value).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "Not selected"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Time Slot</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                    {time.value || "Not selected"}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 text-xs text-gray-600 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>
                    ₹{basePrice} × {quantity.value} {quantity.value > 1 ? "guests" : "guest"}
                  </span>
                  <span>₹{subtotal.value > 0 ? subtotal.value : computedSub}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes & Service fee</span>
                  <span>₹{SERVICE_FEE}</span>
                </div>
                <div className="h-px bg-gray-200 dark:bg-gray-800 my-1" />
                <div className="flex justify-between text-base font-bold text-gray-950 dark:text-white">
                  <span>Total Amount</span>
                  <span className="text-amber-500">₹{calculatedTotal}</span>
                </div>
              </div>

              <Button
                onClick={() => {
                  if (!isBookingReady) {
                    toast.error("Please pick your preferred date and time slot.");
                    return;
                  }
                  dispatch(setExperience(exp));
                  dispatch(setSubTotal(computedSub));
                  navigate(`/checkout/${exp?._id}`);
                }}
                disabled={!isBookingReady}
                className="w-full py-3.5 font-bold shadow-lg shadow-amber-500/20"
                text={isBookingReady ? "Confirm & Reserve" : "Select Date & Time"}
                startIcon={<CalendarCheck className="w-4 h-4" />}
              />

              <div className="pt-2 flex flex-col gap-2 text-[11px] text-gray-500 dark:text-gray-400 text-center">
                <div className="flex items-center justify-center gap-1.5 text-gray-700 dark:text-gray-300 font-medium">
                  <ShieldCheck className="w-4 h-4 text-green-500" />
                  <span>100% Risk-Free Booking Guarantee</span>
                </div>
                <p>Free cancellation & rescheduling on confirmed slots.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Experiences */}
        {relatedExperiences.length > 0 && (
          <section className="mt-12 pt-10 border-t border-gray-200/80 dark:border-gray-800">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-950 dark:text-white mb-6">
              Similar Experiences You Might Love
            </h2>
            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {relatedExperiences.map(
                (rel: {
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
                    key={`rel-${rel._id}`}
                    _id={rel._id}
                    title={rel.title}
                    pic={rel.pic}
                    place={rel.place}
                    price={rel.price}
                    category={rel.category}
                    duration={rel.duration}
                    averageRating={rel.averageRating}
                    reviewCount={rel.reviewCount}
                    description={rel.description}
                  />
                )
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ExperiencePage;
