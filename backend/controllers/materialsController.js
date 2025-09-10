const { Material, User, Purchase } = require('../models');
const { Op } = require('sequelize');
const {materialUpload} = require('../utils/upload');

/**
 * @desc    Create a new study material
 * @route   POST /api/materials
 * @access  Professional
 */


exports.createMaterial = [
  materialUpload.single('materialFile'), // Changed to materialUpload
  async (req, res) => {
    try {
      const { title, description, price } = req.body;
      const professionalId = req.user.id;

      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const material = await Material.create({
        professionalId,
        title,
        description: description || '',
        fileUrl: `/uploads/materials/${req.file.filename}`, // Updated path
        price: parseFloat(price)
      });

      const completeMaterial = await Material.findByPk(material.id, {
        include: [
          {
            model: User,
            as: 'Professional',
            attributes: ['id', 'name', 'email']
          }
        ]
      });

      res.status(201).json(completeMaterial);
    } catch (error) {
      console.error('Error creating material:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
];

/**
 * @desc    Get all materials (marketplace)
 * @route   GET /api/materials
 * @access  Authenticated users
 */
exports.getAllMaterials = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const materials = await Material.findAll({
      include: [
        {
          model: User,
          as: 'Professional',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Check if user purchased each material
    const materialsWithPurchaseStatus = await Promise.all(
      materials.map(async (material) => {
        const purchase = await Purchase.findOne({
          where: {
            materialId: material.id,
            userId: userId
          }
        });
        
        return {
          ...material.toJSON(),
          isPurchased: !!purchase
        };
      })
    );

    res.json(materialsWithPurchaseStatus);
  } catch (error) {
    console.error('Error fetching materials:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * @desc    Get materials uploaded by current professional
 * @route   GET /api/materials/my-materials
 * @access  Professional
 */
exports.getMyMaterials = async (req, res) => {
  try {
    const professionalId = req.user.id;

    const materials = await Material.findAll({
      where: { professionalId },
      include: [
        {
          model: User,
          as: 'Professional',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(materials);
  } catch (error) {
    console.error('Error fetching professional materials:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * @desc    Get single material by ID
 * @route   GET /api/materials/:id
 * @access  Authenticated users
 */
exports.getMaterialById = async (req, res) => {
  try {
    const materialId = req.params.id;
    const userId = req.user.id;

    const material = await Material.findByPk(materialId, {
      include: [
        {
          model: User,
          as: 'Professional',
          attributes: ['id', 'name', 'email', 'bio']
        }
      ]
    });

    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    // Check if user purchased this material
    const purchase = await Purchase.findOne({
      where: {
        materialId: material.id,
        userId: userId
      }
    });

    const materialData = {
      ...material.toJSON(),
      isPurchased: !!purchase
    };

    res.json(materialData);
  } catch (error) {
    console.error('Error fetching material:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * @desc    Purchase a material
 * @route   POST /api/materials/:id/purchase
 * @access  Authenticated users
 */
exports.purchaseMaterial = async (req, res) => {
  try {
    const materialId = req.params.id;
    const userId = req.user.id;

    // Check if material exists
    const material = await Material.findByPk(materialId);
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    // Prevent purchasing own material
    if (material.professionalId === userId) {
      return res.status(403).json({ error: 'Cannot purchase your own material' });
    }

    // Check if already purchased
    const existingPurchase = await Purchase.findOne({
      where: { materialId, userId }
    });

    if (existingPurchase) {
      return res.status(409).json({ error: 'Material already purchased' });
    }

    // Create purchase record
    const purchase = await Purchase.create({
      materialId,
      userId,
      transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    });

    res.status(201).json({ 
      message: 'Material purchased successfully',
      purchase 
    });
  } catch (error) {
    console.error('Error purchasing material:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * @desc    Get purchased materials by user
 * @route   GET /api/materials/purchased
 * @access  Authenticated users
 */
exports.getPurchasedMaterials = async (req, res) => {
  try {
    const userId = req.user.id;

    const purchases = await Purchase.findAll({
      where: { userId },
      include: [
        {
          model: Material,
          include: [
            {
              model: User,
              as: 'Professional',
              attributes: ['id', 'name', 'email']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    const materials = purchases.map(purchase => purchase.Material);

    res.json(materials);
  } catch (error) {
    console.error('Error fetching purchased materials:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * @desc    Update a material
 * @route   PUT /api/materials/:id
 * @access  Professional (owner only)
 */
exports.updateMaterial = async (req, res) => {
  try {
    const materialId = req.params.id;
    const professionalId = req.user.id;
    const { title, description, price } = req.body;

    const material = await Material.findByPk(materialId);
    
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    // Verify ownership
    if (material.professionalId !== professionalId) {
      return res.status(403).json({ error: 'Not authorized to update this material' });
    }

    // Update material
    await material.update({
      title: title || material.title,
      description: description || material.description,
      price: price ? parseFloat(price) : material.price
    });

    res.json(material);
  } catch (error) {
    console.error('Error updating material:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * @desc    Delete a material
 * @route   DELETE /api/materials/:id
 * @access  Professional (owner only) or Admin
 */
exports.deleteMaterial = async (req, res) => {
  try {
    const materialId = req.params.id;
    const userId = req.user.id;
    const role = req.user.role;

    const material = await Material.findByPk(materialId);
    
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    // Verify authorization
    if (material.professionalId !== userId && role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this material' });
    }

    await material.destroy();
    
    res.json({ message: 'Material deleted successfully' });
  } catch (error) {
    console.error('Error deleting material:', error);
    res.status(500).json({ error: 'Server error' });
  }
};