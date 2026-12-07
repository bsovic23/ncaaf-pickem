export const playoffGames = [
  // FIRST ROUND
  { id: 'R1', round: 'First Round', points: 5, team1: 'Notre Dame', team2: 'Indiana', colorTeam1: '#0c2340', colorTeam2: '#990000', winner: null, nextGameId: 'Q1', nextGameSlot: 'team2' },
  { id: 'R2', round: 'First Round', points: 5, team1: 'Penn State', team2: 'SMU', colorTeam1: '#041e42', colorTeam2: '#cc0033', winner: null, nextGameId: 'Q2', nextGameSlot: 'team2' },
  { id: 'R3', round: 'First Round', points: 5, team1: 'Texas', team2: 'Clemson', colorTeam1: '#bf5700', colorTeam2: '#f56600', winner: null, nextGameId: 'Q3', nextGameSlot: 'team2' },
  { id: 'R4', round: 'First Round', points: 5, team1: 'Ohio State', team2: 'Tennessee', colorTeam1: '#bb0000', colorTeam2: '#ff8200', winner: null, nextGameId: 'Q4', nextGameSlot: 'team2' },

  // QUARTERFINALS
  { id: 'Q1', round: 'Quarterfinal', points: 6, team1: 'Oregon', team2: null, colorTeam1: '#154733', colorTeam2: null, winner: null, nextGameId: 'S1', nextGameSlot: 'team1' },
  { id: 'Q2', round: 'Quarterfinal', points: 6, team1: 'Georgia', team2: null, colorTeam1: '#ba0c2f', colorTeam2: null, winner: null, nextGameId: 'S1', nextGameSlot: 'team2' },
  { id: 'Q3', round: 'Quarterfinal', points: 6, team1: 'Boise State', team2: null, colorTeam1: '#0033a0', colorTeam2: null, winner: null, nextGameId: 'S2', nextGameSlot: 'team1' },
  { id: 'Q4', round: 'Quarterfinal', points: 6, team1: 'Arizona State', team2: null, colorTeam1: '#8c1d40', colorTeam2: null, winner: null, nextGameId: 'S2', nextGameSlot: 'team2' },

  // SEMIFINALS
  { id: 'S1', round: 'Semifinal', points: 8, team1: null, team2: null, colorTeam1: null, colorTeam2: null, winner: null, nextGameId: 'C', nextGameSlot: 'team1' },
  { id: 'S2', round: 'Semifinal', points: 8, team1: null, team2: null, colorTeam1: null, colorTeam2: null, winner: null, nextGameId: 'C', nextGameSlot: 'team2' },

  // CHAMPIONSHIP
  { id: 'C', round: 'Championship', points: 10, team1: null, team2: null, colorTeam1: null, colorTeam2: null, winner: null, nextGameId: null, nextGameSlot: null },
];