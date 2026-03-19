import { useAuthStore } from '../store/auth.store';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '../api/axios';
import { Address } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

export const ProfilePage = () => {
  const { user } = useAuthStore();
  const [addingAddress, setAddingAddress] = useState(false);

  const { data: addresses, refetch } = useQuery({
    queryKey: ['addresses'],
    queryFn: () =>
      api.get<{ success: boolean; data: Address[] }>('/users/addresses').then((r) => r.data.data),
  });

  const { register, handleSubmit, reset } = useForm();

  const { mutate: addAddress } = useMutation({
    mutationFn: (data: any) => api.post('/users/addresses', data),
    onSuccess: () => {
      refetch();
      setAddingAddress(false);
      reset();
    },
  });

  const { mutate: deleteAddress } = useMutation({
    mutationFn: (id: string) => api.delete(`/users/addresses/${id}`),
    onSuccess: () => refetch(),
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">My Profile</h1>

      {/* User info */}
      <div className="rounded-xl border bg-white p-6 mb-6">
        <h2 className="font-semibold mb-3">Account details</h2>
        <p className="text-sm">
          <span className="text-gray-500">Name:</span> {user?.firstName} {user?.lastName}
        </p>
        <p className="text-sm mt-1">
          <span className="text-gray-500">Email:</span> {user?.email}
        </p>
        <p className="text-sm mt-1">
          <span className="text-gray-500">Role:</span> {user?.role}
        </p>
      </div>

      {/* Addresses */}
      <div className="rounded-xl border bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Addresses</h2>
          <Button size="sm" variant="outline" onClick={() => setAddingAddress(true)}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>

        {addresses?.length === 0 && <p className="text-sm text-gray-500">No addresses yet.</p>}

        <div className="space-y-3">
          {addresses?.map((addr) => (
            <div key={addr.id} className="flex items-start justify-between rounded-lg border p-3">
              <div className="text-sm">
                <p>
                  {addr.line1}
                  {addr.line2 ? `, ${addr.line2}` : ''}
                </p>
                <p className="text-gray-500">
                  {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                </p>
                {addr.isDefault && (
                  <span className="text-xs text-primary-600 font-medium">Default</span>
                )}
              </div>
              <button
                onClick={() => deleteAddress(addr.id)}
                className="text-red-400 hover:text-red-600 p-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={addingAddress} onClose={() => setAddingAddress(false)} title="Add address">
        <form onSubmit={handleSubmit((d) => addAddress(d))} className="space-y-3">
          <Input label="Address line 1" {...register('line1', { required: true })} />
          <Input label="Address line 2 (optional)" {...register('line2')} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="City" {...register('city', { required: true })} />
            <Input label="State" {...register('state', { required: true })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Postal code" {...register('postalCode', { required: true })} />
            <Input label="Country" defaultValue="US" {...register('country', { required: true })} />
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="submit">Save</Button>
            <Button type="button" variant="outline" onClick={() => setAddingAddress(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
