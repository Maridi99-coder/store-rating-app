import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';

const SALT_ROUNDS = 10;

// helper: compute average rating for a set of stores already fetched with ratings included
const withAvg = (store) => {
  const total = store.ratings.length;
  const avg = total > 0 ? Number((store.ratings.reduce((a, r) => a + r.value, 0) / total).toFixed(1)) : null;
  return { ...store, ratingCount: total, averageRating: avg };
};

// GET /api/admin/dashboard-stats
export const getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count()
    ]);
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch dashboard stats', error: error.message });
  }
};

// POST /api/admin/users - create NORMAL_USER or ADMIN (STORE_OWNER created via /stores)
export const createUser = async (req, res) => {
  try {
    const { name, email, address, password, role } = req.body;
    const finalRole = role && ['ADMIN', 'NORMAL_USER'].includes(role) ? role : 'NORMAL_USER';

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already in use' });

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: { name, email, address, password: hashed, role: finalRole }
    });

    res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create user', error: error.message });
  }
};

// POST /api/admin/stores - create a store and assign/create its owner
export const createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId, ownerName, ownerEmail, ownerPassword } = req.body;

    let finalOwnerId = ownerId;

    // Allow creating a brand-new STORE_OWNER inline if ownerId not supplied
    if (!finalOwnerId) {
      if (!ownerName || !ownerEmail || !ownerPassword) {
        return res.status(400).json({
          message: 'Provide an existing ownerId, or ownerName/ownerEmail/ownerPassword to create a new owner'
        });
      }
      const existingOwner = await prisma.user.findUnique({ where: { email: ownerEmail } });
      if (existingOwner) return res.status(409).json({ message: 'Owner email already in use' });

      const hashed = await bcrypt.hash(ownerPassword, SALT_ROUNDS);
      const newOwner = await prisma.user.create({
        data: {
          name: ownerName,
          email: ownerEmail,
          address: address || '',
          password: hashed,
          role: 'STORE_OWNER'
        }
      });
      finalOwnerId = newOwner.id;
    } else {
      const owner = await prisma.user.findUnique({ where: { id: finalOwnerId } });
      if (!owner) return res.status(404).json({ message: 'Owner not found' });
      if (owner.role !== 'STORE_OWNER') {
        await prisma.user.update({ where: { id: owner.id }, data: { role: 'STORE_OWNER' } });
      }
    }

    const store = await prisma.store.create({
      data: { name, email, address, ownerId: finalOwnerId }
    });

    res.status(201).json(store);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create store', error: error.message });
  }
};

// GET /api/admin/users?search=&role=&sortBy=&order=
export const listUsers = async (req, res) => {
  try {
    const { search, role, sortBy = 'name', order = 'asc' } = req.query;

    const where = {};
    if (role) where.role = role;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } }
      ];
    }

    const allowedSort = ['name', 'email', 'address', 'role', 'createdAt'];
    const orderBy = { [allowedSort.includes(sortBy) ? sortBy : 'name']: order === 'desc' ? 'desc' : 'asc' };

    const users = await prisma.user.findMany({
      where,
      orderBy,
      include: { store: { include: { ratings: true } } }
    });

    const formatted = users.map((u) => {
      let rating = null;
      if (u.role === 'STORE_OWNER' && u.store) {
        const total = u.store.ratings.length;
        rating = total > 0 ? Number((u.store.ratings.reduce((a, r) => a + r.value, 0) / total).toFixed(1)) : null;
      }
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        address: u.address,
        role: u.role,
        rating
      };
    });

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: 'Failed to list users', error: error.message });
  }
};

// GET /api/admin/users/:id
export const getUserDetail = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: { store: { include: { ratings: true } } }
    });
    if (!user) return res.status(404).json({ message: 'User not found' });

    let rating = null;
    if (user.role === 'STORE_OWNER' && user.store) {
      const total = user.store.ratings.length;
      rating = total > 0 ? Number((user.store.ratings.reduce((a, r) => a + r.value, 0) / total).toFixed(1)) : null;
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
      rating
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user', error: error.message });
  }
};

// GET /api/admin/stores?search=&sortBy=&order=
export const listStores = async (req, res) => {
  try {
    const { search, sortBy = 'name', order = 'asc' } = req.query;

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { address: { contains: search, mode: 'insensitive' } }
          ]
        }
      : {};

    const allowedSort = ['name', 'email', 'address', 'createdAt'];
    const orderBy = { [allowedSort.includes(sortBy) ? sortBy : 'name']: order === 'desc' ? 'desc' : 'asc' };

    const stores = await prisma.store.findMany({
      where,
      orderBy,
      include: { ratings: true, owner: { select: { name: true, email: true } } }
    });

    res.json(
      stores.map((s) => {
        const { ratingCount, averageRating } = withAvg(s);
        return {
          id: s.id,
          name: s.name,
          email: s.email,
          address: s.address,
          ownerName: s.owner?.name,
          ratingCount,
          rating: averageRating
        };
      })
    );
  } catch (error) {
    res.status(500).json({ message: 'Failed to list stores', error: error.message });
  }
};
