import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi } from '../api/products.api';
import { cartApi } from '../api/cart.api';
import { useAuthStore } from '../store/auth.store';
import { useCartUIStore } from '../store/cart.store';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  ShoppingCart,
  ArrowLeft,
  Plus,
  Minus,
  Package,
  Shield,
  RotateCcw,
  ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DetailSkeleton = () => (
  <div className="mx-auto max-w-7xl px-4 py-8 animate-pulse">
    <div className="mb-8 flex gap-2">
      <div className="h-4 w-16 rounded-full bg-cream-300" />
      <div className="h-4 w-4 rounded-full bg-cream-200" />
      <div className="h-4 w-24 rounded-full bg-cream-300" />
    </div>
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
      <div className="space-y-3">
        <div className="aspect-square rounded-2xl bg-cream-200" />
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 w-16 rounded-xl bg-cream-200" />
          ))}
        </div>
      </div>
      <div className="space-y-5 pt-2">
        <div className="h-3 w-20 rounded-full bg-cream-200" />
        <div className="h-10 w-3/4 rounded-lg bg-cream-300" />
        <div className="h-9 w-36 rounded-lg bg-cream-200" />
        <div className="space-y-2">
          {[1, 0.9, 0.7].map((w, i) => (
            <div key={i} className={`h-4 rounded bg-cream-200`} style={{ width: `${w * 100}%` }} />
          ))}
        </div>
        <div className="h-14 rounded-xl bg-cream-200" />
      </div>
    </div>
  </div>
);

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.45, ease: 'easeOut' },
  }),
};

export const ProductDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { open: openCart } = useCartUIStore();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productsApi.getBySlug(slug!).then((r) => r.data.data),
    enabled: !!slug,
  });

  const { mutate: addToCart, isPending } = useMutation({
    mutationFn: () => cartApi.addItem(product!.id, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      openCart();
    },
  });

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    addToCart();
  };

  if (isLoading) return <DetailSkeleton />;
  if (!product)
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4 text-stone-400">
        <Package className="h-12 w-12" />
        <p className="text-lg font-medium">Product not found</p>
        <Link to="/products" className="text-sm text-primary-600 hover:underline">
          ← Back to products
        </Link>
      </div>
    );

  const isOnSale = product.comparePrice && Number(product.comparePrice) > Number(product.price);
  const discount = isOnSale
    ? Math.round((1 - Number(product.price) / Number(product.comparePrice)) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20">
      {/* Breadcrumb */}
      <motion.nav
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-8 flex items-center gap-1.5 text-xs text-stone-400"
      >
        <Link to="/" className="hover:text-stone-700 transition-colors">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link to="/products" className="hover:text-stone-700 transition-colors">
          Products
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link
          to={`/products?category=${product.category.slug}`}
          className="hover:text-stone-700 transition-colors"
        >
          {product.category.name}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-stone-600 truncate max-w-[180px]">{product.name}</span>
      </motion.nav>

      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 transition-colors group"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
        Back
      </button>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        {/* ── Images ─────────────────────────────────── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0}
          className="space-y-3"
        >
          {/* Main image */}
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream-100">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImage}
                src={product.images[activeImage]?.url}
                alt={product.images[activeImage]?.altText ?? product.name}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="h-full w-full object-cover"
              />
            </AnimatePresence>

            {isOnSale && (
              <div className="absolute top-4 left-4">
                <Badge variant="danger" className="text-sm font-bold px-3 py-1 shadow-md">
                  −{discount}% OFF
                </Badge>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <motion.button
                  key={img.id}
                  onClick={() => setActiveImage(i)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 ${
                    i === activeImage
                      ? 'border-primary-500 shadow-md shadow-primary-200/50'
                      : 'border-transparent opacity-60 hover:opacity-100 hover:border-cream-400'
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </motion.button>
              ))}
            </div>
          )}
        </motion.div>

        {/* ── Info ───────────────────────────────────── */}
        <div className="flex flex-col gap-5">
          <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1}>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary-500 mb-2">
              {product.category.name}
            </p>
            <h1 className="text-4xl leading-tight text-stone-900">{product.name}</h1>
            <p className="mt-1.5 text-sm text-stone-400 font-mono">SKU: {product.sku}</p>
          </motion.div>

          {/* Price */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={2}
            className="flex items-baseline gap-3"
          >
            <span className="text-4xl font-bold text-stone-900">
              ${Number(product.price).toFixed(2)}
            </span>
            {isOnSale && (
              <>
                <span className="text-xl text-stone-400 line-through">
                  ${Number(product.comparePrice).toFixed(2)}
                </span>
                <Badge variant="danger" className="text-sm">
                  Sale
                </Badge>
              </>
            )}
          </motion.div>

          {/* Stock status */}
          <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3}>
            {product.stock > 0 ? (
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-sm font-medium text-emerald-700">
                  In stock{product.stock <= 10 ? ` — only ${product.stock} left` : ''}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-red-400" />
                <span className="text-sm font-medium text-red-600">Out of stock</span>
              </div>
            )}
          </motion.div>

          {/* Description */}
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={4}
            className="text-stone-600 leading-relaxed text-[15px]"
          >
            {product.description}
          </motion.p>

          {/* Divider */}
          <motion.hr
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={5}
            className="border-cream-300"
          />

          {/* Quantity + CTA */}
          {product.stock > 0 ? (
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={6}
              className="flex flex-col gap-3"
            >
              <p className="text-sm font-medium text-stone-700">Quantity</p>
              <div className="flex items-center gap-4">
                {/* Quantity selector */}
                <div className="flex items-center rounded-xl border border-cream-300 bg-white overflow-hidden">
                  <motion.button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    whileTap={{ scale: 0.9 }}
                    className="flex h-11 w-11 items-center justify-center text-stone-600 hover:bg-cream-100 disabled:opacity-30 transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </motion.button>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={quantity}
                      initial={{ y: 6, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -6, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="w-12 text-center text-sm font-semibold text-stone-900"
                    >
                      {quantity}
                    </motion.span>
                  </AnimatePresence>
                  <motion.button
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock}
                    whileTap={{ scale: 0.9 }}
                    className="flex h-11 w-11 items-center justify-center text-stone-600 hover:bg-cream-100 disabled:opacity-30 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </motion.button>
                </div>

                <Button onClick={handleAddToCart} loading={isPending} size="lg" className="flex-1">
                  <ShoppingCart className="h-5 w-5" /> Add to cart
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div variants={fadeUp} initial="hidden" animate="show" custom={6}>
              <Button disabled size="lg" className="w-full">
                Out of stock
              </Button>
            </motion.div>
          )}

          {/* Trust pills */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={7}
            className="flex flex-wrap gap-3 pt-1"
          >
            {[
              { icon: Package, label: 'Free shipping over $50' },
              { icon: Shield, label: 'Secure checkout' },
              { icon: RotateCcw, label: '30-day returns' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-1.5 rounded-full border border-cream-300 bg-white px-3 py-1.5 text-xs text-stone-500 shadow-sm"
              >
                <Icon className="h-3.5 w-3.5 text-primary-500" />
                {label}
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
};
