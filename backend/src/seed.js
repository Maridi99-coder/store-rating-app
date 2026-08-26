import 'dotenv/config';
import bcrypt from 'bcryptjs';
import prisma from './config/db.js';

async function main() {
  const pass = await bcrypt.hash('Admin@1234', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Platform System Administrator Account',
      email: 'admin@example.com',
      address: 'HQ Office, Hyderabad',
      password: pass,
      role: 'ADMIN'
    }
  });

  const ownerPass = await bcrypt.hash('Owner@1234', 10);
  const owner = await prisma.user.upsert({
    where: { email: 'owner@example.com' },
    update: {},
    create: {
      name: 'Default Store Owner Demo Account User',
      email: 'owner@example.com',
      address: 'Market Street, Hyderabad',
      password: ownerPass,
      role: 'STORE_OWNER'
    }
  });

  await prisma.store.upsert({
    where: { email: 'store@example.com' },
    update: {},
    create: {
      name: 'Demo Grocery Store',
      email: 'store@example.com',
      address: 'Market Street, Hyderabad',
      ownerId: owner.id
    }
  });

  const userPass = await bcrypt.hash('User@1234', 10);
  await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      name: 'Default Normal User Demo Account Sample',
      email: 'user@example.com',
      address: 'Residential Colony, Hyderabad',
      password: userPass,
      role: 'NORMAL_USER'
    }
  });

  console.log('Seed complete. Logins:');
  console.log('  Admin: admin@example.com / Admin@1234');
  console.log('  Store Owner: owner@example.com / Owner@1234');
  console.log('  Normal User: user@example.com / User@1234');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
