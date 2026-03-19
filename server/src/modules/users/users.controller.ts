import { Request, Response } from 'express';
import * as usersService from './users.service';
import { asyncHandler } from '../../utils/asyncHandler';

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await usersService.getProfile(req.user!.userId);
  res.json({ success: true, data: user });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await usersService.updateProfile(req.user!.userId, req.body);
  res.json({ success: true, data: user });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  await usersService.changePassword(req.user!.userId, req.body);
  res.json({ success: true, message: 'Password updated' });
});

export const getAddresses = asyncHandler(async (req: Request, res: Response) => {
  const addresses = await usersService.getAddresses(req.user!.userId);
  res.json({ success: true, data: addresses });
});

export const createAddress = asyncHandler(async (req: Request, res: Response) => {
  const address = await usersService.createAddress(req.user!.userId, req.body);
  res.status(201).json({ success: true, data: address });
});

export const updateAddress = asyncHandler(async (req: Request, res: Response) => {
  const address = await usersService.updateAddress(req.user!.userId, req.params.id, req.body);
  res.json({ success: true, data: address });
});

export const deleteAddress = asyncHandler(async (req: Request, res: Response) => {
  await usersService.deleteAddress(req.user!.userId, req.params.id);
  res.json({ success: true, message: 'Address deleted' });
});
