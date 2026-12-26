// Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app

const { DataTypes } = require('sequelize');

const Blacklist = {
  name: 'Blacklist',

  init(sequelize) {
    this.model = sequelize.define('Blacklist', {
      type: {
        type: DataTypes.ENUM('user', 'guild'),
        allowNull: false,
        validate: {
          isIn: [['user', 'guild']]
        }
      },
      entityId: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      addedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      }
    }, {
      timestamps: false,
      indexes: [
        {
          fields: ['type', 'entityId'],
          unique: true
        }
      ]
    });

    return this.model;
  },

  associate(models) {
    // No associations
  }
};

module.exports = Blacklist;



/**
 * Project: Aquin Bot Suite
 * Owner: Aquin Anil
 * Portfolio: https://v0-aquin.vercel.app
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */