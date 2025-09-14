// DB connection setup
import { Sequelize, DataTypes } from 'sequelize';

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './kursanmeldung.sqlite', // Datei wird automatisch angelegt
  logging: false
});

;

// Models
import userModel from './models/user.js';
import courseModel from './models/course.js';
import bookingModel from './models/booking.js';

const User = userModel(sequelize, DataTypes);
const Course = courseModel(sequelize, DataTypes);
const Booking = bookingModel(sequelize, DataTypes);

// Relations
User.hasMany(Booking);
Booking.belongsTo(User);
Course.hasMany(Booking);
Booking.belongsTo(Course);

export { sequelize, User, Course, Booking };
