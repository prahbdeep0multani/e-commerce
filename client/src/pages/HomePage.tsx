import { useQuery } from '@tanstack/react-query';
import { productsApi } from '../api/products.api';
import { categoriesApi } from '../api/categories.api';
import { ProductGrid } from '../components/product/ProductGrid';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShoppingBag,
  Truck,
  Shield,
  HeartHandshake,
  Sparkles,
  Tag,
} from 'lucide-react';
import { motion, type Variants } from 'framer-motion';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.55, ease: 'easeOut' },
  }),
};

const ticker = [
  'Free shipping over $50',
  '·',
  '30-day returns',
  '·',
  'New arrivals weekly',
  '·',
  'Secure checkout',
  '·',
  '10,000+ products',
  '·',
  'Trusted by 5K+ customers',
  '·',
];

export const HomePage = () => {
  const { data: featuredData, isLoading } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => productsApi.getFeatured().then((r) => r.data.data),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data.data),
  });

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* ── Hero ────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-hero-gradient animate-gradient text-white">
        {/* Decorative orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary-600/20 blur-3xl"
            animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.55, 0.3] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          />
          {/* Fine grain texture overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.04)_0%,_transparent_60%)]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-28 lg:py-40">
          <div className="max-w-2xl">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-1.5 text-sm text-amber-200 backdrop-blur-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              New arrivals this week
            </motion.div>

            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={1}
              className="text-5xl font-normal leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl"
            >
              Curated goods, <em className="not-italic text-gradient">effortlessly yours</em>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={2}
              className="mt-6 max-w-lg text-base leading-relaxed text-white/70"
            >
              From everyday essentials to statement pieces — discover a thoughtfully curated
              selection of products that elevate the way you live.
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={3}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link to="/products">
                <Button
                  size="lg"
                  variant="secondary"
                  className="font-semibold shadow-2xl shadow-black/20 bg-white text-stone-900 hover:bg-cream-100"
                >
                  <ShoppingBag className="h-5 w-5" /> Shop the collection
                </Button>
              </Link>
              <Link
                to="/products?featured=true"
                className="flex items-center gap-1.5 text-sm font-medium text-white/70 hover:text-white transition-colors"
              >
                Featured picks <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={4}
              className="mt-14 flex gap-10 border-t border-white/10 pt-8"
            >
              {[
                { value: '10K+', label: 'Products' },
                { value: '5K+', label: 'Happy customers' },
                { value: '4.9★', label: 'Average rating' },
              ].map(({ value, label }) => (
                <div key={label}>
                  <p className="text-2xl font-bold">{value}</p>
                  <p className="mt-0.5 text-xs text-white/50 uppercase tracking-wider">{label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0 60L1440 60L1440 20C1200 60 960 0 720 20C480 40 240 0 0 20L0 60Z"
              fill="#FAF7F2"
            />
          </svg>
        </div>
      </section>

      {/* ── Marquee ticker ───────────────────────────── */}
      <section className="overflow-hidden border-b border-cream-300 bg-white py-3">
        <motion.div
          className="flex gap-8 whitespace-nowrap"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        >
          {[...ticker, ...ticker].map((item, i) => (
            <span
              key={i}
              className={`text-xs font-medium uppercase tracking-widest ${item === '·' ? 'text-primary-400' : 'text-stone-400'}`}
            >
              {item}
            </span>
          ))}
        </motion.div>
      </section>

      {/* ── Trust badges ─────────────────────────────── */}
      <section className="bg-cream-100 py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                icon: Truck,
                title: 'Free shipping',
                desc: 'On all orders over $50',
                color: 'from-primary-500 to-primary-700',
              },
              {
                icon: Shield,
                title: 'Secure checkout',
                desc: '256-bit SSL encryption',
                color: 'from-forest-600 to-forest-800',
              },
              {
                icon: HeartHandshake,
                title: '30-day returns',
                desc: 'Hassle-free guarantee',
                color: 'from-amber-500 to-amber-700',
              },
            ].map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                custom={i}
                className="flex items-center gap-4 rounded-2xl border border-cream-300 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${color} shadow-md`}
                >
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-stone-900">{title}</p>
                  <p className="text-sm text-stone-500">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ───────────────────────────────── */}
      {categoriesData && categoriesData.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="mb-10"
          >
            <div className="flex items-center gap-2 mb-2">
              <Tag className="h-3.5 w-3.5 text-primary-500" />
              <p className="text-[10px] font-semibold uppercase tracking-widest text-primary-500">
                Browse
              </p>
            </div>
            <h2 className="text-4xl text-stone-900">Shop by category</h2>
          </motion.div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categoriesData.map((cat, i) => (
              <motion.div
                key={cat.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                custom={i}
              >
                <Link
                  to={`/products?categorySlug=${cat.slug}`}
                  className="group flex flex-col items-center gap-3 rounded-2xl border-2 border-cream-300 bg-white p-5 text-center hover:border-primary-300 hover:bg-primary-50 transition-all duration-250 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary-100/50"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary-100 to-primary-200 group-hover:from-primary-200 group-hover:to-primary-300 transition-all">
                    <ShoppingBag className="h-6 w-6 text-primary-600" />
                  </div>
                  <span className="text-xs font-semibold text-stone-600 group-hover:text-primary-700 transition-colors leading-tight">
                    {cat.name}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ── Featured Products ─────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 pb-24">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="mb-10 flex items-end justify-between"
        >
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-3.5 w-3.5 text-primary-500" />
              <p className="text-[10px] font-semibold uppercase tracking-widest text-primary-500">
                Handpicked
              </p>
            </div>
            <h2 className="text-4xl text-stone-900">Featured products</h2>
          </div>
          <Link
            to="/products"
            className="group flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
          >
            View all
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        <ProductGrid products={featuredData ?? []} isLoading={isLoading} />
      </section>

      {/* ── Bottom CTA band ───────────────────────────── */}
      <section className="bg-hero-gradient text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 flex flex-col items-center text-center gap-6">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-300 mb-3">
              Ready to explore?
            </p>
            <h2 className="text-4xl lg:text-5xl font-normal text-white mb-2">
              Something for everyone
            </h2>
            <p className="text-white/60 max-w-md mx-auto text-base">
              Browse our full catalogue and find exactly what you're looking for — or discover
              something you didn't know you needed.
            </p>
          </motion.div>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            custom={1}
          >
            <Link to="/products">
              <Button
                size="lg"
                variant="secondary"
                className="bg-white text-stone-900 hover:bg-cream-100 shadow-2xl shadow-black/20 font-semibold"
              >
                <ShoppingBag className="h-5 w-5" /> Browse all products
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
