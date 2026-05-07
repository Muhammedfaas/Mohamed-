const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Patient = sequelize.define('Patient', {
  patient_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  national_id: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  first_name: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  father_name: {
    type: DataTypes.STRING(50)
  },
  grandfather_name: {
    type: DataTypes.STRING(50)
  },
  last_name: {
    type: DataTypes.STRING(50)
  },
  gender: {
    type: DataTypes.ENUM('Male', 'Female'),
    allowNull: false
  },
  date_of_birth: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  age: {
    type: DataTypes.VIRTUAL,
    get() {
      const dob = this.getDataValue('date_of_birth');
      if (!dob) return null;
      const today = new Date();
      const birthDate = new Date(dob);
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age;
    }
  },
  phone_number: {
    type: DataTypes.STRING(15),
    allowNull: false
  },
  governorate: {
    type: DataTypes.STRING(50)
  },
  city: {
    type: DataTypes.STRING(50)
  },
  address_details: {
    type: DataTypes.TEXT
  },
  emergency_contact_name: {
    type: DataTypes.STRING(100)
  },
  emergency_contact_phone: {
    type: DataTypes.STRING(15)
  },
  blood_group_id: {
    type: DataTypes.INTEGER
  },
  chronic_conditions: {
    type: DataTypes.TEXT
  },
  allergies: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'patients',
  timestamps: true,
  paranoid: true,
  deletedAt: 'deleted_at',
  indexes: [
    { fields: ['national_id'] },
    { fields: ['phone_number'] },
    { fields: ['last_name', 'first_name'] }
  ]
});

module.exports = Patient;
