-- Criação do banco de dados (caso não exista)
CREATE DATABASE IF NOT EXISTS football_hub;
USE football_hub;

-- 1. Tabela de Clubes / Times
CREATE TABLE IF NOT EXISTS teams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    short_name VARCHAR(10) NOT NULL,
    attack_rating INT NOT NULL,  -- De 1 a 100
    midfield_rating INT NOT NULL, -- De 1 a 100
    defense_rating INT NOT NULL,  -- De 1 a 100
    home_advantage INT DEFAULT 5  -- Bônus de mandante
);

-- 2. Tabela de Jogadores do Elenco
CREATE TABLE IF NOT EXISTS players (
    id INT AUTO_INCREMENT PRIMARY KEY,
    team_id INT,
    name VARCHAR(100) NOT NULL,
    position ENUM('GOL', 'ZAG', 'MEI', 'ATA') NOT NULL,
    finishing INT NOT NULL,     -- Atributo para cálculo de xG/gols
    passing INT NOT NULL,       -- Atributo para construção de jogadas
    stamina INT DEFAULT 100,    -- Condição física
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
);

-- 3. Tabela de Partidas Simuladas
CREATE TABLE IF NOT EXISTS matches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    home_team_id INT,
    away_team_id INT,
    home_goals INT DEFAULT 0,
    away_goals INT DEFAULT 0,
    home_xg DECIMAL(4,2) DEFAULT 0.00,
    away_xg DECIMAL(4,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (home_team_id) REFERENCES teams(id),
    FOREIGN KEY (away_team_id) REFERENCES teams(id)
);

-- 4. Tabela de Eventos da Partida (Chutes, Gols, Coordenadas)
CREATE TABLE IF NOT EXISTS match_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    match_id INT,
    player_id INT,
    minute INT NOT NULL,
    event_type VARCHAR(50) NOT NULL, -- 'SHOT', 'GOAL', 'KEY_PASS'
    xg_value DECIMAL(4,2) NOT NULL,  -- Valor de xG da finalização
    pitch_x DECIMAL(5,2),            -- Coordenada X no campo (0 a 100)
    pitch_y DECIMAL(5,2),            -- Coordenada Y no campo (0 a 100)
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
    FOREIGN KEY (player_id) REFERENCES players(id)
);