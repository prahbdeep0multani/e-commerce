import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '../api/orders.api';
import { OrderStatusBadge } from '../components/order/OrderStatusBadge';
import { Spinner } from '../components/ui/Spinner';
import { Button } from '../components/ui/Button';
import { CheckCircle, ArrowLeft } from 'lucide-react';

export const OrderDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isConfirmed = searchParams.get('confirmed') === '1';

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => ordersApi.getOrder(id!).then((r) => r.data.data),
    enabled: !!id,
  });

  const { mutate: cancel, isPending: cancelling } = useMutation({
    mutationFn: () => ordersApi.cancelOrder(id!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['order', id] }),
  });

  if (isLoading)
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  if (!order) return <div className="text-center py-24">Order not found</div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {isConfirmed && (
        <div className="mb-6 flex items-center gap-3 rounded-xl bg-green-50 border border-green-200 p-4 text-green-700">
          <CheckCircle className="h-5 w-5" />
          <p>Order placed successfully! We'll process it shortly.</p>
        </div>
      )}

      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/orders')}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" /> Orders
        </button>
        <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="space-y-6">
        {/* Items */}
        <div className="rounded-xl border bg-white p-6">
          <h2 className="font-semibold mb-4">Items</h2>
          <div className="space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-3">
                <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                  {item.product.images[0] && (
                    <img
                      src={item.product.images[0].url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{item.product.name}</p>
                  <p className="text-sm text-gray-500">
                    Qty: {item.quantity} × ${Number(item.unitPrice).toFixed(2)}
                  </p>
                </div>
                <p className="font-medium">${Number(item.totalPrice).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="rounded-xl border bg-white p-6">
          <h2 className="font-semibold mb-4">Summary</h2>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span>${Number(order.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Tax</span>
              <span>${Number(order.taxAmount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Shipping</span>
              <span>${Number(order.shippingAmount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>Total</span>
              <span>${Number(order.total).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="rounded-xl border bg-white p-6">
          <h2 className="font-semibold mb-2">Shipping address</h2>
          <p className="text-sm">{order.address.line1}</p>
          {order.address.line2 && <p className="text-sm">{order.address.line2}</p>}
          <p className="text-sm">
            {order.address.city}, {order.address.state} {order.address.postalCode}
          </p>
          <p className="text-sm">{order.address.country}</p>
        </div>

        {order.status === 'PENDING' && (
          <Button variant="danger" onClick={() => cancel()} loading={cancelling}>
            Cancel order
          </Button>
        )}
      </div>
    </div>
  );
};
