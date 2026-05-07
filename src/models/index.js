const { sequelize } = require('../config/database');

// Import models
const BloodGroup = require('./BloodGroup');
const VisitType = require('./VisitType');
const AppointmentStatus = require('./AppointmentStatus');
const PaymentStatus = require('./PaymentStatus');
const User = require('./User');
const Patient = require('./Patient');
const Visit = require('./Visit');
const Vital = require('./Vital');
const Billing = require('./Billing');
const Appointment = require('./Appointment');

// Define associations

// Patients → BloodGroups (N:1)
Patient.belongsTo(BloodGroup, { foreignKey: 'blood_group_id', as: 'bloodGroup' });
BloodGroup.hasMany(Patient, { foreignKey: 'blood_group_id' });

// Users (Doctors) → Visits (1:N)
User.hasMany(Visit, { foreignKey: 'doctor_id', as: 'visits' });
Visit.belongsTo(User, { foreignKey: 'doctor_id', as: 'doctor' });

// Patients → Visits (1:N)
Patient.hasMany(Visit, { foreignKey: 'patient_id', as: 'visits' });
Visit.belongsTo(Patient, { foreignKey: 'patient_id', as: 'patient' });

// Visits → VisitTypes (N:1)
Visit.belongsTo(VisitType, { foreignKey: 'visit_type_id', as: 'visitType' });
VisitType.hasMany(Visit, { foreignKey: 'visit_type_id' });

// Visits → PaymentStatus (N:1)
Visit.belongsTo(PaymentStatus, { foreignKey: 'payment_status_id', as: 'paymentStatus' });
PaymentStatus.hasMany(Visit, { foreignKey: 'payment_status_id' });

// Visits → Vitals (1:1)
Visit.hasOne(Vital, { foreignKey: 'visit_id', as: 'vitals' });
Vital.belongsTo(Visit, { foreignKey: 'visit_id' });

// Visits → Billing (1:1)
Visit.hasOne(Billing, { foreignKey: 'visit_id', as: 'billing' });
Billing.belongsTo(Visit, { foreignKey: 'visit_id' });

// Patients → Appointments (1:N)
Patient.hasMany(Appointment, { foreignKey: 'patient_id', as: 'appointments' });
Appointment.belongsTo(Patient, { foreignKey: 'patient_id', as: 'patient' });

// Users (Doctors) → Appointments (1:N)
User.hasMany(Appointment, { foreignKey: 'doctor_id', as: 'appointments' });
Appointment.belongsTo(User, { foreignKey: 'doctor_id', as: 'doctor' });

// Appointments → AppointmentStatus (N:1)
Appointment.belongsTo(AppointmentStatus, { foreignKey: 'status_id', as: 'status' });
AppointmentStatus.hasMany(Appointment, { foreignKey: 'status_id' });

module.exports = {
  sequelize,
  BloodGroup,
  VisitType,
  AppointmentStatus,
  PaymentStatus,
  User,
  Patient,
  Visit,
  Vital,
  Billing,
  Appointment
};
