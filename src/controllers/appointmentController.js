const { Op } = require('sequelize');
const { Appointment, Patient, User, AppointmentStatus } = require('../models');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');

const createAppointment = async (req, res) => {
  try {
    const { patient_id, doctor_id, scheduled_time, notes } = req.body;

    // Validate patient
    const patient = await Patient.findByPk(patient_id);
    if (!patient) {
      return errorResponse(res, 'Patient not found', 404);
    }

    // Validate doctor
    const doctor = await User.findOne({ where: { user_id: doctor_id, role: 'Doctor' } });
    if (!doctor) {
      return errorResponse(res, 'Doctor not found', 404);
    }

    // Check for scheduling conflicts (appointments within 30 minutes)
    const scheduledDate = new Date(scheduled_time);
    const thirtyMinutesBefore = new Date(scheduledDate.getTime() - 30 * 60000);
    const thirtyMinutesAfter = new Date(scheduledDate.getTime() + 30 * 60000);

    const conflictingAppointment = await Appointment.findOne({
      where: {
        doctor_id,
        scheduled_time: {
          [Op.between]: [thirtyMinutesBefore, thirtyMinutesAfter]
        },
        deleted_at: null,
        status_id: {
          [Op.notIn]: [2, 4]  // Not cancelled or no-show
        }
      }
    });

    if (conflictingAppointment) {
      return errorResponse(res, 'Doctor has a conflicting appointment within 30 minutes', 409);
    }

    const appointment = await Appointment.create({
      patient_id,
      doctor_id,
      scheduled_time,
      notes,
      status_id: 1  // Confirmed by default
    });

    const appointmentWithDetails = await Appointment.findByPk(appointment.appointment_id, {
      include: [
        { model: Patient, as: 'patient', attributes: ['first_name', 'last_name', 'phone_number'] },
        { model: User, as: 'doctor', attributes: ['first_name', 'last_name'] },
        { model: AppointmentStatus, as: 'status' }
      ]
    });

    return successResponse(res, appointmentWithDetails, 'Appointment booked successfully', 201);
  } catch (error) {
    console.error('Create appointment error:', error);
    return errorResponse(res, 'Failed to book appointment', 500);
  }
};

const getAllAppointments = async (req, res) => {
  try {
    const { page = 1, limit = 20, patient_id, doctor_id, date_from, date_to, status_id } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { deleted_at: null };
    
    if (patient_id) whereClause.patient_id = patient_id;
    if (doctor_id) whereClause.doctor_id = doctor_id;
    if (status_id) whereClause.status_id = status_id;
    if (date_from || date_to) {
      whereClause.scheduled_time = {};
      if (date_from) whereClause.scheduled_time[Op.gte] = new Date(date_from);
      if (date_to) whereClause.scheduled_time[Op.lte] = new Date(date_to);
    }

    const { count, rows: appointments } = await Appointment.findAndCountAll({
      where: whereClause,
      include: [
        { model: Patient, as: 'patient', attributes: ['first_name', 'last_name', 'phone_number'] },
        { model: User, as: 'doctor', attributes: ['first_name', 'last_name'] },
        { model: AppointmentStatus, as: 'status' }
      ],
      order: [['scheduled_time', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const pagination = {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    };

    return paginatedResponse(res, appointments, pagination, 'Appointments retrieved successfully');
  } catch (error) {
    console.error('Get appointments error:', error);
    return errorResponse(res, 'Failed to retrieve appointments', 500);
  }
};

const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status_id, notes } = req.body;

    const appointment = await Appointment.findByPk(id);
    if (!appointment) {
      return errorResponse(res, 'Appointment not found', 404);
    }

    const updateData = {};
    if (status_id) updateData.status_id = status_id;
    if (notes !== undefined) updateData.notes = notes;

    await appointment.update(updateData);

    const updatedAppointment = await Appointment.findByPk(id, {
      include: [
        { model: Patient, as: 'patient', attributes: ['first_name', 'last_name'] },
        { model: User, as: 'doctor', attributes: ['first_name', 'last_name'] },
        { model: AppointmentStatus, as: 'status' }
      ]
    });

    return successResponse(res, updatedAppointment, 'Appointment updated successfully');
  } catch (error) {
    console.error('Update appointment error:', error);
    return errorResponse(res, 'Failed to update appointment', 500);
  }
};

const getUpcomingAppointments = async (req, res) => {
  try {
    const { doctor_id, days = 7 } = req.query;
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + parseInt(days));

    const whereClause = {
      scheduled_time: {
        [Op.gte]: today,
        [Op.lte]: futureDate
      },
      deleted_at: null,
      status_id: 1  // Confirmed
    };

    if (doctor_id) whereClause.doctor_id = doctor_id;

    const appointments = await Appointment.findAll({
      where: whereClause,
      include: [
        { model: Patient, as: 'patient', attributes: ['first_name', 'last_name', 'phone_number'] },
        { model: User, as: 'doctor', attributes: ['first_name', 'last_name'] },
        { model: AppointmentStatus, as: 'status' }
      ],
      order: [['scheduled_time', 'ASC']]
    });

    return successResponse(res, appointments, 'Upcoming appointments retrieved');
  } catch (error) {
    console.error('Get upcoming appointments error:', error);
    return errorResponse(res, 'Failed to retrieve upcoming appointments', 500);
  }
};

module.exports = {
  createAppointment,
  getAllAppointments,
  updateAppointmentStatus,
  getUpcomingAppointments
};
