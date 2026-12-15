const pool = require('../config/db');

// Listar jogadores e estatísticas gerais
async function getScoutingPlayers(req, res) {
    try {
        const [rows] = await pool.query(`
            SELECT p.*, t.name AS team_name 
            FROM players p
            JOIN teams t ON p.team_id = t.id
            ORDER BY p.finishing DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar dados de scouting.' });
    }
}

module.exports = { getScoutingPlayers };