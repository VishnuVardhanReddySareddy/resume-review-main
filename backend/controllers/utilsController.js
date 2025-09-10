const { Resume, Review, Material, User } = require('../models');

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    
    let stats = {};
    
    if (role === 'user') {
      const [resumeCount, reviewCount, purchasedMaterials] = await Promise.all([
        Resume.count({ where: { userId } }),
        Review.count({ 
          include: [{
            model: Resume,
            where: { userId }
          }]
        }),
        // Add purchased materials count when implemented
        0 // Placeholder
      ]);
      
      stats = { resumeCount, reviewCount, purchasedMaterials };
      
    } else if (role === 'professional') {
      const [givenReviews, materialsCount, totalEarnings] = await Promise.all([
        Review.count({ where: { reviewerId: userId } }),
        Material.count({ where: { professionalId: userId } }),
        // Calculate earnings from purchases
        0 // Placeholder
      ]);
      
      stats = { givenReviews, materialsCount, totalEarnings };
    }
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Search functionality
exports.searchResumes = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({ error: 'Search query required' });
    }
    
    const resumes = await Resume.findAll({
      where: {
        fileName: {
          [Op.like]: `%${query}%`
        }
      },
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email']
        }
      ]
    });
    
    res.json(resumes);
  } catch (error) {
    console.error('Error searching resumes:', error);
    res.status(500).json({ error: 'Server error' });
  }
};