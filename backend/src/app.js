const express = require('express');
const cors = require('cors');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(',') }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ message: 'Medical Clinic Portal API is running' }));

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/users.routes'));
app.use('/api/patients', require('./routes/patients.routes'));
app.use('/api/doctors', require('./routes/doctors.routes'));
app.use('/api/clinics', require('./routes/clinics.routes'));
app.use('/api/staff', require('./routes/staff.routes'));
app.use('/api/appointments', require('./routes/appointments.routes'));
app.use('/api/records', require('./routes/records.routes'));
app.use('/api/prescriptions', require('./routes/prescriptions.routes'));
app.use('/api/lab-tests', require('./routes/labTests.routes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
