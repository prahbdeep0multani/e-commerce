import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '../../api/orders.api';
import { Spinner } from '../../components/ui/Spinner';
import { OrderStatusBadge } from '../../components/order/OrderStatusBadge';
import { Package, Users, DollarSign, AlertTriangle } from 'lucide-react';

export const AdminDashboardPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => ordersApi.getDashboardStats().then((r: any) => r.data.data),
  });

  if (isLoading)
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {[
          { label: 'Total Orders', value: data?.totalOrders, icon: Package, color: 'blue' },
          {
            label: 'Total Revenue',
            value: `$${Number(data?.totalRevenue).toFixed(2)}`,
            icon: DollarSign,
            color: 'green',
          },
          { label: 'Total Users', value: data?.userCount, icon: Users, color: 'purple' },
          {
            label: 'Low Stock Items',
            value: data?.lowStockProducts?.length,
            icon: AlertTriangle,
            color: 'red',
          },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl border bg-white p-6">
            <div
              className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-${color}-100`}
            >
              <Icon className={`h-5 w-5 text-${color}-600`} />
            </div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent orders */}
        <div className="rounded-xl border bg-white p-6">
          <h2 className="font-semibold mb-4">Recent Orders</h2>
          <div className="space-y-3">
            {data?.recentOrders?.map((order: any) => (
              <div key={order.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{order.orderNumber}</p>
                  <p className="text-xs text-gray-500">
                    {order.user?.firstName} {order.user?.lastName}
                  </p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Low stock */}
        <div className="rounded-xl border bg-white p-6">
          <h2 className="font-semibold mb-4">Low Stock Products</h2>
          {data?.lowStockProducts?.length === 0 ? (
            <p className="text-sm text-gray-500">All products are well stocked</p>
          ) : (
            <div className="space-y-3">
              {data?.lowStockProducts?.map((p: any) => (
                <div key={p.id} className="flex items-center justify-between">
                  <p className="text-sm font-medium">{p.name}</p>
                  <span className="text-sm font-semibold text-red-600">{p.stock} left</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
