const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Listar todos os times com seus jogadores
router.get('/teams', async (req, res) => {
    try {
        const [teams] = await pool.query('SELECT id, name, country, attack, defense FROM teams ORDER BY name ASC');
        res.json(teams);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao listar times.' });
    }
});

// Buscar elenco completo de um time
router.get('/team/:id', async (req, res) => {
    try {
        const [players] = await pool.query(
            'SELECT id, name, position, overall, market_value, age, history, goals, assists, titles FROM players WHERE team_id = ?', 
            [req.params.id]
        );
        res.json(players);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar elenco.' });
    }
});

// Cadastrar time + jogadores (suporta importação e cadastro manual)
router.post('/teams', async (req, res) => {
    try {
        const { name, country, attack, defense, players } = req.body;
        if (!name) return res.status(400).json({ success: false, error: 'Nome obrigatório.' });

        const [result] = await pool.query(
            'INSERT INTO teams (name, country, attack, defense) VALUES (?, ?, ?, ?)',
            [name.trim(), country || 'Itália', Number(attack) || 80, Number(defense) || 80]
        );
        const newTeamId = result.insertId;

        if (players && Array.isArray(players) && players.length > 0) {
            for (const p of players) {
                await pool.query(
                    `INSERT INTO players (team_id, name, position, overall, market_value, age, history, goals, assists, titles) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        newTeamId,
                        p.name || 'Atleta',
                        p.position || 'MEI',
                        Number(p.overall) || 75,
                        Number(p.market_value) || 15000000,
                        Number(p.age) || 24,
                        p.history || 'Base do Clube',
                        Number(p.goals) || 0,
                        Number(p.assists) || 0,
                        Number(p.titles) || 0
                    ]
                );
            }
        }
        res.json({ success: true, teamId: newTeamId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Atualizar Time
router.put('/teams/:id', async (req, res) => {
    try {
        const { name, country, attack, defense } = req.body;
        await pool.query(
            'UPDATE teams SET name = ?, country = ?, attack = ?, defense = ? WHERE id = ?',
            [name.trim(), country, Number(attack), Number(defense), req.params.id]
        );
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Excluir Time
router.delete('/teams/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM teams WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;