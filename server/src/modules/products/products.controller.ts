import { Request, Response } from 'express';
import * as productsService from './products.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { productQuerySchema } from './products.schema';
import path from 'path';
import { env } from '../../config/env';

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const query = productQuerySchema.parse(req.query);
  const result = await productsService.getAll(query);
  res.json({ success: true, data: result });
});

export const getFeatured = asyncHandler(async (_req: Request, res: Response) => {
  const products = await productsService.getFeatured();
  res.json({ success: true, data: products });
});

export const getBySlug = asyncHandler(async (req: Request, res: Response) => {
  const product = await productsService.getBySlug(req.params.slug);
  res.json({ success: true, data: product });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const product = await productsService.create(req.body);
  res.status(201).json({ success: true, data: product });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const product = await productsService.update(req.params.id, req.body);
  res.json({ success: true, data: product });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await productsService.remove(req.params.id);
  res.json({ success: true, message: 'Product deactivated' });
});

export const updateStock = asyncHandler(async (req: Request, res: Response) => {
  const product = await productsService.updateStock(req.params.id, req.body.stock);
  res.json({ success: true, data: product });
});

export const addImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ success: false, message: 'No file uploaded' });
    return;
  }
  const url = `/uploads/${req.file.filename}`;
  const image = await productsService.addImage(req.params.id, url, req.body.altText);
  res.status(201).json({ success: true, data: image });
});

export const removeImage = asyncHandler(async (req: Request, res: Response) => {
  await productsService.removeImage(req.params.id, req.params.imageId);
  res.json({ success: true, message: 'Image deleted' });
});
