import { prisma } from '../../config/prisma';
import { ApiError } from '../../utils/ApiError';
import { z } from 'zod';
import { createProductSchema, updateProductSchema, productQuerySchema } from './products.schema';
import { Prisma } from '@prisma/client';

const productInclude = {
  images: { orderBy: { position: 'asc' as const } },
  category: { select: { id: true, name: true, slug: true } },
};

export const getAll = async (query: z.infer<typeof productQuerySchema>) => {
  const { search, categoryId, categorySlug, minPrice, maxPrice, featured, sort, page, limit } =
    query;

  const where: Prisma.ProductWhereInput = { isActive: true };

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (categoryId) where.categoryId = categoryId;
  if (categorySlug) where.category = { slug: categorySlug };
  if (featured !== undefined) where.isFeatured = featured;
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price = { ...(where.price as object), gte: minPrice };
    if (maxPrice !== undefined) where.price = { ...(where.price as object), lte: maxPrice };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput = (() => {
    switch (sort) {
      case 'price_asc':
        return { price: 'asc' as const };
      case 'price_desc':
        return { price: 'desc' as const };
      case 'name_asc':
        return { name: 'asc' as const };
      default:
        return { createdAt: 'desc' as const };
    }
  })();

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return { products, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getFeatured = async () => {
  return prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    include: productInclude,
    take: 8,
    orderBy: { createdAt: 'desc' },
  });
};

export const getBySlug = async (slug: string) => {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: productInclude,
  });
  if (!product) throw new ApiError(404, 'Product not found');
  return product;
};

export const create = async (data: z.infer<typeof createProductSchema>) => {
  const existing = await prisma.product.findFirst({
    where: { OR: [{ slug: data.slug }, { sku: data.sku }] },
  });
  if (existing) throw new ApiError(409, 'Product slug or SKU already exists');

  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) throw new ApiError(404, 'Category not found');

  return prisma.product.create({ data, include: productInclude });
};

export const update = async (id: string, data: z.infer<typeof updateProductSchema>) => {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new ApiError(404, 'Product not found');
  return prisma.product.update({ where: { id }, data, include: productInclude });
};

export const remove = async (id: string) => {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new ApiError(404, 'Product not found');
  return prisma.product.update({ where: { id }, data: { isActive: false } });
};

export const updateStock = async (id: string, stock: number) => {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new ApiError(404, 'Product not found');
  return prisma.product.update({ where: { id }, data: { stock } });
};

export const addImage = async (productId: string, url: string, altText?: string) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new ApiError(404, 'Product not found');

  const maxPosition = await prisma.productImage.aggregate({
    where: { productId },
    _max: { position: true },
  });

  return prisma.productImage.create({
    data: { productId, url, altText, position: (maxPosition._max.position ?? -1) + 1 },
  });
};

export const removeImage = async (productId: string, imageId: string) => {
  const image = await prisma.productImage.findFirst({ where: { id: imageId, productId } });
  if (!image) throw new ApiError(404, 'Image not found');
  await prisma.productImage.delete({ where: { id: imageId } });
};
