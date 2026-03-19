import { Request, Response } from 'express';
import * as ordersService from './orders.service';
import { asyncHandler } from '../../utils/asyncHandler';

export const checkout = asyncHandler(async (req: Request, res: Response) => {
  const order = await ordersService.checkout(req.user!.userId, req.body);
  res.status(201).json({ success: true, data: order });
});

export const getOrders = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const result = await ordersService.getOrders(req.user!.userId, page, limit);
  res.json({ success: true, data: result });
});

export const getOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await ordersService.getOrder(req.user!.userId, req.params.id);
  res.json({ success: true, data: order });
});

export const cancelOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await ordersService.cancelOrder(req.user!.userId, req.params.id);
  res.json({ success: true, data: order });
});

// Admin
export const getAllOrders = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const status = req.query.status as string | undefined;
  const result = await ordersService.getAllOrders(page, limit, status);
  res.json({ success: true, data: result });
});

export const getOrderAdmin = asyncHandler(async (req: Request, res: Response) => {
  const order = await ordersService.getOrderAdmin(req.params.id);
  res.json({ success: true, data: order });
});

export const updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
  const order = await ordersService.updateOrderStatus(req.params.id, req.body);
  res.json({ success: true, data: order });
});

export const getDashboardStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await ordersService.getDashboardStats();
  res.json({ success: true, data: stats });
});
