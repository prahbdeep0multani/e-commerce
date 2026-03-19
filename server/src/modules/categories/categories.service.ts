import { prisma } from '../../config/prisma';
import { ApiError } from '../../utils/ApiError';
import { z } from 'zod';
import { createCategorySchema, updateCategorySchema } from './categories.schema';

export const getAll = async () => {
  return prisma.category.findMany({
    include: { children: true },
    where: { parentId: null },
    orderBy: { name: 'asc' },
  });
};

export const getBySlug = async (slug: string) => {
  const category = await prisma.category.findUnique({
    where: { slug },
    include: { children: true },
  });
  if (!category) throw new ApiError(404, 'Category not found');
  return category;
};

export const create = async (data: z.infer<typeof createCategorySchema>) => {
  const existing = await prisma.category.findUnique({ where: { slug: data.slug } });
  if (existing) throw new ApiError(409, 'Category slug already exists');
  return prisma.category.create({ data });
};

export const update = async (id: string, data: z.infer<typeof updateCategorySchema>) => {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new ApiError(404, 'Category not found');
  return prisma.category.update({ where: { id }, data });
};

export const remove = async (id: string) => {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new ApiError(404, 'Category not found');

  const productCount = await prisma.product.count({ where: { categoryId: id } });
  if (productCount > 0) throw new ApiError(400, 'Cannot delete category with products');

  await prisma.category.delete({ where: { id } });
};
