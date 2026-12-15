const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Para servir o front-end

// Importar rotas
const matchRoutes = require('./routes/matchRoutes');
const scoutingRoutes = require('./routes/scoutingRoutes');

// Usar rotas
app.use('/api/matches', matchRoutes);
app.use('/api/scouting', scoutingRoutes);

// Rota de status básica
app.get('/api/status', (req, res) => {
    res.json({ status: 'Online', message: 'Football Analytics Hub API funcionando!' });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
});