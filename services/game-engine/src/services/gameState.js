const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});

class GameState {
  constructor() {
    this.gameStates = new Map();
  }

  async getGameState(sessionId) {
    return this.gameStates.get(sessionId) || null;
  }

  async saveGameState(sessionId, state) {
    this.gameStates.set(sessionId, {
      ...state,
      lastUpdated: new Date()
    });
    logger.info(`Game state saved for session: ${sessionId}`);
  }

  async updateGameState(sessionId, updates) {
    const currentState = this.gameStates.get(sessionId) || {};
    const updatedState = {
      ...currentState,
      ...updates,
      lastUpdated: new Date()
    };
    this.gameStates.set(sessionId, updatedState);
    return updatedState;
  }

  async deleteGameState(sessionId) {
    this.gameStates.delete(sessionId);
    logger.info(`Game state deleted for session: ${sessionId}`);
  }
}

module.exports = new GameState();
