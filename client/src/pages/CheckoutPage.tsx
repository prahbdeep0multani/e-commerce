import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { cartApi } from '../api/cart.api';
import { ordersApi } from '../api/orders.api';
import { useQuery as useAddressQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Address } from '../types';
import { Spinner } from '../components/ui/Spinner';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useForm } from 'react-hook-form';

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const [selectedAddress, setSelectedAddress] = useState('');
  const [newAddress, setNewAddress] = useState(false);
  const { register: regAddr, handleSubmit: handleAddrSubmit } = useForm();

  const { data: cartData, isLoading: cartLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: () => cartApi.getCart().then((r) => r.data.data),
  });

  const { data: addressesData } = useAddressQuery({
    queryKey: ['addresses'],
    queryFn: () =>
      api.get<{ success: boolean; data: Address[] }>('/users/addresses').then((r) => r.data.data),
  });

  const { mutate: checkout, isPending } = useMutation({
    mutationFn: (addressId: string) => ordersApi.checkout({ addressId, paymentMethod: 'card' }),
    onSuccess: (res) => navigate(`/orders/${res.data.data.id}?confirmed=1`),
  });

  const { mutate: createAddress, isPending: creatingAddress } = useMutation({
    mutationFn: (data: any) => api.post('/users/addresses', data),
    onSuccess: (res: any) => {
      setSelectedAddress(res.data.data.id);
      setNewAddress(false);
    },
  });

  const items = cartData?.items ?? [];
  const subtotal = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  const tax = subtotal * 0.08;
  const shipping = 10;
  const total = subtotal + tax + shipping;

  if (cartLoading)
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  if (items.length === 0) {
    return (
      <div className="text-center py-24">
        <p className="text-gray-500">Your cart is empty.</p>
        <Button className="mt-4" onClick={() => navigate('/products')}>
          Shop now
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Address */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Shipping address</h2>

          {addressesData && addressesData.length > 0 && (
            <div className="space-y-3 mb-4">
              {addressesData.map((addr) => (
                <label
                  key={addr.id}
                  className={`flex gap-3 cursor-pointer rounded-lg border p-4 ${selectedAddress === addr.id ? 'border-primary-500 bg-primary-50' : 'hover:bg-gray-50'}`}
                >
                  <input
                    type="radio"
                    name="address"
                    value={addr.id}
                    checked={selectedAddress === addr.id}
                    onChange={() => setSelectedAddress(addr.id)}
                    className="mt-1"
                  />
                  <div>
                    <p className="font-medium">{addr.line1}</p>
                    {addr.line2 && <p className="text-sm text-gray-500">{addr.line2}</p>}
                    <p className="text-sm text-gray-500">
                      {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                    <p className="text-sm text-gray-500">{addr.country}</p>
                  </div>
                </label>
              ))}
            </div>
          )}

          {!newAddress ? (
            <button
              onClick={() => setNewAddress(true)}
              className="text-sm text-primary-600 hover:underline"
            >
              + Add new address
            </button>
          ) : (
            <form
              onSubmit={handleAddrSubmit((d) => createAddress(d))}
              className="space-y-3 border rounded-lg p-4"
            >
              <Input label="Address line 1" {...regAddr('line1', { required: true })} />
              <Input label="Address line 2 (optional)" {...regAddr('line2')} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="City" {...regAddr('city', { required: true })} />
                <Input label="State" {...regAddr('state', { required: true })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Postal code" {...regAddr('postalCode', { required: true })} />
                <Input
                  label="Country"
                  defaultValue="US"
                  {...regAddr('country', { required: true })}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" size="sm" loading={creatingAddress}>
                  Save address
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setNewAddress(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Order summary */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Order summary</h2>
          <div className="rounded-xl border bg-white p-6 space-y-4">
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {item.product.images[0] && (
                      <img
                        src={item.product.images[0].url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.product.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-medium">
                    ${(Number(item.product.price) * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Shipping</span>
                <span>${shipping.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <Button
              className="w-full"
              size="lg"
              disabled={!selectedAddress}
              loading={isPending}
              onClick={() => checkout(selectedAddress)}
            >
              Place order
            </Button>
            {!selectedAddress && (
              <p className="text-xs text-center text-gray-400">Select a shipping address</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
