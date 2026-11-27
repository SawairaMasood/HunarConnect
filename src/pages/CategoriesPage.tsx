import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Search, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../services/apiClient';
import { CategoryIcon, getCategoryAccent } from '../utils/categoryVisuals';

export const CategoriesPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const [filterQ, setFilterQ] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<{ categories: any[] }>('/api/marketplace/categories'),
  });

  const categories = (data?.categories || []).filter((c) => {
    if (!filterQ.trim()) return true;
    const q = filterQ.toLowerCase();
    return (
      c.nameEn.toLowerCase().includes(q) ||
      c.nameUr.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#24152F]/10 pb-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> {t.sections.categoriesEyebrow}
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[#24152F]">
            {t.sections.categoriesTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#5A5363]">{t.sections.categoriesSubtitle}</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#5A5363] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={filterQ}
            onChange={(e) => setFilterQ(e.target.value)}
            placeholder="Filter skill categories..."
            className="w-full rounded-xl border border-[#24152F]/15 bg-white pl-10 pr-4 py-2.5 text-sm min-h-[44px]"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-48 rounded-3xl bg-white border border-[#24152F]/10 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => {
            const accent = getCategoryAccent(cat.slug);
            return (
              <motion.button
                key={cat.id}
                type="button"
                data-cursor="card"
                whileHover={{ y: -4 }}
                onClick={() => navigate(`/categories/${cat.slug}`)}
                className="group text-left rounded-3xl border border-[#24152F]/10 bg-white p-6 hover:border-[#352044]/40 hover:shadow-xl hover:shadow-[#24152F]/6 transition-all flex flex-col justify-between space-y-5"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                      style={{ backgroundColor: `${accent}26`, color: '#24152F' }}
                    >
                      <CategoryIcon iconName={cat.iconName} className="w-5 h-5" />
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-[#24152F]/35 group-hover:text-[#FF705E] transition-colors" />
                  </div>
                  <h2 className="mt-5 font-display font-bold text-xl text-[#24152F]">
                    {lang === 'ur' ? cat.nameUr : cat.nameEn}
                  </h2>
                  <div className="text-xs text-[#5A5363] mt-0.5" dir={lang === 'ur' ? 'ltr' : 'rtl'}>
                    {lang === 'ur' ? cat.nameEn : cat.nameUr}
                  </div>
                  <p className="mt-3 text-xs text-[#5A5363] leading-relaxed">{cat.description}</p>
                </div>

                <div className="pt-3 border-t border-[#24152F]/8 flex items-center justify-between text-xs font-mono-num text-[#5A5363]">
                  <span>{cat._count?.services || 0} Services</span>
                  <span>{cat._count?.opportunities || 0} Opportunities</span>
                  <span>{cat._count?.trainings || 0} Courses</span>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
};
