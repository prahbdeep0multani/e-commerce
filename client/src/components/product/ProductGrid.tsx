import { Product } from '../../types';
import { ProductCard } from './ProductCard';
import { ProductGridSkeleton } from '../ui/Skeleton';
import { motion } from 'framer-motion';
import { PackageSearch } from 'lucide-react';

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
}

export const ProductGrid = ({ products, isLoading }: ProductGridProps) => {
  if (isLoading) return <ProductGridSkeleton />;

  if (products.length === 0) {
    return (
      <motion.div
        className="flex flex-col items-center justify-center py-20 text-gray-400 gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="rounded-full bg-cream-200 p-6">
          <PackageSearch className="h-10 w-10 text-cream-400" />
        </div>
        <div className="text-center">
          <p className="text-lg font-medium text-stone-600">No products found</p>
          <p className="text-sm text-stone-400 mt-1">Try adjusting your filters</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} index={index} />
      ))}
    </div>
  );
};
