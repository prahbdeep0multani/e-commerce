import { prisma } from '../../config/prisma';
import { ApiError } from '../../utils/ApiError';
import { z } from 'zod';
import { checkoutSchema, updateOrderStatusSchema } from './orders.schema';
import { Decimal } from '@prisma/client/runtime/library';

const orderInclude = {
  items: {
    include: {
      product: {
        include: { images: { orderBy: { position: 'asc' as const }, take: 1 } },
      },
    },
  },
  address: true,
};

const generateOrderNumber = () => `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

export const checkout = async (userId: string, data: z.infer<typeof checkoutSchema>) => {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { include: { product: true } } },
  });

  if (!cart || cart.items.length === 0) throw new ApiError(400, 'Cart is empty');

  const address = await prisma.address.findFirst({ where: { id: data.addressId, userId } });
  if (!address) throw new ApiError(404, 'Address not found');

  return prisma.$transaction(async (tx) => {
    // Validate stock and compute totals
    let subtotal = new Decimal(0);
    for (const item of cart.items) {
      if (!item.product.isActive)
        throw new ApiError(400, `Product "${item.product.name}" is no longer available`);
      if (item.product.stock < item.quantity) {
        throw new ApiError(
          400,
          `Insufficient stock for "${item.product.name}". Available: ${item.product.stock}`,
        );
      }
      subtotal = subtotal.add(item.product.price.mul(item.quantity));
    }

    const TAX_RATE = 0.08;
    const SHIPPING = 10;
    const taxAmount = subtotal.mul(TAX_RATE).toDecimalPlaces(2);
    const shippingAmount = new Decimal(SHIPPING);
    const total = subtotal.add(taxAmount).add(shippingAmount);

    // Create order
    const order = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId,
        addressId: data.addressId,
        paymentMethod: data.paymentMethod,
        notes: data.notes,
        subtotal,
        taxAmount,
        shippingAmount,
        total,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.product.price,
            totalPrice: item.product.price.mul(item.quantity),
          })),
        },
      },
      include: orderInclude,
    });

    // Decrement stock
    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // Clear cart
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return order;
  });
};

export const getOrders = async (userId: string, page = 1, limit = 10) => {
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where: { userId } }),
  ]);
  return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getOrder = async (userId: string, orderId: string) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: orderInclude,
  });
  if (!order) throw new ApiError(404, 'Order not found');
  return order;
};

export const cancelOrder = async (userId: string, orderId: string) => {
  const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.status !== 'PENDING') throw new ApiError(400, 'Only PENDING orders can be cancelled');

  return prisma.$transaction(async (tx) => {
    // Restore stock
    const items = await tx.orderItem.findMany({ where: { orderId } });
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }

    return tx.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' },
      include: orderInclude,
    });
  });
};

// Admin
export const getAllOrders = async (page = 1, limit = 20, status?: string) => {
  const where = status ? { status: status as any } : {};
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        ...orderInclude,
        user: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);
  return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getOrderAdmin = async (orderId: string) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      ...orderInclude,
      user: { select: { id: true, email: true, firstName: true, lastName: true } },
    },
  });
  if (!order) throw new ApiError(404, 'Order not found');
  return order;
};

export const updateOrderStatus = async (
  orderId: string,
  data: z.infer<typeof updateOrderStatusSchema>,
) => {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new ApiError(404, 'Order not found');
  return prisma.order.update({
    where: { id: orderId },
    data,
    include: orderInclude,
  });
};

export const getDashboardStats = async () => {
  const [totalOrders, totalRevenue, lowStockProducts, recentOrders, userCount] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { total: true }, where: { paymentStatus: 'PAID' } }),
    prisma.product.findMany({
      where: { stock: { lte: 5 }, isActive: true },
      select: { id: true, name: true, stock: true },
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { firstName: true, lastName: true, email: true } } },
    }),
    prisma.user.count(),
  ]);

  return {
    totalOrders,
    totalRevenue: totalRevenue._sum.total ?? 0,
    lowStockProducts,
    recentOrders,
    userCount,
  };
};
