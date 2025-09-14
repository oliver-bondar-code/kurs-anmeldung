
import express from 'express';
import { Booking, Course } from '../db.js';
import { Op } from 'sequelize';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();


// Buchung anlegen (mit Überlappungsprüfung, Auth, Validierung)
router.post('/', authenticate, async (req, res) => {
  const { userId, courseId } = req.body;
  if (!userId || !courseId) return res.status(400).json({ error: 'Pflichtfelder fehlen' });
  if (req.user.id !== userId && !req.user.isAdmin) return res.status(403).json({ error: 'Nicht erlaubt' });
  const requested = await Course.findByPk(courseId);
  if (!requested) return res.status(404).json({ error: 'Kurs nicht gefunden' });

  // Überlappungsprüfung
  const overlapping = await Booking.findOne({
    where: { userId },
    include: [{
      model: Course,
      where: {
        [Op.or]: [
          {
            start: { [Op.lt]: requested.end },
            end: { [Op.gt]: requested.start }
          }
        ]
      }
    }]
  });
  if (overlapping) return res.status(400).json({ error: 'Zeitüberschneidung mit anderem Kurs' });

  // Teilnehmerlimit prüfen
  const count = await Booking.count({ where: { courseId } });
  if (count >= requested.maxParticipants) return res.status(400).json({ error: 'Kurs ist voll' });

  try {
    const booking = await Booking.create({ userId, courseId });
    res.status(201).json(booking);
  } catch (e) {
    res.status(400).json({ error: 'Fehler bei der Buchung' });
  }
});


// Alle Buchungen eines Nutzers (authentifiziert oder Admin)
router.get('/user/:userId', authenticate, async (req, res) => {
  const { userId } = req.params;
  if (req.user.id !== Number(userId) && !req.user.isAdmin) return res.status(403).json({ error: 'Nicht erlaubt' });
  const bookings = await Booking.findAll({ where: { userId }, include: [Course] });
  res.json(bookings);
});

// Teilnehmerliste für Kurs (nur Admin)
router.get('/userlist/:courseId', authenticate, async (req, res) => {
  if (!req.user.isAdmin) return res.status(403).json({ error: 'Adminrechte erforderlich' });
  const { courseId } = req.params;
  const bookings = await Booking.findAll({ where: { courseId }, include: ['User'] });
  res.json(bookings.map(b => b.User));
});

export default router;
