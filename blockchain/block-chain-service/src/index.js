// src/index.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const fabricRoutes = require('./routes/fabricRoutes');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use('/api', fabricRoutes);

app.listen(PORT, () => {
    console.log(`🚀 Microservicio Fabric escuchando en http://localhost:${PORT}`);
});
