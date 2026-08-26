import prisma from '../config/db.js';

// GET /api/stores - list stores for normal users, with search by name/address
export const getStoresForUser = async (req, res) => {
  try {
    const { search, sortBy = 'name', order = 'asc' } = req.query;
    const userId = req.user.userId;

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { address: { contains: search, mode: 'insensitive' } }
          ]
        }
      : {};

    const allowedSort = ['name', 'address'];
    const orderBy = { [allowedSort.includes(sortBy) ? sortBy : 'name']: order === 'desc' ? 'desc' : 'asc' };

    const stores = await prisma.store.findMany({
      where,
      orderBy,
      include: { ratings: true }
    });

    const formatted = stores.map((store) => {
      const totalRatings = store.ratings.length;
      const avgRating =
        totalRatings > 0
          ? Number((store.ratings.reduce((acc, curr) => acc + curr.value, 0) / totalRatings).toFixed(1))
          : null;

      const userRating = store.ratings.find((r) => r.userId === userId)?.value ?? null;

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        overallRating: avgRating,
        userSubmittedRating: userRating
      };
    });

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve stores', error: error.message });
  }
};

// POST /api/stores/:storeId/rate - submit or update a rating (1-5)
export const rateStore = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { value } = req.body;
    const userId = req.user.userId;

    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) return res.status(404).json({ message: 'Store not found' });

    const rating = await prisma.rating.upsert({
      where: { userId_storeId: { userId, storeId } },
      update: { value },
      create: { userId, storeId, value }
    });

    res.status(200).json(rating);
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit rating', error: error.message });
  }
};
