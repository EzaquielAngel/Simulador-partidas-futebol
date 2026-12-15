const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Rota de Simulação de Partida com Motor xG
router.post('/simulate', async (req, res) => {
    try {
        const { homeTeamId, awayTeamId } = req.body;

        if (!homeTeamId || !awayTeamId) {
            return res.status(400).json({ error: 'Selecione os dois times para a simulação.' });
        }

        // Buscar dados do mandante
        const [homeRows] = await pool.query('SELECT * FROM teams WHERE id = ?', [homeTeamId]);
        // Buscar dados do visitante
        const [awayRows] = await pool.query('SELECT * FROM teams WHERE id = ?', [awayTeamId]);

        if (homeRows.length === 0 || awayRows.length === 0) {
            return res.status(404).json({ error: 'Um ou ambos os times não foram encontrados.' });
        }

        const home = homeRows[0];
        const away = awayRows[0];

        // Lógica do Motor xG (Expected Goals) baseado nos atributos de ataque e defesa
        const homeAttack = Number(home.attack || 80);
        const homeDefense = Number(home.defense || 80);
        const awayAttack = Number(away.attack || 80);
        const awayDefense = Number(away.defense || 80);

        // Cálculo base de xG
        const homeXgNum = Number(((homeAttack * 1.1 - awayDefense * 0.9) / 25).toFixed(2));
        const awayXgNum = Number(((awayAttack * 1.0 - homeDefense * 0.9) / 25).toFixed(2));

        const homeXg = Math.max(0.3, homeXgNum);
        const awayXg = Math.max(0.2, awayXgNum);

        // Simulação de gols baseada em Poisson / Aleatória ponderada pelo xG
        const homeGoals = Math.floor(Math.random() * (homeXg * 1.2 + 1));
        const awayGoals = Math.floor(Math.random() * (awayXg * 1.2 + 1));

        // Gerar eventos realistas para a linha do tempo
        const events = [];
        const possibleMinutes = [12, 24, 38, 51, 67, 74, 83, 89];
        
        // Adicionar gols aos eventos
        for (let i = 0; i < homeGoals; i++) {
            const min = possibleMinutes[i] || (10 + i * 20);
            events.push({
                minute: min,
                description: `⚽ GOOOL da casa! ${home.name} balança as redes.`,
                xg: (Math.random() * 0.4 + 0.3).toFixed(2)
            });
        }

        for (let i = 0; i < awayGoals; i++) {
            const min = possibleMinutes[i + 4] || (15 + i * 20);
            events.push({
                minute: min,
                description: `⚽ GOOOL! ${away.name} marca em jogada trabalhada.`,
                xg: (Math.random() * 0.4 + 0.3).toFixed(2)
            });
        }

        // Ordenar eventos por minuto
        events.sort((a, b) => a.minute - b.minute);

        // Se não houver gols, adicionar um lance de perigo
        if (events.length === 0) {
            events.push({ minute: 42, description: `Estatística: Jogo truncado no meio-campo com forte marcação defensiva.`, xg: '0.15' });
        }

        res.json({
            success: true,
            match: {
                homeTeamName: home.name,
                awayTeamName: away.name,
                homeGoals,
                awayGoals,
                homeXg: homeXg.toFixed(2),
                awayXg: awayXg.toFixed(2)
            },
            events
        });

    } catch (error) {
        console.error('Erro ao simular partida:', error);
        res.status(500).json({ error: 'Erro interno ao processar a simulação.' });
    }
});

module.exports = router;