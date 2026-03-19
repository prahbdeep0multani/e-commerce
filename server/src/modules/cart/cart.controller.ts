import { Request, Response } from 'express';
import * as cartService from './cart.service';
import { asyncHandler } from '../../utils/asyncHandler';

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.getCart(req.user!.userId);
  res.json({ success: true, data: cart });
});

export const addItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.addItem(req.user!.userId, req.body.productId, req.body.quantity);
  res.json({ success: true, data: cart });
});

export const updateItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.updateItem(
    req.user!.userId,
    req.params.productId,
    req.body.quantity,
  );
  res.json({ success: true, data: cart });
});

export const removeItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.removeItem(req.user!.userId, req.params.productId);
  res.json({ success: true, data: cart });
});

export const clearCart = asyncHandler(async (req: Request, res: Response) => {
  await cartService.clearCart(req.user!.userId);
  res.json({ success: true, message: 'Cart cleared' });
});
