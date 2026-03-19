import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '../api/orders.api';
import { OrderStatusBadge } from '../components/order/OrderStatusBadge';
import { Pagination } from '../components/ui/Pagination';
import { Spinner } from '../components/ui/Spinner';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';

export const OrderHistoryPage = () => {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['orders', page],
    queryFn: () => ordersApi.getOrders(page).then((r) => r.data.data),
  });

  if (isLoading)
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>

      {!data || data.orders.length === 0 ? (
        <div className="flex flex-col items-center py-12 text-gray-500 gap-3">
          <Package className="h-12 w-12 text-gray-300" />
          <p>No orders yet</p>
          <Link to="/products" className="text-primary-600 hover:underline text-sm">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {data.orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="block rounded-xl border bg-white p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{order.orderNumber}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-500">
                    {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="text-right">
                  <OrderStatusBadge status={order.status} />
                  <p className="mt-2 font-bold">${Number(order.total).toFixed(2)}</p>
                </div>
              </div>
            </Link>
          ))}

          <div className="flex justify-center mt-6">
            <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
};
