const { Op, sequelize, Visit, Patient, User, VisitType, PaymentStatus, Vital, Billing } = require('../models');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');

const createVisit = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { patient_id, doctor_id, visit_type_id, payment_status_id } = req.body;

    // Validate patient exists
    const patient = await Patient.findByPk(patient_id, { transaction });
    if (!patient) {
      await transaction.rollback();
      return errorResponse(res, 'Patient not found', 404);
    }

    // Validate doctor exists and is a Doctor
    const doctor = await User.findOne({
      where: { user_id: doctor_id, role: 'Doctor' },
      transaction
    });
    if (!doctor) {
      await transaction.rollback();
      return errorResponse(res, 'Doctor not found', 404);
    }

    const visit = await Visit.create({
      patient_id,
      doctor_id,
      visit_type_id,
      payment_status_id
    }, { transaction });

    await transaction.commit();

    const visitWithDetails = await Visit.findByPk(visit.visit_id, {
      include: [
        { model: Patient, as: 'patient', attributes: ['first_name', 'last_name'] },
        { model: User, as: 'doctor', attributes: ['first_name', 'last_name'] },
        { model: VisitType, as: 'visitType' },
        { model: PaymentStatus, as: 'paymentStatus' }
      ]
    });

    return successResponse(res, visitWithDetails, 'Visit created successfully', 201);
  } catch (error) {
    await transaction.rollback();
    console.error('Create visit error:', error);
    return errorResponse(res, 'Failed to create visit', 500);
  }
};

const getAllVisits = async (req, res) => {
  try {
    const { page = 1, limit = 20, patient_id, doctor_id, date_from, date_to } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { deleted_at: null };

    if (patient_id) whereClause.patient_id = patient_id;
    if (doctor_id) whereClause.doctor_id = doctor_id;
    if (date_from || date_to) {
      whereClause.visit_date = {};
      if (date_from) whereClause.visit_date[Op.gte] = new Date(date_from);
      if (date_to) whereClause.visit_date[Op.lte] = new Date(date_to);
    }

    const { count, rows: visits } = await Visit.findAndCountAll({
      where: whereClause,
      include: [
        { model: Patient, as: 'patient', attributes: ['first_name', 'last_name', 'phone_number'] },
        { model: User, as: 'doctor', attributes: ['first_name', 'last_name'] },
        { model: VisitType, as: 'visitType', attributes: ['label'] },
        { model: PaymentStatus, as: 'paymentStatus', attributes: ['label'] },
        { model: Vital, as: 'vitals' },
        { model: Billing, as: 'billing' }
      ],
      order: [['visit_date', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const pagination = {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    };

    return paginatedResponse(res, visits, pagination, 'Visits retrieved successfully');
  } catch (error) {
    console.error('Get visits error:', error);
    return errorResponse(res, 'Failed to retrieve visits', 500);
  }
};

const recordVitals = async (req, res) => {
  try {
    const { id } = req.params;
    const vitalData = req.body;

    const visit = await Visit.findByPk(id);
    if (!visit) {
      return errorResponse(res, 'Visit not found', 404);
    }

    // Check if vitals already exist for this visit
    const existingVitals = await Vital.findOne({ where: { visit_id: id } });

    let vital;
    if (existingVitals) {
      await existingVitals.update(vitalData);
      vital = existingVitals;
    } else {
      vital = await Vital.create({
        visit_id: id,
        ...vitalData
      });
    }

    return successResponse(res, vital, 'Vitals recorded successfully');
  } catch (error) {
    console.error('Record vitals error:', error);
    return errorResponse(res, 'Failed to record vitals', 500);
  }
};

const generateBill = async (req, res) => {
  try {
    const { id } = req.params;
    const { service_description, total_amount, discount = 0 } = req.body;

    const visit = await Visit.findByPk(id);
    if (!visit) {
      return errorResponse(res, 'Visit not found', 404);
    }

    // Check if bill already exists
    const existingBill = await Billing.findOne({ where: { visit_id: id } });

    let billing;
    if (existingBill) {
      await existingBill.update({
        service_description,
        total_amount,
        discount
      });
      billing = existingBill;
    } else {
      billing = await Billing.create({
        visit_id: id,
        service_description,
        total_amount,
        discount
      });
    }

    return successResponse(res, billing, 'Invoice generated successfully');
  } catch (error) {
    console.error('Generate bill error:', error);
    return errorResponse(res, 'Failed to generate invoice', 500);
  }
};

const getVisitById = async (req, res) => {
  try {
    const { id } = req.params;

    const visit = await Visit.findByPk(id, {
      include: [
        { model: Patient, as: 'patient' },
        { model: User, as: 'doctor', attributes: ['first_name', 'last_name'] },
        { model: VisitType, as: 'visitType' },
        { model: PaymentStatus, as: 'paymentStatus' },
        { model: Vital, as: 'vitals' },
        { model: Billing, as: 'billing' }
      ]
    });

    if (!visit) {
      return errorResponse(res, 'Visit not found', 404);
    }

    return successResponse(res, visit, 'Visit retrieved successfully');
  } catch (error) {
    console.error('Get visit error:', error);
    return errorResponse(res, 'Failed to retrieve visit', 500);
  }
};

module.exports = {
  createVisit,
  getAllVisits,
  recordVitals,
  generateBill,
  getVisitById
};
