// Calcula o xG (Expected Goals) baseado na finalização do jogador e na posição do chute no campo
function calculateXg(playerFinishing, pitchX, pitchY) {
    // Distância aproximada até o centro do gol (linha de fundo em x=100, y=50)
    const goalX = 100;
    const goalY = 50;
    
    const distance = Math.sqrt(Math.pow(goalX - pitchX, 2) + Math.pow(goalY - pitchY, 2));
    
    // Quanto mais perto da linha de fundo (x próximo a 100) e centralizado (y próximo a 50), maior o xG base
    let baseXg = 0.5 - (distance / 100);
    if (baseXg < 0.02) baseXg = 0.02; // Chute de muito longe ainda tem uma chance mínima

    // Pondera pelo atributo de finalização do jogador (0 a 100)
    const playerFactor = playerFinishing / 100;
    let finalXg = baseXg * (0.5 + (playerFactor * 0.5));

    // Garante que o xG fique entre 0.01 e 0.95
    if (finalXg > 0.95) finalXg = 0.95;
    if (finalXg < 0.01) finalXg = 0.01;

    return parseFloat(finalXg.toFixed(2));
}

module.exports = { calculateXg };