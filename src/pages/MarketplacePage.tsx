import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Grid,
  List,
  MapPin,
  Search,
  Star,
  Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SafeImage } from '../components/common/SafeImage';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../services/apiClient';

export const MarketplacePage: React.FC<{ initialShowCategories?: boolean }> = ({
  initialShowCategories = false,
}) => {
  const { slug } = useParams<{ slug?: string }>();
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(slug || searchParams.get('category') || '');
  const [province, setProvince] = useState(searchParams.get('province') || '');
  const [district, setDistrict] = useState(searchParams.get('district') || '');
  const [workType, setWorkType] = useState(searchParams.get('workType') || '');
  const [availability, setAvailability] = useState(searchParams.get('availability') || '');
  const [experience, setExperience] = useState(searchParams.get('experience') || '');
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get('verifiedOnly') === 'true');
  const [womenOnly, setWomenOnly] = useState(searchParams.get('womenOnly') === 'true');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState<'recent' | 'experience' | 'views'>('recent');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    setCategory(slug || searchParams.get('category') || '');
    setWomenOnly(searchParams.get('womenOnly') === 'true');
  }, [slug, searchParams]);

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<{ categories: any[] }>('/api/marketplace/categories'),
  });

  const { data: locationsData } = useQuery({
    queryKey: ['locations'],
    queryFn: () => apiRequest<{ provinces: string[]; districts: any[] }>('/api/marketplace/locations'),
  });

  const { data: savedData } = useQuery({
    queryKey: ['saved-items', user?.id],
    enabled: Boolean(user),
    queryFn: () => apiRequest<{ items: Array<{ itemType: string; itemId: string }> }>('/api/customer/saved'),
  });

  useEffect(() => {
    if (savedData?.items) {
      setSavedIds(savedData.items.filter((i) => i.itemType === 'WORKER').map((i) => i.itemId));
    }
  }, [savedData]);

  const { data: workersData, isLoading, isError } = useQuery({
    queryKey: [
      'marketplace-workers',
      q,
      category,
      province,
      district,
      workType,
      availability,
      experience,
      verifiedOnly,
      womenOnly,
      maxPrice,
      sort,
      page,
    ],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(page), limit: '9', sort });
      if (q) qs.set('q', q);
      if (category) qs.set('category', category);
      if (province) qs.set('province', province);
      if (district) qs.set('district', district);
      if (workType) qs.set('workType', workType);
      if (availability) qs.set('availability', availability);
      if (experience) qs.set('experience', experience);
      if (verifiedOnly) qs.set('verifiedOnly', 'true');
      if (womenOnly) qs.set('womenOnly', 'true');
      if (maxPrice) qs.set('maxPrice', maxPrice);
      return apiRequest<{ items: any[]; pagination: { page: number; totalPages: number; total: number } }>(
        `/api/marketplace/workers?${qs.toString()}`,
      );
    },
  });

  const toggleSaveWorker = async (workerId: string) => {
    if (!user) return;
    const res = await apiRequest<{ saved: boolean }>('/api/customer/saved', {
      method: 'POST',
      body: JSON.stringify({ itemType: 'WORKER', itemId: workerId }),
    });
    setSavedIds((prev) =>
      res.saved ? [...prev, workerId] : prev.filter((id) => id !== workerId),
    );
  };

  const resetFilters = () => {
    setQ('');
    setCategory('');
    setProvince('');
    setDistrict('');
    setWorkType('');
    setAvailability('');
    setExperience('');
    setVerifiedOnly(false);
    setWomenOnly(false);
    setMaxPrice('');
    setPage(1);
    setSearchParams({});
  };

  const categories = categoriesData?.categories || [];
  const activeCategoryObj = categories.find((c) => c.slug === category);
  const provinces = locationsData?.provinces || [];
  const districts = (locationsData?.districts || []).filter(
    (d) => !province || d.province === province,
  );
  const workers = workersData?.items || [];
  const pagination = workersData?.pagination || { page: 1, totalPages: 1, total: 0 };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#24152F]/10 pb-6">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
            {activeCategoryObj ? 'SKILL UNIVERSE' : 'TALENT DIRECTORY'}
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#24152F] mt-1">
            {activeCategoryObj
              ? lang === 'ur'
                ? activeCategoryObj.nameUr
                : activeCategoryObj.nameEn
              : initialShowCategories
              ? t.sections.categoriesTitle
              : 'Find Local Talent & Services'}
          </h1>
          <p className="text-sm text-[#5A5363] mt-1 max-w-2xl">
            {activeCategoryObj
              ? activeCategoryObj.description
              : 'Search registered artisans, technicians, educators, and digital specialists by skill, district, experience, or availability.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center border border-[#24152F]/12 rounded-xl bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid layout"
              className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-[#24152F] text-white' : 'text-[#5A5363]'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List layout"
              className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-[#24152F] text-white' : 'text-[#5A5363]'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Category quick selector strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => {
            setCategory('');
            setPage(1);
          }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
            category === ''
              ? 'bg-[#24152F] text-white border-[#24152F]'
              : 'bg-white text-[#211D27] border-[#24152F]/12 hover:border-[#352044]/40'
          }`}
        >
          {t.common.allCategories}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setCategory(cat.slug);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
              category === cat.slug
                ? 'bg-[#24152F] text-white border-[#24152F]'
                : 'bg-white text-[#211D27] border-[#24152F]/12 hover:border-[#352044]/40'
            }`}
          >
            {lang === 'ur' ? cat.nameUr : cat.nameEn}
          </button>
        ))}
      </div>

      {/* Search & Multi-filter Bar */}
      <div className="rounded-3xl border border-[#24152F]/10 bg-white p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-[#5A5363] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder={t.common.searchPlaceholder}
            className="w-full rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] pl-10 pr-3 py-2.5 text-sm text-[#211D27]"
          />
        </div>

        <select
          aria-label="Filter by province"
          value={province}
          onChange={(e) => {
            setProvince(e.target.value);
            setDistrict('');
            setPage(1);
          }}
          className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#211D27]"
        >
          <option value="">All Provinces</option>
          {provinces.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select
          aria-label="Filter by district"
          value={district}
          onChange={(e) => {
            setDistrict(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#211D27]"
        >
          <option value="">{t.common.allDistricts}</option>
          {districts.map((d) => (
            <option key={d.name} value={d.name}>{d.name}</option>
          ))}
        </select>

        <select
          aria-label="Filter by work mode"
          value={workType}
          onChange={(e) => {
            setWorkType(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#211D27]"
        >
          <option value="">All Work Modes</option>
          <option value="HOME_BASED">Home-Based</option>
          <option value="ON_SITE">On-Site</option>
          <option value="REMOTE">Remote</option>
          <option value="HYBRID">Hybrid</option>
        </select>

        <select
          aria-label="Sort results"
          value={sort}
          onChange={(e) => setSort(e.target.value as 'recent' | 'experience' | 'views')}
          className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#211D27]"
        >
          <option value="recent">Newest Profiles</option>
          <option value="experience">Most Experience</option>
          <option value="views">Most Viewed</option>
        </select>

        <div className="sm:col-span-2 lg:col-span-6 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#24152F]/8">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => {
                  setVerifiedOnly(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-[#24152F]/20 text-[#FF705E]"
              />
              <span>Verified Only</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={womenOnly}
                onChange={(e) => {
                  setWomenOnly(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-[#24152F]/20 text-[#FF705E]"
              />
              <span>Women-Safe Discovery</span>
            </label>
            <select
              aria-label="Experience filter"
              value={experience}
              onChange={(e) => {
                setExperience(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-[#24152F]/12 bg-[#FAF8F5] px-2.5 py-1.5 text-xs"
            >
              <option value="">All Experience</option>
              <option value="ENTRY">Under 2 Years</option>
              <option value="INTERMEDIATE">2 – 5 Years</option>
              <option value="EXPERIENCED">5+ Years</option>
            </select>
            <select
              aria-label="Availability filter"
              value={availability}
              onChange={(e) => {
                setAvailability(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-[#24152F]/12 bg-[#FAF8F5] px-2.5 py-1.5 text-xs"
            >
              <option value="">Any Availability</option>
              <option value="AVAILABLE">Available Now</option>
              <option value="PART_TIME">Part-Time</option>
              <option value="BUSY">Currently Booked</option>
            </select>
            <input
              type="number"
              min={0}
              placeholder="Max Price (PKR)"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              className="w-36 rounded-lg border border-[#24152F]/12 bg-[#FAF8F5] px-2.5 py-1.5 text-xs"
            />
          </div>

          <div className="flex items-center gap-3 text-xs text-[#5A5363]">
            <span className="font-mono-num">{pagination.total} profiles found</span>
            <button
              type="button"
              onClick={resetFilters}
              className="font-bold text-[#FF705E] hover:underline"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Grid / List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 rounded-3xl border border-[#24152F]/10 bg-white animate-pulse" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-3xl border border-[#FF705E]/40 bg-white p-8 text-center text-sm text-[#FF705E]">
          Could not load profiles right now. Please check your connection and try again.
        </div>
      ) : workers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#24152F]/20 bg-white p-12 text-center space-y-4 max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-[#DCD2F3]/45 text-[#24152F] flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-2xl text-[#24152F]">{t.emptyStates.talentTitle}</h2>
          <p className="text-sm text-[#5A5363] leading-relaxed">{t.emptyStates.talentBody}</p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/register?role=WORKER"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF705E] px-5 py-3 text-xs font-bold text-white hover:bg-[#ff5a45]"
            >
              {t.common.joinAsWorker} <ArrowUpRight className="w-4 h-4" />
            </Link>
            {(q || category || district || workType || availability || experience) && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-[#24152F]/15 px-5 py-3 text-xs font-bold text-[#24152F]"
              >
                Clear All Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          }
        >
          {workers.map((w) => {
            const isSaved = savedIds.includes(w.id);
            return (
              <article
                key={w.id}
                data-cursor="card"
                className={`rounded-3xl border border-[#24152F]/10 bg-white overflow-hidden flex hover:shadow-xl hover:shadow-[#24152F]/8 transition-all ${
                  viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col justify-between'
                }`}
              >
                <div className={viewMode === 'list' ? 'sm:w-56 shrink-0 bg-[#FAF8F5]' : 'h-48 bg-[#FAF8F5]'}>
                  <SafeImage
                    src={w.avatarUrl}
                    alt={w.fullName}
                    className="w-full h-full object-cover"
                    fallbackLabel={w.district}
                  />
                </div>
                <div className="flex-1 p-6 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#5A5363]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#FF705E]" aria-hidden="true" />
                        {w.district}, {w.province}
                      </span>
                      <div className="flex items-center gap-2">
                        {w.isVerified && (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#24152F]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#A9DCC9]" aria-hidden="true" />
                            Verified
                          </span>
                        )}
                        {user && (
                          <button
                            type="button"
                            onClick={() => toggleSaveWorker(w.id)}
                            aria-label={isSaved ? 'Remove from saved talent' : 'Save talent'}
                            className={`p-1 rounded ${isSaved ? 'text-[#FF705E]' : 'text-[#5A5363] hover:text-[#24152F]'}`}
                          >
                            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                          </button>
                        )}
                      </div>
                    </div>

                    <h2 className="font-display text-lg font-bold text-[#24152F]">{w.fullName}</h2>
                    <p className="text-xs font-semibold text-[#352044]">{w.headline}</p>
                    <p className="text-xs text-[#5A5363] line-clamp-2">{w.bio}</p>

                    <div className="text-[11px] font-mono-num text-[#5A5363] pt-1">
                      {w.yearsExperience} yrs exp · {w.workType.replace(/_/g, ' ')} · {w.availabilityStatus}
                      {w.services?.[0]?.priceMin ? ` · From PKR ${w.services[0].priceMin.toLocaleString()}` : ''}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#24152F]/8 flex items-center justify-between gap-3">
                    {w.averageRating !== null ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#211D27]">
                        <Star className="w-3.5 h-3.5 text-[#FFCA70] fill-current" />
                        <span className="font-mono-num">{w.averageRating}</span>
                        <span className="text-[#5A5363] font-normal">({w.reviewCount})</span>
                      </span>
                    ) : (
                      <span className="text-xs text-[#5A5363]">No reviews yet</span>
                    )}

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/talent/${w.id}`}
                        className="rounded-xl border border-[#24152F]/15 px-3 py-1.5 text-xs font-semibold text-[#24152F] hover:bg-[#FAF8F5]"
                      >
                        {t.common.viewProfile}
                      </Link>
                      <Link
                        to={`/talent/${w.id}?action=request`}
                        className="rounded-xl bg-[#24152F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#352044]"
                      >
                        {t.common.contactWorker}
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-xl border border-[#24152F]/15 bg-white px-4 py-2 text-xs font-semibold disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs font-mono-num text-[#5A5363]">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-xl border border-[#24152F]/15 bg-white px-4 py-2 text-xs font-semibold disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
