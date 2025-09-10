const sequelize = require('../config/db');
const { DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');

// User Model
const User = sequelize.define('User', {
  id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  email: { 
    type: DataTypes.STRING, 
    unique: true, 
    allowNull: false 
  },
  password: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  name: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  role: { 
    type: DataTypes.ENUM('user', 'professional', 'admin'),
    defaultValue: 'user'
  }
}, {
  hooks: {
    beforeCreate: async (user) => {
      user.password = await bcrypt.hash(user.password, 10);
    }
  }
});

// Resume Model (REMOVE userId foreign key from here)
const Resume = sequelize.define('Resume', {
  id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  fileUrl: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  fileName: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  status: { 
    type: DataTypes.ENUM('pending', 'reviewed'),
    defaultValue: 'pending'
  }
});

// Review Model (REMOVE foreign keys from here)
const Review = sequelize.define('Review', {
  id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  comments: { 
    type: DataTypes.TEXT, 
    allowNull: false 
  },
  rating: { 
    type: DataTypes.INTEGER, 
    allowNull: false,
    validate: { min: 1, max: 5 } 
  }
});

// Material Model (REMOVE foreign key from here)
const Material = sequelize.define('Material', {
  id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  title: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  fileUrl: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  price: { 
    type: DataTypes.FLOAT, 
    allowNull: false 
  }
});

// Interview Model (REMOVE foreign keys from here)
const Interview = sequelize.define('Interview', {
  id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  scheduledTime: { 
    type: DataTypes.DATE, 
    allowNull: false 
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'completed'),
    defaultValue: 'scheduled'
  }
});


const Purchase = sequelize.define('Purchase', {
  id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  transactionId: { 
    type: DataTypes.STRING, 
    unique: true 
  }
});



// Associations (Define foreign keys HERE only)
User.hasMany(Resume, { foreignKey: 'userId' });
Resume.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Review, { 
  as: 'GivenReviews', 
  foreignKey: 'reviewerId' 
});
Review.belongsTo(User, { 
  as: 'Reviewer', 
  foreignKey: 'reviewerId' 
});

Resume.hasMany(Review, { foreignKey: 'resumeId' });
Review.belongsTo(Resume, { foreignKey: 'resumeId' });

User.hasMany(Material, { 
  foreignKey: 'professionalId' 
});
Material.belongsTo(User, { 
  as: 'Professional', 
  foreignKey: 'professionalId' 
});

Interview.belongsTo(User, { 
  as: 'Candidate', 
  foreignKey: 'candidateId' 
});
Interview.belongsTo(User, { 
  as: 'Professional', 
  foreignKey: 'professionalId' 
});


User.belongsToMany(Material, { 
  through: Purchase,
  foreignKey: 'userId',
  as: 'PurchasedMaterials'
});

Material.belongsToMany(User, { 
  through: Purchase,
  foreignKey: 'materialId',
  as: 'Purchasers'
});

Purchase.belongsTo(User, { foreignKey: 'userId' });
Purchase.belongsTo(Material, { foreignKey: 'materialId' });


module.exports = { User, Resume, Review, Material, Interview ,Purchase};