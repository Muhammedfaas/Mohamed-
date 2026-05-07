const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const BloodGroup = sequelize.define('BloodGroup', {
  blood_group_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  blood_group_name: {
    type: DataTypes.STRING(5),
    allowNull: false,
    unique: true,
    validate: {
      isIn: [['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']]
    }
  }
}, {
  tableName: 'blood_groups',
  timestamps: true,
  paranoid: true,
  deletedAt: 'deleted_at'
});

module.exports = BloodGroup;
