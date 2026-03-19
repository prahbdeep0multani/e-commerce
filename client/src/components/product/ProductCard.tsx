import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Eye } from 'lucide-react';
import { Product } from '../../types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cartApi } from '../../api/cart.api';
import { useAuthStore } from '../../store/auth.store';
import { Badge } from '../ui/Badge';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from '../ui/Toast';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [wishlisted, setWishlisted] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const { mutate: addToCart, isPending } = useMutation({
    mutationFn: () => cartApi.addItem(product.id, 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success(`${product.name} added to cart`);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1600);
    },
    onError: () => toast.error('Failed to add to cart'),
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    addToCart();
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlisted((w) => !w);
  };

  const mainImage = product.images[0]?.url;
  const secondImage = product.images[1]?.url;
  const isOnSale = product.comparePrice && Number(product.comparePrice) > Number(product.price);
  const discount = isOnSale
    ? Math.round((1 - Number(product.price) / Number(product.comparePrice)) * 100)
    : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: index * 0.065, ease: 'easeOut' }}
      className="group relative rounded-2xl border border-cream-300 bg-white overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:shadow-stone-300/40 hover:border-primary-200 transition-all duration-300"
    >
      {/* ── Image ────────────────────────────────────── */}
      <Link
        to={`/products/${product.slug}`}
        className="block relative aspect-square overflow-hidden bg-cream-100"
      >
        {mainImage ? (
          <>
            <img
              src={mainImage}
              alt={product.name}
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-in-out group-hover:scale-[1.04] ${secondImage ? 'group-hover:opacity-0' : ''}`}
            />
            {secondImage && (
              <img
                src={secondImage}
                alt={product.name}
                className="absolute inset-0 h-full w-full object-cover scale-[1.04] opacity-0 group-hover:opacity-100 transition-all duration-700 ease-in-out"
              />
            )}
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-cream-400">
            <ShoppingCart className="h-12 w-12" />
          </div>
        )}

        {/* Bottom overlay + quick view */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-3">
          <div className="flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-1.5 text-xs font-semibold text-stone-800 shadow-lg backdrop-blur-sm">
            <Eye className="h-3.5 w-3.5" /> Quick view
          </div>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {isOnSale && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: index * 0.065 + 0.2 }}
            >
              <Badge variant="danger" className="font-bold shadow-sm">
                −{discount}%
              </Badge>
            </motion.div>
          )}
          {product.isFeatured && !isOnSale && (
            <Badge variant="info" className="shadow-sm">
              Featured
            </Badge>
          )}
        </div>

        {/* Wishlist */}
        <motion.button
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 rounded-full bg-white/90 p-2 shadow-md backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-white"
          whileTap={{ scale: 0.8 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={wishlisted ? 'on' : 'off'}
              initial={{ scale: 0.4, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            >
              <Heart
                className={`h-4 w-4 transition-colors ${wishlisted ? 'fill-red-500 text-red-500' : 'text-stone-500'}`}
              />
            </motion.div>
          </AnimatePresence>
        </motion.button>

        {/* Low stock badge */}
        {product.stock > 0 && product.stock <= 5 && (
          <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-0">
            <Badge variant="warning" className="shadow-sm">
              Only {product.stock} left
            </Badge>
          </div>
        )}

        {/* Out of stock overlay */}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] flex items-center justify-center">
            <span className="rounded-full border border-stone-200 bg-white px-4 py-1.5 text-xs font-semibold text-stone-400 shadow-sm">
              Out of stock
            </span>
          </div>
        )}
      </Link>

      {/* ── Info ─────────────────────────────────────── */}
      <div className="flex flex-1 flex-col p-4 gap-0.5">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-primary-500">
          {product.category.name}
        </p>
        <Link to={`/products/${product.slug}`}>
          <h3 className="text-sm font-medium text-stone-800 line-clamp-2 leading-snug hover:text-primary-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-[15px] font-bold text-stone-900">
            ${Number(product.price).toFixed(2)}
          </span>
          {isOnSale && (
            <span className="text-xs text-stone-400 line-through">
              ${Number(product.comparePrice).toFixed(2)}
            </span>
          )}
        </div>

        {product.stock > 0 && product.stock <= 5 && (
          <p className="text-[10px] font-medium text-amber-600">Only {product.stock} left</p>
        )}

        {/* Add to cart */}
        <div className="mt-auto pt-3">
          <motion.button
            onClick={handleAddToCart}
            disabled={product.stock === 0 || isPending}
            className={`relative w-full overflow-hidden rounded-xl py-2.5 text-sm font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:cursor-not-allowed ${
              product.stock === 0
                ? 'bg-stone-100 text-stone-400'
                : justAdded
                  ? 'bg-forest-700 text-white shadow-md'
                  : 'bg-primary-600 text-white shadow-sm shadow-primary-600/20 hover:bg-primary-700 hover:shadow-md hover:shadow-primary-600/25'
            }`}
            whileTap={product.stock > 0 && !isPending ? { scale: 0.97 } : {}}
          >
            <AnimatePresence mode="wait" initial={false}>
              {justAdded ? (
                <motion.span
                  key="added"
                  initial={{ y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -8, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center justify-center gap-2"
                >
                  ✓ Added to cart
                </motion.span>
              ) : isPending ? (
                <motion.span key="loading" className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                </motion.span>
              ) : (
                <motion.span
                  key="default"
                  initial={{ y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -8, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {product.stock === 0 ? 'Out of stock' : 'Add to cart'}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
};
