
import express from 'express';
import { Course, Booking } from '../db.js';
import { Op } from 'sequelize';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Alle Kurse abrufen
router.get('/', async (req, res) => {
  const courses = await Course.findAll();
  res.json(courses);
});


// Kurs anlegen (Admin, Validierung)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  const { title, description, start, end, maxParticipants } = req.body;
  if (!title || !start || !end || !maxParticipants) return res.status(400).json({ error: 'Alle Pflichtfelder ausfüllen' });
  if (new Date(end) <= new Date(start)) return res.status(400).json({ error: 'Endzeit muss nach Startzeit liegen' });
  if (maxParticipants < 1) return res.status(400).json({ error: 'Mindestens 1 Teilnehmer' });
  try {
    const course = await Course.create({ title, description, start, end, maxParticipants });
    res.status(201).json(course);
  } catch (e) {
    res.status(400).json({ error: 'Fehler beim Anlegen des Kurses' });
  }
});


// Kurs löschen (Admin)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  const { id } = req.params;
  await Course.destroy({ where: { id } });
  res.status(204).end();
});

// Kurs bearbeiten (Admin, Validierung)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  const { title, description, start, end, maxParticipants } = req.body;
  if (!title || !start || !end || !maxParticipants) return res.status(400).json({ error: 'Alle Pflichtfelder ausfüllen' });
  if (new Date(end) <= new Date(start)) return res.status(400).json({ error: 'Endzeit muss nach Startzeit liegen' });
  if (maxParticipants < 1) return res.status(400).json({ error: 'Mindestens 1 Teilnehmer' });
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ error: 'Kurs nicht gefunden' });
    await course.update({ title, description, start, end, maxParticipants });
    res.json(course);
  } catch (e) {
    res.status(400).json({ error: 'Fehler beim Bearbeiten des Kurses' });
  }
});

export default router;
