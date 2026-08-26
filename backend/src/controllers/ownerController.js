import prisma from '../config/db.js';

// GET /api/owner/dashboard - store metrics + list of raters for the logged-in owner's store
export const getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.userId;

    const store = await prisma.store.findUnique({
      where: { ownerId },
      include: {
        ratings: {
          include: { user: { select: { id: true, name: true, email: true, address: true } } },
          orderBy: { updatedAt: 'desc' }
        }
      }
    });

    if (!store) return res.status(404).json({ message: 'No store assigned to this owner' });

    const total = store.ratings.length;
    const averageRating = total > 0 ? Number((store.ratings.reduce((a, r) => a + r.value, 0) / total).toFixed(1)) : null;

    res.json({
      store: { id: store.id, name: store.name, email: store.email, address: store.address },
      averageRating,
      totalRatings: total,
      raters: store.ratings.map((r) => ({
        ratingId: r.id,
        value: r.value,
        submittedAt: r.updatedAt,
        user: r.user
      }))
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load owner dashboard', error: error.message });
  }
};
