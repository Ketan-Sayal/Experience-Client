import axios from "axios";
import { config } from "../config";

export interface VerifiedMediaItem {
  url: string;
  thumbnailUrl: string;
  title: string;
  source: string;
  attribution: string;
  license: string;
  sourceUrl: string;
  isExactMatch: boolean;
}

export interface NearbyPlaceItem {
  name: string;
  category: "attraction" | "dining" | "facility";
  subType: string;
  lat: number;
  lon: number;
  distanceMeters: number;
  source: string;
  sourceUrl: string;
}

export interface LocationMeta {
  verified: boolean;
  lat?: number | null;
  lon?: number | null;
  displayName: string;
  city: string;
  state: string;
  country: string;
  elevationMeters?: number | null;
  provider: string;
  osmUrl: string;
  googleMapsUrl: string;
  directionsUrl: string;
}

export interface ExperienceEnrichment {
  location: LocationMeta;
  media: VerifiedMediaItem[];
  nearby: NearbyPlaceItem[];
  model3d: {
    available: boolean;
    url: string;
    attribution: string;
  };
  summary: {
    description: string;
    sourceUrl: string;
  } | null;
  syncedAt: string;
}

export interface MapListingItem {
  _id: string;
  title: string;
  place: string;
  price: number;
  category?: string;
  pic: string;
  averageRating?: number;
  reviewCount?: number;
  location: LocationMeta;
}

const enrichmentMemCache = new Map<string, { ts: number; data: ExperienceEnrichment }>();
const ENRICHMENT_TTL_MS = 10 * 60 * 1000;

export function isValidHttpUrl(url?: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getCategoryFallbackLabel(category?: string): string {
  const map: Record<string, string> = {
    nature: "Generic Mountain & Trek Category Placeholder",
    water: "Generic Water & Coastal Category Placeholder",
    food: "Generic Culinary Category Placeholder",
    culture: "Generic Heritage & Culture Category Placeholder",
    adventure: "Generic Experience Category Placeholder",
  };
  return map[(category || "adventure").toLowerCase()] || "Generic Category Placeholder";
}

export async function fetchExperienceEnrichment(
  id: string,
  forceRefresh = false
): Promise<ExperienceEnrichment> {
  const cached = !forceRefresh ? enrichmentMemCache.get(id) : undefined;
  if (cached && Date.now() - cached.ts < ENRICHMENT_TTL_MS) {
    return cached.data;
  }

  const url = `${config.backendUrl}/api/v1/experiences/${id}/enrichment${
    forceRefresh ? "?refresh=true" : ""
  }`;
  const res = await axios.get(url, { timeout: 15000 });
  const data = res.data?.data as ExperienceEnrichment;
  enrichmentMemCache.set(id, { ts: Date.now(), data });
  return data;
}

export async function fetchVerifiedMapListings(): Promise<MapListingItem[]> {
  const res = await axios.get(`${config.backendUrl}/api/v1/experiences/map/locations`, {
    timeout: 15000,
  });
  return (res.data?.data?.listings || []) as MapListingItem[];
}
