const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PaymentStatus = sequelize.define('PaymentStatus', {
  payment_status_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  label: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
    validate: {
      isIn: [['Paid', 'Unpaid', 'Insurance']]
    }
  }
}, {
  tableName: 'payment_status',
  timestamps: true,
  paranoid: true,
  deletedAt: 'deleted_at'
});

module.exports = PaymentStatus;
