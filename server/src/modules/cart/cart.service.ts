import { prisma } from '../../config/prisma';
import { ApiError } from '../../utils/ApiError';

const cartInclude = {
  items: {
    include: {
      product: {
        include: {
          images: { orderBy: { position: 'asc' as const }, take: 1 },
          category: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  },
};

const getOrCreateCart = async (userId: string) => {
  return prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
    include: cartInclude,
  });
};

export const getCart = async (userId: string) => {
  return getOrCreateCart(userId);
};

export const addItem = async (userId: string, productId: string, quantity: number) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) throw new ApiError(404, 'Product not found');
  if (product.stock < quantity)
    throw new ApiError(400, `Insufficient stock. Available: ${product.stock}`);

  const cart = await getOrCreateCart(userId);

  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });

  const newQuantity = (existingItem?.quantity ?? 0) + quantity;
  if (product.stock < newQuantity)
    throw new ApiError(400, `Insufficient stock. Available: ${product.stock}`);

  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    update: { quantity: newQuantity },
    create: { cartId: cart.id, productId, quantity },
  });

  return getCart(userId);
};

export const updateItem = async (userId: string, productId: string, quantity: number) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new ApiError(404, 'Product not found');
  if (product.stock < quantity)
    throw new ApiError(400, `Insufficient stock. Available: ${product.stock}`);

  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new ApiError(404, 'Cart not found');

  const item = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });
  if (!item) throw new ApiError(404, 'Item not in cart');

  await prisma.cartItem.update({
    where: { cartId_productId: { cartId: cart.id, productId } },
    data: { quantity },
  });

  return getCart(userId);
};

export const removeItem = async (userId: string, productId: string) => {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new ApiError(404, 'Cart not found');

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId } });
  return getCart(userId);
};

export const clearCart = async (userId: string) => {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) return;
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
};
