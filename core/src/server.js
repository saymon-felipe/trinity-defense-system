const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./core/auth/auth.routes');
const vestaRoutes = require('./modules/vesta/vesta.routes');

const app = express();

app.use(morgan('dev'));

app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/vesta', vestaRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[AMADEUS MAINFRAME] Sistema Core operando na porta ${PORT}`);
});