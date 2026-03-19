import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesApi } from '../../api/categories.api';
import { Category } from '../../types';
import { Spinner } from '../../components/ui/Spinner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { useForm } from 'react-hook-form';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export const AdminCategoriesPage = () => {
  const queryClient = useQueryClient();
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data.data),
  });

  const { register, handleSubmit, reset, setValue } = useForm();

  const { mutate: create, isPending: creating } = useMutation({
    mutationFn: (d: any) => categoriesApi.create(d),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setShowForm(false);
      reset();
    },
  });

  const { mutate: update, isPending: updating } = useMutation({
    mutationFn: (d: any) => categoriesApi.update(editCategory!.id, d),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setEditCategory(null);
      reset();
    },
  });

  const { mutate: remove } = useMutation({
    mutationFn: (id: string) => categoriesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['categories'] }),
  });

  const openEdit = (cat: Category) => {
    setEditCategory(cat);
    setValue('name', cat.name);
    setValue('slug', cat.slug);
    setValue('description', cat.description ?? '');
  };

  const CategoryForm = ({
    onSubmit,
    isSubmitting,
  }: {
    onSubmit: (d: any) => void;
    isSubmitting: boolean;
  }) => (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <Input label="Name" {...register('name', { required: true })} />
      <Input
        label="Slug"
        placeholder="e.g. my-category"
        {...register('slug', { required: true })}
      />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          {...register('description')}
          rows={2}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="flex gap-2 pt-2">
        <Button type="submit" loading={isSubmitting}>
          Save
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setShowForm(false);
            setEditCategory(null);
            reset();
          }}
        >
          Cancel
        </Button>
      </div>
    </form>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Categories</h1>
        <Button
          onClick={() => {
            setShowForm(true);
            reset();
          }}
        >
          <Plus className="h-4 w-4" /> Add category
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : (
        <div className="rounded-xl border bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Slug</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Description</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {categories?.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{cat.name}</td>
                  <td className="px-4 py-3 text-gray-500">{cat.slug}</td>
                  <td className="px-4 py-3 text-gray-500 max-w-xs truncate">
                    {cat.description ?? '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 justify-end">
                      <button
                        onClick={() => openEdit(cat)}
                        className="rounded p-1 hover:bg-gray-100"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => remove(cat.id)}
                        className="rounded p-1 hover:bg-red-50 text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          reset();
        }}
        title="Add category"
      >
        <CategoryForm onSubmit={create} isSubmitting={creating} />
      </Modal>

      <Modal
        isOpen={!!editCategory}
        onClose={() => {
          setEditCategory(null);
          reset();
        }}
        title="Edit category"
      >
        <CategoryForm onSubmit={update} isSubmitting={updating} />
      </Modal>
    </div>
  );
};
