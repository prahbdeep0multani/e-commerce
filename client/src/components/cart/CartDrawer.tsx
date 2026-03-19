import { X, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartUIStore } from '../../store/cart.store';
import { useQuery } from '@tanstack/react-query';
import { cartApi } from '../../api/cart.api';
import { useAuthStore } from '../../store/auth.store';
import { CartItemComponent } from './CartItem';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export const CartDrawer = () => {
  const { isOpen, close } = useCartUIStore();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const { data: cartData, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: () => cartApi.getCart().then((r) => r.data.data),
    enabled: isAuthenticated,
  });

  const items = cartData?.items ?? [];
  const total = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

  const handleCheckout = () => {
    close();
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.div
            className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b px-6 py-4 bg-gradient-to-r from-primary-600 to-primary-700">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-white" />
                <h2 className="text-lg font-semibold text-white">Shopping Cart</h2>
                {items.length > 0 && (
                  <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs text-white font-bold">
                    {items.reduce((s, i) => s + i.quantity, 0)}
                  </span>
                )}
              </div>
              <motion.button
                onClick={close}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="rounded-lg p-1.5 text-white/70 hover:bg-white/20 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-2">
              {isLoading ? (
                <div className="space-y-4 pt-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-3">
                      <Skeleton className="h-16 w-16 flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                        <Skeleton className="h-6 w-24" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : items.length === 0 ? (
                <motion.div
                  className="flex flex-col items-center justify-center py-16 text-gray-500 gap-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <div className="rounded-full bg-cream-200 p-6">
                    <ShoppingBag className="h-10 w-10 text-cream-400" />
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-stone-700">Your cart is empty</p>
                    <p className="text-sm text-stone-400 mt-1">Add some products to get started</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      close();
                      navigate('/products');
                    }}
                  >
                    Browse products
                  </Button>
                </motion.div>
              ) : (
                <motion.div className="divide-y" layout>
                  <AnimatePresence mode="popLayout">
                    {items.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20, height: 0 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                      >
                        <CartItemComponent item={item} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              )}
            </div>

            {/* Footer */}
            <AnimatePresence>
              {items.length > 0 && (
                <motion.div
                  className="border-t px-6 py-5 bg-cream-100 space-y-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                >
                  <div className="flex justify-between text-base">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="font-bold text-xl">${total.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-gray-400">Shipping and taxes calculated at checkout</p>
                  <Button className="w-full" size="lg" onClick={handleCheckout}>
                    Checkout <ArrowRight className="h-4 w-4" />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
