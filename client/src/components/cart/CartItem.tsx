import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem as CartItemType } from '../../types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cartApi } from '../../api/cart.api';

interface CartItemProps {
  item: CartItemType;
}

export const CartItemComponent = ({ item }: CartItemProps) => {
  const queryClient = useQueryClient();

  const { mutate: update } = useMutation({
    mutationFn: (qty: number) => cartApi.updateItem(item.productId, qty),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });

  const { mutate: remove } = useMutation({
    mutationFn: () => cartApi.removeItem(item.productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });

  const image = item.product.images[0]?.url;

  return (
    <div className="flex gap-3 py-3">
      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
        {image ? (
          <img src={image} alt={item.product.name} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full" />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{item.product.name}</p>
        <p className="text-sm text-gray-500">${Number(item.product.price).toFixed(2)}</p>

        <div className="flex items-center gap-2 mt-1">
          <button
            onClick={() => (item.quantity > 1 ? update(item.quantity - 1) : remove())}
            className="rounded p-0.5 hover:bg-gray-100"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="text-sm w-6 text-center">{item.quantity}</span>
          <button
            onClick={() => update(item.quantity + 1)}
            disabled={item.quantity >= item.product.stock}
            className="rounded p-0.5 hover:bg-gray-100 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => remove()}
            className="ml-auto rounded p-0.5 hover:bg-red-50 text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <p className="text-sm font-semibold text-gray-900 whitespace-nowrap">
        ${(Number(item.product.price) * item.quantity).toFixed(2)}
      </p>
    </div>
  );
};
