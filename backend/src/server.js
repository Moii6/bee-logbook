require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const mongoose   = require('mongoose');
const authRoutes  = require('./routes/auth');
const eventRoutes = require('./routes/events');

const app = express();

// En producción, restringir CORS al dominio del frontend.
// Render/Vercel: setear CORS_ORIGIN=https://tu-app.vercel.app
const corsOptions = process.env.CORS_ORIGIN
  ? { origin: process.env.CORS_ORIGIN }
  : {};                                   // sin restricción en desarrollo
app.use(cors(corsOptions));
app.use(express.json());

app.use('/api/auth',   authRoutes);
app.use('/api/events', eventRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Conectado a MongoDB');
    app.listen(process.env.PORT, () => {
      console.log(`Servidor corriendo en puerto ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.error('Error conectando a MongoDB:', err.message);
    process.exit(1);
  });
