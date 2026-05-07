const { Op } = require('sequelize');
const { Patient, BloodGroup, Visit, Vital, Billing, User } = require('../models');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');

// Valid National ID format (adjust regex based on your country's format)
const validateNationalId = (nationalId) => {
  // Example: 10-15 digits
  const regex = /^\d{10,15}$/;
  return regex.test(nationalId);
};

const createPatient = async (req, res) => {
  try {
    const patientData = req.body;

    // Validate National ID format
    if (!validateNationalId(patientData.national_id)) {
      return errorResponse(res, 'National ID must be 10-15 digits', 400);
    }

    // Check for duplicate National ID
    const existingPatient = await Patient.findOne({
      where: { national_id: patientData.national_id }
    });

    if (existingPatient) {
      return errorResponse(res, 'Patient with this National ID already exists', 409);
    }

    const patient = await Patient.create(patientData);
    const patientWithBloodGroup = await Patient.findByPk(patient.patient_id, {
      include: [{ model: BloodGroup, as: 'bloodGroup' }]
    });

    return successResponse(res, patientWithBloodGroup, 'Patient registered successfully', 201);
  } catch (error) {
    console.error('Create patient error:', error);
    return errorResponse(res, 'Failed to register patient', 500);
  }
};

const getAllPatients = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, sortBy = 'created_at', order = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { deleted_at: null };
    
    if (search) {
      whereClause[Op.or] = [
        { first_name: { [Op.iLike]: `%${search}%` } },
        { last_name: { [Op.iLike]: `%${search}%` } },
        { national_id: { [Op.iLike]: `%${search}%` } },
        { phone_number: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { count, rows: patients } = await Patient.findAndCountAll({
      where: whereClause,
      include: [{ model: BloodGroup, as: 'bloodGroup', attributes: ['blood_group_name'] }],
      order: [[sortBy, order]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const pagination = {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    };

    return paginatedResponse(res, patients, pagination, 'Patients retrieved successfully');
  } catch (error) {
    console.error('Get patients error:', error);
    return errorResponse(res, 'Failed to retrieve patients', 500);
  }
};

const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;

    const patient = await Patient.findByPk(id, {
      include: [
        { model: BloodGroup, as: 'bloodGroup' },
        {
          model: Visit,
          as: 'visits',
          include: [
            { model: User, as: 'doctor', attributes: ['first_name', 'last_name'] },
            { model: Vital, as: 'vitals' },
            { model: Billing, as: 'billing' }
          ],
          order: [['visit_date', 'DESC']]
        }
      ]
    });

    if (!patient) {
      return errorResponse(res, 'Patient not found', 404);
    }

    return successResponse(res, patient, 'Patient retrieved successfully');
  } catch (error) {
    console.error('Get patient error:', error);
    return errorResponse(res, 'Failed to retrieve patient', 500);
  }
};

const updatePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Prevent updating national_id if it would cause duplicate
    if (updateData.national_id) {
      const existingPatient = await Patient.findOne({
        where: {
          national_id: updateData.national_id,
          patient_id: { [Op.ne]: id }
        }
      });

      if (existingPatient) {
        return errorResponse(res, 'National ID already in use by another patient', 409);
      }
    }

    const patient = await Patient.findByPk(id);
    if (!patient) {
      return errorResponse(res, 'Patient not found', 404);
    }

    await patient.update(updateData);

    const updatedPatient = await Patient.findByPk(id, {
      include: [{ model: BloodGroup, as: 'bloodGroup' }]
    });

    return successResponse(res, updatedPatient, 'Patient updated successfully');
  } catch (error) {
    console.error('Update patient error:', error);
    return errorResponse(res, 'Failed to update patient', 500);
  }
};

const getPatientHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const patient = await Patient.findByPk(id, {
      include: [
        {
          model: Visit,
          as: 'visits',
          include: [
            { model: User, as: 'doctor', attributes: ['first_name', 'last_name'] },
            { model: Vital, as: 'vitals' },
            { model: Billing, as: 'billing' }
          ],
          order: [['visit_date', 'DESC']]
        }
      ]
    });

    if (!patient) {
      return errorResponse(res, 'Patient not found', 404);
    }

    return successResponse(res, {
      patient_id: patient.patient_id,
      full_name: `${patient.first_name} ${patient.last_name || ''}`,
      visits: patient.visits
    }, 'Patient history retrieved successfully');
  } catch (error) {
    console.error('Get patient history error:', error);
    return errorResponse(res, 'Failed to retrieve patient history', 500);
  }
};

const deletePatient = async (req, res) => {
  try {
    const { id } = req.params;

    const patient = await Patient.findByPk(id);
    if (!patient) {
      return errorResponse(res, 'Patient not found', 404);
    }

    // Soft delete (paranoid mode)
    await patient.destroy();

    return successResponse(res, null, 'Patient deleted successfully');
  } catch (error) {
    console.error('Delete patient error:', error);
    return errorResponse(res, 'Failed to delete patient', 500);
  }
};

module.exports = {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  getPatientHistory,
  deletePatient
};
