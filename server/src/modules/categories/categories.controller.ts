import { Request, Response } from 'express';
import * as categoriesService from './categories.service';
import { asyncHandler } from '../../utils/asyncHandler';

export const getAll = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await categoriesService.getAll();
  res.json({ success: true, data: categories });
});

export const getBySlug = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoriesService.getBySlug(req.params.slug);
  res.json({ success: true, data: category });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoriesService.create(req.body);
  res.status(201).json({ success: true, data: category });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoriesService.update(req.params.id, req.body);
  res.json({ success: true, data: category });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await categoriesService.remove(req.params.id);
  res.json({ success: true, message: 'Category deleted' });
});
