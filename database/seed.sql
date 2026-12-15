USE football_hub;

-- Inserir alguns times de exemplo
INSERT INTO teams (name, short_name, attack_rating, midfield_rating, defense_rating, home_advantage) VALUES
('Dragões FC', 'DRA', 82, 80, 78, 6),
('Águias Metropolitanas', 'AGU', 79, 83, 81, 5);

-- Inserir jogadores para o time 1 (Dragões FC - id 1)
INSERT INTO players (team_id, name, position, finishing, passing, stamina) VALUES
(1, 'Marcos Vinícius', 'GOL', 10, 65, 100),
(1, 'Carlos Eduardo', 'ZAG', 20, 70, 95),
(1, 'Lucas Silva', 'MEI', 65, 85, 90),
(1, 'Gabriel "Gora" Santos', 'ATA', 88, 72, 92);

-- Inserir jogadores para o time 2 (Águias Metropolitanas - id 2)
INSERT INTO players (team_id, name, position, finishing, passing, stamina) VALUES
(2, 'Bruno Farias', 'GOL', 10, 60, 100),
(2, 'Rafael Souza', 'ZAG', 22, 72, 96),
(2, 'Matheus Henrique', 'MEI', 70, 82, 88),
(2, 'Vinícius Junior', 'ATA', 85, 75, 94);