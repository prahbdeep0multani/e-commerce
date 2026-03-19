import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi } from '../../api/products.api';
import { categoriesApi } from '../../api/categories.api';
import { Product } from '../../types';
import { Spinner } from '../../components/ui/Spinner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { useForm } from 'react-hook-form';
import { Plus, Edit2, Trash2, Package } from 'lucide-react';

export const AdminProductsPage = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'products', page],
    queryFn: () => productsApi.getAll({ page, limit: 20 }).then((r) => r.data.data),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data.data),
  });

  const { register, handleSubmit, reset, setValue } = useForm();

  const { mutate: createProduct, isPending: creating } = useMutation({
    mutationFn: (d: any) => productsApi.create(d),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      setShowForm(false);
      reset();
    },
  });

  const { mutate: updateProduct, isPending: updating } = useMutation({
    mutationFn: (d: any) => productsApi.update(editProduct!.id, d),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      setEditProduct(null);
      reset();
    },
  });

  const { mutate: deleteProduct } = useMutation({
    mutationFn: (id: string) => productsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'products'] }),
  });

  const openEdit = (product: Product) => {
    setEditProduct(product);
    setValue('name', product.name);
    setValue('slug', product.slug);
    setValue('description', product.description);
    setValue('price', product.price);
    setValue('sku', product.sku);
    setValue('stock', product.stock);
    setValue('categoryId', product.categoryId);
    setValue('isFeatured', product.isFeatured);
  };

  const ProductForm = ({
    onSubmit,
    isSubmitting,
  }: {
    onSubmit: (d: any) => void;
    isSubmitting: boolean;
  }) => (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Name" {...register('name', { required: true })} />
        <Input label="SKU" {...register('sku', { required: true })} />
      </div>
      <Input label="Slug" {...register('slug', { required: true })} />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          {...register('description', { required: true })}
          rows={3}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Price" type="number" step="0.01" {...register('price', { required: true })} />
        <Input label="Stock" type="number" {...register('stock')} />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <select
          {...register('categoryId', { required: true })}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">Select category</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register('isFeatured')} /> Featured
      </label>
      <div className="flex gap-2 pt-2">
        <Button type="submit" loading={isSubmitting}>
          Save
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setShowForm(false);
            setEditProduct(null);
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
        <h1 className="text-2xl font-bold">Products</h1>
        <Button
          onClick={() => {
            setShowForm(true);
            reset();
          }}
        >
          <Plus className="h-4 w-4" /> Add product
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
                <th className="text-left px-4 py-3 font-medium text-gray-600">Product</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">SKU</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Price</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Stock</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data?.products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                        {product.images[0] ? (
                          <img
                            src={product.images[0].url}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-5 w-5 m-auto text-gray-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-xs text-gray-400">{product.category.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{product.sku}</td>
                  <td className="px-4 py-3">${Number(product.price).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={product.stock <= 5 ? 'text-red-600 font-medium' : ''}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-medium ${product.isActive ? 'text-green-600' : 'text-gray-400'}`}
                    >
                      {product.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 justify-end">
                      <button
                        onClick={() => openEdit(product)}
                        className="rounded p-1 hover:bg-gray-100"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteProduct(product.id)}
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
          <div className="flex justify-center p-4">
            <Pagination page={page} totalPages={data?.totalPages ?? 1} onPageChange={setPage} />
          </div>
        </div>
      )}

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          reset();
        }}
        title="Add product"
        size="lg"
      >
        <ProductForm onSubmit={createProduct} isSubmitting={creating} />
      </Modal>

      <Modal
        isOpen={!!editProduct}
        onClose={() => {
          setEditProduct(null);
          reset();
        }}
        title="Edit product"
        size="lg"
      >
        <ProductForm onSubmit={updateProduct} isSubmitting={updating} />
      </Modal>
    </div>
  );
};
