const Appointment = require('../models/Appointment');

const AGING_FACTOR = 0.1;
const MAX_PRIORITY = 10;
const URGENT_LIMIT = 2; // max 2 urgent requests per user in waiting

exports.createAppointment = async (req, res) => {
  try {
    const { description, basePriority } = req.body;
    
    // Check urgent limit
    if (basePriority === 3) {
      const urgentCount = await Appointment.countDocuments({
        userId: req.user.id,
        basePriority: 3,
        status: 'waiting'
      });
      if (urgentCount >= URGENT_LIMIT) {
        return res.status(400).json({ message: 'Urgent request limit reached. Please wait for them to be processed.' });
      }
    }

    const newAppt = new Appointment({
      userId: req.user.id,
      description,
      basePriority
    });

    await newAppt.save();
    res.status(201).json(newAppt);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

exports.listAppointments = async (req, res) => {
  try {
    // If user is not admin, only show their own
    let query = { status: 'waiting' };
    if (req.user.role !== 'admin') {
      query.userId = req.user.id;
    }

    const appointments = await Appointment.find(query).populate('userId', 'name email').lean();
    
    const now = Date.now();

    // Calculate effective priority
    const calculated = appointments.map(appt => {
      const waitingTimeMs = now - new Date(appt.createdAt).getTime();
      const waitingTimeMins = Math.floor(waitingTimeMs / 60000);
      
      let effectivePriority = appt.basePriority + (waitingTimeMins * AGING_FACTOR);
      if (effectivePriority > MAX_PRIORITY) effectivePriority = MAX_PRIORITY;

      return {
        ...appt,
        waitingTimeMins,
        effectivePriority
      };
    });

    // Sort by Effective Priority (Desc), then FCFS (CreatedAt Asc)
    calculated.sort((a, b) => {
      if (Math.abs(b.effectivePriority - a.effectivePriority) > 0.001) {
        return b.effectivePriority - a.effectivePriority; // Descending priority
      }
      return new Date(a.createdAt) - new Date(b.createdAt); // Ascending time (FCFS)
    });

    res.json(calculated);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

exports.processAppointment = async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Not found' });

    appt.status = 'completed';
    appt.processedAt = Date.now();
    await appt.save();

    res.json({ message: 'Appointment processed', appt });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};
