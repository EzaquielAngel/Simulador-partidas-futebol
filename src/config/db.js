const mysql = require('mysql2');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'SilentHill1997.',
    database: 'football_hub',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

// Recria/Sincroniza as tabelas com os campos exatos exigidos pelo sistema
async function initDatabase() {
    try {
        // Desativa checagem de chave estrangeira temporariamente para recriar
        await pool.query('SET FOREIGN_KEY_CHECKS = 0;');
        await pool.query('DROP TABLE IF EXISTS match_events;');
        await pool.query('DROP TABLE IF EXISTS matches;');
        await pool.query('DROP TABLE IF EXISTS players;');
        await pool.query('DROP TABLE IF EXISTS teams;');
        await pool.query('SET FOREIGN_KEY_CHECKS = 1;');

        // Tabela teams limpa e padronizada
        await pool.query(`
            CREATE TABLE teams (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                country VARCHAR(100) DEFAULT 'Itália (Serie A)',
                attack INT DEFAULT 80,
                defense INT DEFAULT 80
            );
        `);

        // Tabela players
        await pool.query(`
            CREATE TABLE players (
                id INT AUTO_INCREMENT PRIMARY KEY,
                team_id INT,
                name VARCHAR(100) NOT NULL,
                position VARCHAR(20) DEFAULT 'MEI',
                overall INT DEFAULT 75,
                market_value BIGINT DEFAULT 15000000,
                FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
            );
        `);

        // Inserir alguns times iniciais padrão (Ex: Juventus e Milan)
        const [t1] = await pool.query(
            'INSERT INTO teams (name, country, attack, defense) VALUES (?, ?, ?, ?)',
            ['Juventus FC', 'Itália (Serie A)', 85, 88]
        );
        await pool.query('INSERT INTO players (team_id, name, position, overall, market_value) VALUES (?, ?, ?, ?, ?)', 
            [t1.insertId, 'Dusan Vlahovic', 'ATA', 85, 70000000]);
        await pool.query('INSERT INTO players (team_id, name, position, overall, market_value) VALUES (?, ?, ?, ?, ?)', 
            [t1.insertId, 'G. Bremer', 'ZAG', 86, 50000000]);

        const [t2] = await pool.query(
            'INSERT INTO teams (name, country, attack, defense) VALUES (?, ?, ?, ?)',
            ['AC Milan', 'Itália (Serie A)', 84, 82]
        );
        await pool.query('INSERT INTO players (team_id, name, position, overall, market_value) VALUES (?, ?, ?, ?, ?)', 
            [t2.insertId, 'Rafael Leão', 'ATA', 86, 90000000]);
        await pool.query('INSERT INTO players (team_id, name, position, overall, market_value) VALUES (?, ?, ?, ?, ?)', 
            [t2.insertId, 'Theo Hernández', 'LE', 85, 60000000]);

        console.log('✅ Banco de dados limpo, recriado e populado com sucesso!');
    } catch (err) {
        console.error('❌ Erro ao inicializar banco de dados:', err);
    }
}

initDatabase();

module.exports = pool;