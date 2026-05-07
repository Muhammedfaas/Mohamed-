const { Op, Sequelize, fn, col, literal } = require('sequelize');
const { Patient, Visit, Billing, Appointment, sequelize } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

const getDailyStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Count patients registered today
    const newPatients = await Patient.count({
      where: {
        created_at: { [Op.gte]: today, [Op.lt]: tomorrow },
        deleted_at: null
      }
    });

    // Count visits today
    const visitsToday = await Visit.count({
      where: {
        visit_date: { [Op.gte]: today, [Op.lt]: tomorrow },
        deleted_at: null
      }
    });

    // Calculate revenue today
    const revenueResult = await Billing.findOne({
      attributes: [
        [fn('SUM', literal('total_amount - discount')), 'total']
      ],
      include: [{
        model: Visit,
        as: 'visit',
        attributes: [],
        where: {
          visit_date: { [Op.gte]: today, [Op.lt]: tomorrow },
          deleted_at: null
        }
      }],
      where: { deleted_at: null },
      raw: true
    });
    const revenueToday = parseFloat(revenueResult?.total || 0);

    // Count appointments today
    const appointmentsToday = await Appointment.count({
      where: {
        scheduled_time: { [Op.gte]: today, [Op.lt]: tomorrow },
        deleted_at: null
      }
    });

    return successResponse(res, {
      date: today.toISOString().split('T')[0],
      new_patients: newPatients,
      visits: visitsToday,
      revenue: parseFloat(revenueToday),
      appointments: appointmentsToday
    }, 'Daily statistics retrieved');
  } catch (error) {
    console.error('Daily stats error:', error);
    return errorResponse(res, 'Failed to retrieve daily statistics', 500);
  }
};

const getRevenueStats = async (req, res) => {
  try {
    const { period = 'month' } = req.query;  // day, week, month, year

    let dateFormat, groupBy;
    const now = new Date();

    switch (period) {
      case 'day':
        dateFormat = 'YYYY-MM-DD';
        groupBy = fn('DATE_TRUNC', literal("'day'"), col('visit.visit_date'));
        break;
      case 'week':
        dateFormat = 'YYYY-"W"WW';
        groupBy = fn('DATE_TRUNC', literal("'week'"), col('visit.visit_date'));
        break;
      case 'month':
        dateFormat = 'YYYY-MM';
        groupBy = fn('DATE_TRUNC', literal("'month'"), col('visit.visit_date'));
        break;
      case 'year':
        dateFormat = 'YYYY';
        groupBy = fn('DATE_TRUNC', literal("'year'"), col('visit.visit_date'));
        break;
      default:
        dateFormat = 'YYYY-MM';
        groupBy = fn('DATE_TRUNC', literal("'month'"), col('visit.visit_date'));
    }

    const revenueStats = await Billing.findAll({
      attributes: [
        [groupBy, 'period'],
        [fn('SUM', literal('total_amount - discount')), 'total_revenue'],
        [fn('COUNT', col('invoice_id')), 'invoice_count']
      ],
      include: [{
        model: Visit,
        as: 'visit',
        attributes: [],
        where: { deleted_at: null }
      }],
      where: { deleted_at: null },
      group: ['period'],
      order: [['period', 'ASC']],
      raw: true
    });

    return successResponse(res, {
      period,
      data: revenueStats.map(stat => ({
        period: stat.period,
        revenue: parseFloat(stat.total_revenue) || 0,
        invoices: parseInt(stat.invoice_count) || 0
      }))
    }, 'Revenue statistics retrieved');
  } catch (error) {
    console.error('Revenue stats error:', error);
    return errorResponse(res, 'Failed to retrieve revenue statistics', 500);
  }
};

const getTopChronicConditions = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    // This is a simple approach - for production, consider a separate conditions table
    const patients = await Patient.findAll({
      where: {
        chronic_conditions: { [Op.not]: null, [Op.ne]: '' },
        deleted_at: null
      },
      attributes: ['chronic_conditions'],
      raw: true
    });

    // Parse and count conditions
    const conditionCounts = {};
    patients.forEach(patient => {
      if (patient.chronic_conditions) {
        const conditions = patient.chronic_conditions.split(/[,;]/).map(c => c.trim());
        conditions.forEach(condition => {
          if (condition) {
            conditionCounts[condition] = (conditionCounts[condition] || 0) + 1;
          }
        });
      }
    });

    const sortedConditions = Object.entries(conditionCounts)
      .map(([condition, count]) => ({ condition, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, parseInt(limit));

    return successResponse(res, {
      total_patients_with_conditions: patients.length,
      conditions: sortedConditions
    }, 'Top chronic conditions retrieved');
  } catch (error) {
    console.error('Chronic conditions stats error:', error);
    return errorResponse(res, 'Failed to retrieve chronic conditions', 500);
  }
};

const getVisitTrends = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const visitTrends = await Visit.findAll({
      attributes: [
        [fn('DATE', col('visit_date')), 'date'],
        [fn('COUNT', col('visit_id')), 'count']
      ],
      where: {
        visit_date: { [Op.gte]: startDate },
        deleted_at: null
      },
      group: [fn('DATE', col('visit_date'))],
      order: [[fn('DATE', col('visit_date')), 'ASC']],
      raw: true
    });

    return successResponse(res, {
      days: parseInt(days),
      data: visitTrends.map(trend => ({
        date: trend.date,
        visits: parseInt(trend.count)
      }))
    }, 'Visit trends retrieved');
  } catch (error) {
    console.error('Visit trends error:', error);
    return errorResponse(res, 'Failed to retrieve visit trends', 500);
  }
};

const getOverviewStats = async (req, res) => {
  try {
    const totalPatients = await Patient.count({ where: { deleted_at: null } });
    const totalVisits = await Visit.count({ where: { deleted_at: null } });
    const totalRevenue = await Billing.findOne({
      attributes: [[fn('SUM', literal('total_amount - discount')), 'total']],
      where: { deleted_at: null },
      raw: true
    });
    const totalRevenueValue = parseFloat(totalRevenue?.total || 0);
    const totalAppointments = await Appointment.count({ where: { deleted_at: null } });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const appointmentsToday = await Appointment.count({
      where: {
        scheduled_time: { [Op.gte]: today },
        status_id: 1,  // Confirmed
        deleted_at: null
      }
    });

    return successResponse(res, {
      total_patients: totalPatients,
      total_visits: totalVisits,
      total_revenue: totalRevenueValue,
      total_appointments: totalAppointments,
      appointments_today: appointmentsToday
    }, 'Overview statistics retrieved');
  } catch (error) {
    console.error('Overview stats error:', error);
    return errorResponse(res, 'Failed to retrieve overview statistics', 500);
  }
};

module.exports = {
  getDailyStats,
  getRevenueStats,
  getTopChronicConditions,
  getVisitTrends,
  getOverviewStats
};
