const pool = require('../config/db');
const { simulateMatch } = require('../engine/simulator');

// Simular uma nova partida entre dois times
async function simulateAndSaveMatch(req, res) {
    const { home_team_id, away_team_id } = req.body;

    if (!home_team_id || !away_team_id) {
        return res.status(400).json({ error: 'Informe o home_team_id e o away_team_id' });
    }

    try {
        // 1. Buscar dados dos times
        const [teams] = await pool.query('SELECT * FROM teams WHERE id IN (?, ?)', [home_team_id, away_team_id]);
        const homeTeam = teams.find(t => t.id == home_team_id);
        const awayTeam = teams.find(t => t.id == away_team_id);

        if (!homeTeam || !awayTeam) {
            return res.status(404).json({ error: 'Um ou ambos os times não foram encontrados.' });
        }

        // 2. Buscar elencos dos dois times
        const [homePlayers] = await pool.query('SELECT * FROM players WHERE team_id = ?', [home_team_id]);
        const [awayPlayers] = await pool.query('SELECT * FROM players WHERE team_id = ?', [away_team_id]);

        // 3. Rodar o motor de simulação
        const matchResult = simulateMatch(homeTeam, awayTeam, homePlayers, awayPlayers);

        // 4. Salvar a partida na tabela 'matches'
        const [matchInsert] = await pool.query(
            `INSERT INTO matches (home_team_id, away_team_id, home_goals, away_goals, home_xg, away_xg) VALUES (?, ?, ?, ?, ?, ?)`,
            [home_team_id, away_team_id, matchResult.home_goals, matchResult.away_goals, matchResult.home_xg, matchResult.away_xg]
        );
        const matchId = matchInsert.insertId;

        // 5. Salvar cada evento gerado na tabela 'match_events'
        for (const event of matchResult.events) {
            await pool.query(
                `INSERT INTO match_events (match_id, player_id, minute, event_type, xg_value, pitch_x, pitch_y) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [matchId, event.player_id, event.minute, event.event_type, event.xg_value, event.pitch_x, event.pitch_y]
            );
        }

        res.json({
            message: 'Partida simulada e salva com sucesso!',
            match_id: matchId,
            teams: { home: homeTeam.name, away: awayTeam.name },
            result: {
                score: `${matchResult.home_goals} x ${matchResult.away_goals}`,
                xg: `${matchResult.home_xg} x ${matchResult.away_xg}`
            },
            events: matchResult.events
        });

    } catch (error) {
        console.error('Erro ao simular partida:', error);
        res.status(500).json({ error: 'Erro interno ao processar a simulação.' });
    }
}

// Listar histórico de partidas salvas
async function getMatchesHistory(req, res) {
    try {
        const [rows] = await pool.query(`
            SELECT m.*, 
                   t1.name AS home_name, t2.name AS away_name 
            FROM matches m
            JOIN teams t1 ON m.home_team_id = t1.id
            JOIN teams t2 ON m.away_team_id = t2.id
            ORDER BY m.created_at DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar histórico de partidas.' });
    }
}

module.exports = { simulateAndSaveMatch, getMatchesHistory };