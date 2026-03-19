import { Link } from 'react-router-dom';

export const Footer = () => (
  <footer className="border-t bg-white mt-auto">
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
        <Link to="/" className="text-lg font-bold text-primary-600">
          Cartly
        </Link>
        <p className="text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Cartly. All rights reserved.
        </p>
        <div className="flex gap-4 text-sm text-gray-500">
          <Link to="/products" className="hover:text-gray-900">
            Products
          </Link>
        </div>
      </div>
    </div>
  </footer>
);
