import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
    },
  });

  // Create customer user
  const customerPassword = await bcrypt.hash('customer123', 12);
  const customer = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      email: 'customer@example.com',
      passwordHash: customerPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: 'CUSTOMER',
    },
  });

  // Create categories
  const electronics = await prisma.category.upsert({
    where: { slug: 'electronics' },
    update: {},
    create: {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Electronic devices and accessories',
    },
  });

  const clothing = await prisma.category.upsert({
    where: { slug: 'clothing' },
    update: {},
    create: {
      name: 'Clothing',
      slug: 'clothing',
      description: 'Fashion and apparel',
    },
  });

  const books = await prisma.category.upsert({
    where: { slug: 'books' },
    update: {},
    create: {
      name: 'Books',
      slug: 'books',
      description: 'Books and publications',
    },
  });

  // Create products
  await prisma.product.upsert({
    where: { sku: 'LAPTOP-001' },
    update: {},
    create: {
      name: 'Pro Laptop 15"',
      slug: 'pro-laptop-15',
      description: 'High-performance laptop with 16GB RAM and 512GB SSD',
      price: 1299.99,
      comparePrice: 1499.99,
      sku: 'LAPTOP-001',
      stock: 50,
      isActive: true,
      isFeatured: true,
      categoryId: electronics.id,
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800',
            altText: 'Pro Laptop 15 inch',
            position: 0,
          },
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { sku: 'PHONE-001' },
    update: {},
    create: {
      name: 'Smartphone X12',
      slug: 'smartphone-x12',
      description: '6.5" display, 256GB storage, 5G enabled',
      price: 799.99,
      sku: 'PHONE-001',
      stock: 100,
      isActive: true,
      isFeatured: true,
      categoryId: electronics.id,
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800',
            altText: 'Smartphone X12',
            position: 0,
          },
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { sku: 'TSHIRT-001' },
    update: {},
    create: {
      name: 'Classic Cotton T-Shirt',
      slug: 'classic-cotton-tshirt',
      description: '100% organic cotton, available in multiple colors',
      price: 29.99,
      sku: 'TSHIRT-001',
      stock: 200,
      isActive: true,
      isFeatured: false,
      categoryId: clothing.id,
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
            altText: 'Classic Cotton T-Shirt',
            position: 0,
          },
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { sku: 'JEANS-001' },
    update: {},
    create: {
      name: 'Slim Fit Jeans',
      slug: 'slim-fit-jeans',
      description: 'Modern slim fit denim jeans with stretch technology',
      price: 79.99,
      comparePrice: 99.99,
      sku: 'JEANS-001',
      stock: 150,
      isActive: true,
      isFeatured: true,
      categoryId: clothing.id,
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800',
            altText: 'Slim Fit Jeans',
            position: 0,
          },
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { sku: 'BOOK-001' },
    update: {},
    create: {
      name: 'TypeScript Deep Dive',
      slug: 'typescript-deep-dive',
      description: 'Comprehensive guide to TypeScript for modern web development',
      price: 39.99,
      sku: 'BOOK-001',
      stock: 75,
      isActive: true,
      isFeatured: false,
      categoryId: books.id,
      images: {
        create: [
          {
            url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800',
            altText: 'TypeScript Deep Dive Book',
            position: 0,
          },
        ],
      },
    },
  });

  // Create an address for customer
  await prisma.address.create({
    data: {
      userId: customer.id,
      line1: '123 Main Street',
      city: 'New York',
      state: 'NY',
      postalCode: '10001',
      country: 'US',
      isDefault: true,
    },
  });

  console.log('Seed completed!');
  console.log('Admin: admin@example.com / admin123');
  console.log('Customer: customer@example.com / customer123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
