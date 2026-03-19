import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth.api';
import { useAuthStore } from '../store/auth.store';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, LogIn } from 'lucide-react';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'Password required'),
});

type FormData = z.infer<typeof schema>;

export const LoginPage = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setServerError('');
    try {
      const res = await authApi.login(data);
      setAuth(res.data.data.user, res.data.data.accessToken);
      navigate('/');
    } catch (err: unknown) {
      setServerError((err as any).response?.data?.message ?? 'Login failed');
    }
  };

  return (
    <div className="flex min-h-screen bg-cream-100">
      {/* Left decorative panel (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-hero-gradient items-center justify-center relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <motion.div
            className="absolute top-16 left-16 h-48 w-48 rounded-full bg-primary-500/20 blur-2xl"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 5, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-24 right-16 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 7, repeat: Infinity, delay: 1 }}
          />
        </div>
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative text-center text-white px-12"
        >
          <div className="flex h-16 w-16 mx-auto mb-6 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
            <ShoppingCart className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-4xl font-extrabold mb-4">Welcome back!</h2>
          <p className="text-cream-200 text-lg">
            Sign in to access your orders, wishlist, and more.
          </p>
        </motion.div>
      </div>

      {/* Form */}
      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          <div className="rounded-3xl border border-cream-300 bg-white p-8 shadow-xl shadow-stone-200/60">
            <Link to="/" className="flex items-center gap-2 mb-8 group w-fit">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 shadow-md">
                <ShoppingCart className="h-4 w-4 text-white" />
              </div>
              <span className="font-extrabold text-lg bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                Cartly
              </span>
            </Link>

            <h1 className="text-3xl font-bold text-gray-900">Sign in</h1>
            <p className="mt-1 text-sm text-gray-500">Enter your credentials to continue</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                {...register('email')}
                error={errors.email?.message}
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                {...register('password')}
                error={errors.password?.message}
              />

              {serverError && (
                <motion.p
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-600"
                >
                  {serverError}
                </motion.p>
              )}

              <Button type="submit" className="w-full mt-2" size="lg" loading={isSubmitting}>
                <LogIn className="h-4 w-4" /> Sign in
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-primary-600 hover:text-primary-700 hover:underline"
              >
                Sign up for free
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
