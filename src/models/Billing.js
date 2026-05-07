const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Billing = sequelize.define('Billing', {
  invoice_id: {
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
  service_description: {
    type: DataTypes.TEXT
  },
  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  discount: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0.00,
    validate: {
      min: 0
    }
  },
  net_amount: {
    type: DataTypes.VIRTUAL,
    get() {
      const total = parseFloat(this.getDataValue('total_amount') || 0);
      const discount = parseFloat(this.getDataValue('discount') || 0);
      return parseFloat((total - discount).toFixed(2));
    }
  }
}, {
  tableName: 'billing',
  timestamps: true,
  paranoid: true,
  deletedAt: 'deleted_at',
  validate: {
    discountNotExceedTotal() {
      if (parseFloat(this.discount) > parseFloat(this.total_amount)) {
        throw new Error('Discount cannot exceed total amount');
      }
    }
  }
});

module.exports = Billing;
