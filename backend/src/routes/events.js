const express = require('express');
const router  = express.Router();
const Event   = require('../models/Event');
const auth    = require('../middleware/auth');

router.use(auth);

// GET all events for the authenticated user
router.get('/', async (req, res) => {
  try {
    const events = await Event.find({ userId: req.userId }).sort({ startDate: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, userId: req.userId });
    if (!event) return res.status(404).json({ message: 'Registro no encontrado' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create event
router.post('/', async (req, res) => {
  const event = new Event({
    name:        req.body.name,
    description: req.body.description,
    startDate:   req.body.startDate,
    endDate:     req.body.endDate,
    tag:         req.body.tag || null,
    userId:      req.userId,
  });

  try {
    const newEvent = await event.save();
    res.status(201).json(newEvent);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update event
router.put('/:id', async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, userId: req.userId });
    if (!event) return res.status(404).json({ message: 'Registro no encontrado' });

    event.name        = req.body.name;
    event.description = req.body.description;
    event.startDate   = req.body.startDate;
    event.endDate     = req.body.endDate;
    event.tag         = req.body.tag || null;

    const updated = await event.save();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE event
router.delete('/:id', async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!event) return res.status(404).json({ message: 'Registro no encontrado' });
    res.json({ message: 'Registro eliminado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
