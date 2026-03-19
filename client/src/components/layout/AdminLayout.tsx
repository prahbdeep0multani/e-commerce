import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Tag } from 'lucide-react';
import { clsx } from 'clsx';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package, end: false },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart, end: false },
  { to: '/admin/categories', label: 'Categories', icon: Tag, end: false },
];

export const AdminLayout = () => (
  <div className="flex min-h-screen">
    <aside className="w-56 flex-shrink-0 border-r bg-white hidden md:block">
      <div className="p-4 border-b">
        <p className="font-bold text-primary-600">Admin Panel</p>
      </div>
      <nav className="p-3 space-y-1">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100',
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>

    <div className="flex-1 p-6 overflow-auto">
      <Outlet />
    </div>
  </div>
);
