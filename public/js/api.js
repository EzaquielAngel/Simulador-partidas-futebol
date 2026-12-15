const API_BASE = 'http://localhost:3000/api';

async function fetchTeams() {
    try {
        const res = await fetch(`${API_BASE}/scouting/teams`);
        return await res.json();
    } catch (e) { return []; }
}

async function fetchTeamSquad(teamId) {
    try {
        const res = await fetch(`${API_BASE}/scouting/team/${teamId}`);
        return await res.json();
    } catch (e) { return []; }
}

async function simulateMatchAPI(homeTeamId, awayTeamId) {
    try {
        const res = await fetch(`${API_BASE}/matches/simulate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ homeTeamId, awayTeamId })
        });
        return await res.json();
    } catch (e) { return null; }
}

async function createTeamAPI(teamData) {
    try {
        const res = await fetch(`${API_BASE}/scouting/teams`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(teamData)
        });
        return await res.json();
    } catch (e) { return { success: false }; }
}

async function updateTeamAPI(teamId, teamData) {
    try {
        const res = await fetch(`${API_BASE}/scouting/teams/${teamId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(teamData)
        });
        return await res.json();
    } catch (e) { return { success: false }; }
}

async function deleteTeamAPI(teamId) {
    try {
        const res = await fetch(`${API_BASE}/scouting/teams/${teamId}`, {
            method: 'DELETE'
        });
        return await res.json();
    } catch (e) { return { success: false }; }
}