import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { productsApi } from '../api/products.api';
import { categoriesApi } from '../api/categories.api';
import { ProductGrid } from '../components/product/ProductGrid';
import { Pagination } from '../components/ui/Pagination';
import { Search, SlidersHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';

export const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '');

  const page = Number(searchParams.get('page') ?? 1);
  const sort = searchParams.get('sort') ?? 'newest';
  const categorySlug = searchParams.get('categorySlug') ?? undefined;
  const search = searchParams.get('search') ?? undefined;

  const { data, isLoading } = useQuery({
    queryKey: ['products', { page, sort, categorySlug, search }],
    queryFn: () =>
      productsApi
        .getAll({ page, sort: sort as any, categorySlug, search })
        .then((r) => r.data.data),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data.data),
  });

  const setParam = (key: string, value: string | undefined) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete('page');
      return next;
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setParam('search', searchInput || undefined);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <p className="text-[10px] font-semibold uppercase tracking-widest text-primary-500 mb-1">
          Catalogue
        </p>
        <h1 className="text-4xl text-stone-900">All Products</h1>
      </motion.div>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* ── Sidebar ───────────────────────────────── */}
        <motion.aside
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="w-full lg:w-60 flex-shrink-0 space-y-6"
        >
          {/* Search */}
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search products…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full rounded-xl border border-cream-300 bg-white pl-9 pr-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none focus:border-primary-400 focus:ring-3 focus:ring-primary-500/15 transition-all"
            />
          </form>

          {/* Filter header */}
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-stone-400 pb-2 border-b border-cream-300">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-widest text-stone-500">
              Category
            </h3>
            <div className="space-y-0.5">
              <button
                onClick={() => setParam('categorySlug', undefined)}
                className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  !categorySlug
                    ? 'bg-primary-100 text-primary-700 font-semibold'
                    : 'text-stone-600 hover:bg-cream-200 hover:text-stone-900'
                }`}
              >
                All products
              </button>
              {categories?.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setParam('categorySlug', cat.slug)}
                  className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    categorySlug === cat.slug
                      ? 'bg-primary-100 text-primary-700 font-semibold'
                      : 'text-stone-600 hover:bg-cream-200 hover:text-stone-900'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Sort */}
          <div>
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-widest text-stone-500">
              Sort by
            </h3>
            <select
              value={sort}
              onChange={(e) => setParam('sort', e.target.value)}
              className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2.5 text-sm text-stone-700 outline-none focus:border-primary-400 focus:ring-3 focus:ring-primary-500/15 transition-all cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="name_asc">Name A–Z</option>
            </select>
          </div>
        </motion.aside>

        {/* ── Products ──────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="flex-1"
        >
          {data && (
            <p className="mb-5 text-sm text-stone-400">
              <span className="font-semibold text-stone-700">{data.total}</span> product
              {data.total !== 1 ? 's' : ''}
              {search && (
                <>
                  {' '}
                  matching <span className="italic">"{search}"</span>
                </>
              )}
            </p>
          )}
          <ProductGrid products={data?.products ?? []} isLoading={isLoading} />
          {data && data.totalPages > 1 && (
            <div className="mt-10 flex justify-center">
              <Pagination
                page={page}
                totalPages={data.totalPages}
                onPageChange={(p) =>
                  setSearchParams((prev) => {
                    const next = new URLSearchParams(prev);
                    next.set('page', String(p));
                    return next;
                  })
                }
              />
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
