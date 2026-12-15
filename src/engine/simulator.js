const { calculateXg } = require('./xgModel');

function simulateMatch(homeTeam, awayTeam, homePlayers, awayPlayers) {
    let homeGoals = 0;
    let awayGoals = 0;
    let homeTotalXg = 0;
    let awayTotalXg = 0;
    const events = [];

    // Força geral do time ponderada por meio-campo e ataque
    const homePower = (homeTeam.midfield_rating * 0.6) + (homeTeam.attack_rating * 0.4) + homeTeam.home_advantage;
    const awayPower = (awayTeam.midfield_rating * 0.6) + (awayTeam.attack_rating * 0.4);

    // Simula os 90 minutos em blocos de 10 minutos (9 turnos de jogo)
    for (let minute = 10; minute <= 90; minute += 10) {
        // Sorteia qual time domina este bloco baseado na força
        const totalPower = homePower + awayPower;
        const homeProbability = homePower / totalPower;
        
        const roll = Math.random();
        const isHomeAttack = roll <= homeProbability;

        // Seleciona o time atacante e o defensor
        const attackingTeam = isHomeAttack ? homeTeam : awayTeam;
        const attackingPlayers = isHomeAttack ? homePlayers : awayPlayers;

        // Filtra os atacantes/meias do time para chutar
        const shooters = attackingPlayers.filter(p => p.position === 'ATA' || p.position === 'MEI');
        if (shooters.length === 0) continue;

        // Sorteia um jogador para finalizar
        const shooter = shooters[Math.floor(Math.random() * shooters.length)];

        // Sorteia coordenadas do chute no terço final do campo (x entre 70 e 98, y entre 20 e 80)
        const pitchX = parseFloat((Math.random() * (98 - 70) + 70).toFixed(2));
        const pitchY = parseFloat((Math.random() * (80 - 20) + 20).toFixed(2));

        // Calcula o xG do chute
        const xg = calculateXg(shooter.finishing, pitchX, pitchY);

        // Acumula o xG do time
        if (isHomeAttack) {
            homeTotalXg += xg;
        } else {
            awayTotalXg += xg;
        }

        // Determina se o chute virou gol (compara o xG com um fator de sorte/aleatório)
        const goalRoll = Math.random();
        const isGoal = goalRoll < xg;

        let eventType = 'SHOT';
        if (isGoal) {
            eventType = 'GOAL';
            if (isHomeAttack) {
                homeGoals++;
            } else {
                awayGoals++;
            }
        }

        // Registra o evento da partida
        events.push({
            minute: minute + Math.floor(Math.random() * 5), // Variação realista do minuto
            team_id: attackingTeam.id,
            player_id: shooter.id,
            player_name: shooter.name,
            event_type: eventType,
            xg_value: xg,
            pitch_x: pitchX,
            pitch_y: pitchY
        });
    }

    return {
        home_goals: homeGoals,
        away_goals: awayGoals,
        home_xg: parseFloat(homeTotalXg.toFixed(2)),
        away_xg: parseFloat(awayTotalXg.toFixed(2)),
        events: events
    };
}

module.exports = { simulateMatch };