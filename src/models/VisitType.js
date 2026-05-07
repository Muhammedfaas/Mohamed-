const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const VisitType = sequelize.define('VisitType', {
  visit_type_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  label: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    validate: {
      isIn: [['New', 'Consultation', 'Emergency', 'Follow-up']]
    }
  }
}, {
  tableName: 'visit_types',
  timestamps: true,
  paranoid: true,
  deletedAt: 'deleted_at'
});

module.exports = VisitType;
