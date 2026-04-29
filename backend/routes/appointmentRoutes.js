const express = require('express');
const router = express.Router();
const { createAppointment, listAppointments, processAppointment } = require('../controllers/appointmentController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

router.post('/create', authMiddleware, createAppointment);
router.get('/list', authMiddleware, listAppointments);
router.post('/process/:id', authMiddleware, adminMiddleware, processAppointment);

module.exports = router;
