const { BloodGroup, VisitType, AppointmentStatus, PaymentStatus, User } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

const getBloodGroups = async (req, res) => {
  try {
    const bloodGroups = await BloodGroup.findAll({
      where: { deleted_at: null },
      order: [['blood_group_name', 'ASC']]
    });
    return successResponse(res, bloodGroups, 'Blood groups retrieved');
  } catch (error) {
    console.error('Get blood groups error:', error);
    return errorResponse(res, 'Failed to retrieve blood groups', 500);
  }
};

const getVisitTypes = async (req, res) => {
  try {
    const visitTypes = await VisitType.findAll({
      where: { deleted_at: null },
      order: [['visit_type_id', 'ASC']]
    });
    return successResponse(res, visitTypes, 'Visit types retrieved');
  } catch (error) {
    console.error('Get visit types error:', error);
    return errorResponse(res, 'Failed to retrieve visit types', 500);
  }
};

const getAppointmentStatuses = async (req, res) => {
  try {
    const statuses = await AppointmentStatus.findAll({
      where: { deleted_at: null },
      order: [['status_id', 'ASC']]
    });
    return successResponse(res, statuses, 'Appointment statuses retrieved');
  } catch (error) {
    console.error('Get appointment statuses error:', error);
    return errorResponse(res, 'Failed to retrieve appointment statuses', 500);
  }
};

const getPaymentStatuses = async (req, res) => {
  try {
    const statuses = await PaymentStatus.findAll({
      where: { deleted_at: null },
      order: [['payment_status_id', 'ASC']]
    });
    return successResponse(res, statuses, 'Payment statuses retrieved');
  } catch (error) {
    console.error('Get payment statuses error:', error);
    return errorResponse(res, 'Failed to retrieve payment statuses', 500);
  }
};

const getDoctors = async (req, res) => {
  try {
    const doctors = await User.findAll({
      where: { role: 'Doctor', is_active: true, deleted_at: null },
      attributes: ['user_id', 'first_name', 'last_name', 'phone'],
      order: [['first_name', 'ASC']]
    });
    return successResponse(res, doctors, 'Doctors retrieved');
  } catch (error) {
    console.error('Get doctors error:', error);
    return errorResponse(res, 'Failed to retrieve doctors', 500);
  }
};

module.exports = {
  getBloodGroups,
  getVisitTypes,
  getAppointmentStatuses,
  getPaymentStatuses,
  getDoctors
};
