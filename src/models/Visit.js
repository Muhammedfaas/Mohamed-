const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Visit = sequelize.define('Visit', {
  visit_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  patient_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'patients',
      key: 'patient_id'
    },
    onDelete: 'RESTRICT'
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'user_id'
    },
    onDelete: 'RESTRICT'
  },
  visit_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  visit_type_id: {
    type: DataTypes.INTEGER
  },
  payment_status_id: {
    type: DataTypes.INTEGER
  }
}, {
  tableName: 'visits',
  timestamps: true,
  paranoid: true,
  deletedAt: 'deleted_at',
  indexes: [
    { fields: ['patient_id', 'visit_date'] },
    { fields: ['doctor_id', 'visit_date'] },
    { fields: ['visit_date'] }
  ]
});

module.exports = Visit;
