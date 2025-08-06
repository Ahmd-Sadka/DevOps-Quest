const { v4: uuidv4 } = require('uuid');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});

class QuestManager {
  constructor() {
    this.activeQuests = new Map();
    this.questTemplates = new Map();
    this.loadQuestTemplates();
  }

  loadQuestTemplates() {
    const templates = [
      {
        id: 'quest1',
        title: 'Fix the Broken Pipeline',
        description: 'A critical CI/CD pipeline is broken. Fix it to deploy the latest release.',
        difficulty: 'beginner',
        tools: ['jenkins', 'git', 'docker'],
        rewards: { xp: 100, badge: 'Pipeline Fixer' }
      },
      {
        id: 'quest2',
        title: 'Scale the Kubernetes Cluster',
        description: 'The cluster is under heavy load. Implement auto-scaling to handle the traffic spike.',
        difficulty: 'advanced',
        tools: ['kubernetes', 'helm', 'prometheus'],
        rewards: { xp: 300, badge: 'Cluster Scaler' }
      },
      {
        id: 'quest3',
        title: 'Debug the Slow Microservice',
        description: 'A microservice is responding slowly. Identify and fix the bottleneck.',
        difficulty: 'intermediate',
        tools: ['jaeger', 'zipkin', 'prometheus'],
        rewards: { xp: 200, badge: 'Microservice Debugger' }
      }
    ];

    templates.forEach(template => {
      this.questTemplates.set(template.id, template);
    });
  }

  async getActiveQuests(playerId) {
    return Array.from(this.activeQuests.values()).filter(q => q.playerId === playerId && q.status === 'active');
  }

  async startQuest(questId, options) {
    const template = this.questTemplates.get(questId);
    if (!template) {
      throw new Error('Quest not found');
    }

    const questInstance = {
      id: uuidv4(),
      questId,
      playerId: options.playerId,
      teamId: options.teamId || null,
      status: 'active',
      startedAt: new Date(),
      progress: 0,
      rewards: template.rewards
    };

    this.activeQuests.set(questInstance.id, questInstance);
    logger.info(`Quest started: ${questInstance.id}`, { questInstance });
    return questInstance;
  }

  async submitSolution(instanceId, solution, metadata) {
    const questInstance = this.activeQuests.get(instanceId);
    if (!questInstance) {
      throw new Error('Quest instance not found');
    }

    const isCorrect = this.validateSolution(solution);

    if (isCorrect) {
      questInstance.status = 'completed';
      questInstance.completedAt = new Date();
      questInstance.progress = 100;
      logger.info(`Quest completed: ${instanceId}`, { questInstance });
      return {
        success: true,
        message: 'Congratulations! Quest completed.',
        rewards: questInstance.rewards,
        nextQuests: this.getNextQuests(questInstance.questId)
      };
    } else {
      return {
        success: false,
        message: 'Solution incorrect. Try again.',
        rewards: null,
        nextQuests: []
      };
    }
  }

  validateSolution(solution) {
    return solution && solution.toLowerCase().includes('fix');
  }

  getNextQuests(currentQuestId) {
    return Array.from(this.questTemplates.values()).filter(q => q.id !== currentQuestId);
  }

  async getAvailableChallenges({ playerId, difficulty, teamId }) {
    return Array.from(this.questTemplates.values()).filter(q => q.difficulty === difficulty);
  }

  async getChallengeLeaderboard(challengeId, limit = 10) {
    return [
      { player: 'Alice', time: '5m 30s', score: 95 },
      { player: 'Bob', time: '6m 10s', score: 90 },
      { player: 'Charlie', time: '7m 0s', score: 85 }
    ].slice(0, limit);
  }
}

module.exports = new QuestManager();
