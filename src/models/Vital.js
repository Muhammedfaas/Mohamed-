const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Vital = sequelize.define('Vital', {
  vital_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  visit_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: 'visits',
      key: 'visit_id'
    },
    onDelete: 'CASCADE'
  },
  blood_pressure: {
    type: DataTypes.STRING(10)
  },
  temperature: {
    type: DataTypes.DECIMAL(4, 1),
    validate: {
      min: 30,
      max: 45
    }
  },
  weight_kg: {
    type: DataTypes.DECIMAL(5, 2),
    validate: {
      min: 0,
      max: 500
    }
  },
  height_cm: {
    type: DataTypes.DECIMAL(5, 2),
    validate: {
      min: 0,
      max: 300
    }
  },
  heart_rate_bpm: {
    type: DataTypes.INTEGER,
    validate: {
      min: 30,
      max: 250
    }
  }
}, {
  tableName: 'vitals',
  timestamps: true,
  paranoid: true,
  deletedAt: 'deleted_at'
});

module.exports = Vital;
