import { prisma } from '../../config/prisma';
import { ApiError } from '../../utils/ApiError';
import { comparePassword, hashPassword } from '../../utils/bcrypt';
import { z } from 'zod';
import {
  updateProfileSchema,
  changePasswordSchema,
  createAddressSchema,
  updateAddressSchema,
} from './users.schema';

export const getProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, firstName: true, lastName: true, role: true, createdAt: true },
  });
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

export const updateProfile = async (userId: string, data: z.infer<typeof updateProfileSchema>) => {
  if (data.email) {
    const existing = await prisma.user.findFirst({
      where: { email: data.email, NOT: { id: userId } },
    });
    if (existing) throw new ApiError(409, 'Email already in use');
  }
  return prisma.user.update({
    where: { id: userId },
    data,
    select: { id: true, email: true, firstName: true, lastName: true, role: true },
  });
};

export const changePassword = async (
  userId: string,
  data: z.infer<typeof changePasswordSchema>,
) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, 'User not found');

  const valid = await comparePassword(data.currentPassword, user.passwordHash);
  if (!valid) throw new ApiError(400, 'Current password is incorrect');

  const passwordHash = await hashPassword(data.newPassword);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
};

export const getAddresses = async (userId: string) => {
  return prisma.address.findMany({ where: { userId }, orderBy: { isDefault: 'desc' } });
};

export const createAddress = async (userId: string, data: z.infer<typeof createAddressSchema>) => {
  if (data.isDefault) {
    await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
  }
  return prisma.address.create({ data: { ...data, userId } });
};

export const updateAddress = async (
  userId: string,
  addressId: string,
  data: z.infer<typeof updateAddressSchema>,
) => {
  const address = await prisma.address.findFirst({ where: { id: addressId, userId } });
  if (!address) throw new ApiError(404, 'Address not found');

  if (data.isDefault) {
    await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
  }
  return prisma.address.update({ where: { id: addressId }, data });
};

export const deleteAddress = async (userId: string, addressId: string) => {
  const address = await prisma.address.findFirst({ where: { id: addressId, userId } });
  if (!address) throw new ApiError(404, 'Address not found');
  await prisma.address.delete({ where: { id: addressId } });
};
