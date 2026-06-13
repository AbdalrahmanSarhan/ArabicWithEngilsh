import { useState, useEffect } from 'react';

export interface TrainerResult {
  id: string;
  slug?: string | null;
  nameAr: string;
  nameEn?: string;
  headline?: string | null;
  avatarUrl?: string | null;
  brandColor?: string | null;
  teachingMethod?: string | null;
  city?: string | null;
  country?: string | null;
  rating?: number | null;
  ratingCount?: number | null;
  isFeatured?: boolean;
  isVerified?: boolean;
  categories?: string[];
  priceRange?: { min: number; max: number } | null;
  nextAvailable?: { date: string; startTime: string } | null;
}

export interface CenterResult {
  id: string;
  slug?: string | null;
  nameAr: string;
  nameEn?: string;
  tagline?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  brandColor?: string | null;
  city?: string | null;
  country?: string | null;
  rating?: number | null;
  isFeatured?: boolean;
  isVerified?: boolean;
  moneyModel: string;
  specialties?: string[] | null;
  courseCount?: number;
  trainerCount?: number;
  priceRange?: { min: number; max: number } | null;
}

export interface CategoryData {
  category: string;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
  icon: string;
  trainers: TrainerResult[];
  centers: CenterResult[];
}

// Single fetch hook reused by the overview + the two listing pages. Each page
// renders its own slice of the same payload.
export function useCategoryData(category: string) {
  const [data, setData] = useState<CategoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    fetch(`/api/marketplace/categories/${encodeURIComponent(category)}`)
      .then(r => {
        if (r.status === 404) { if (!cancelled) setNotFound(true); return null; }
        return r.ok ? r.json() : null;
      })
      .then(d => { if (!cancelled) setData(d); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [category]);

  return { data, loading, notFound };
}

type PriceRanged = { priceRange?: { min: number; max: number } | null };

export const minPrice = (r: PriceRanged) =>
  r.priceRange ? r.priceRange.min : Number.POSITIVE_INFINITY;

// Returns a predicate that keeps items overlapping the [priceMin, priceMax] band.
export function inPriceBand(priceMin: string, priceMax: string) {
  const pMin = Number(priceMin);
  const pMax = Number(priceMax);
  return (r: PriceRanged) => {
    if (!priceMin && !priceMax) return true;
    if (!r.priceRange) return false;
    if (priceMin && r.priceRange.max < pMin) return false;
    if (priceMax && r.priceRange.min > pMax) return false;
    return true;
  };
}

type Sortable = { rating?: number | null; isFeatured?: boolean } & PriceRanged;

export function makeSortFn(sort: string) {
  return <T extends Sortable>(a: T, b: T) => {
    switch (sort) {
      case 'price-asc': return minPrice(a) - minPrice(b);
      case 'price-desc': return (b.priceRange?.min || 0) - (a.priceRange?.min || 0);
      case 'rating':
      default:
        return (b.rating || 0) - (a.rating || 0) || (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    }
  };
}

export function formatNextAvailable(next?: { date: string; startTime: string } | null): string | null {
  if (!next) return null;
  try {
    const d = new Date(`${next.date}T00:00:00`);
    const day = d.toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' });
    return `${day} · ${next.startTime}`;
  } catch {
    return `${next.date} · ${next.startTime}`;
  }
}
