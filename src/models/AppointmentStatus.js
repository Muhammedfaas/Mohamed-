const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AppointmentStatus = sequelize.define('AppointmentStatus', {
  status_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  label: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
    validate: {
      isIn: [['Confirmed', 'Cancelled', 'Attended', 'No-show']]
    }
  }
}, {
  tableName: 'appointment_status',
  timestamps: true,
  paranoid: true,
  deletedAt: 'deleted_at'
});

module.exports = AppointmentStatus;
