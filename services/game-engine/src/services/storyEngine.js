const { v4: uuidv4 } = require('uuid');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});

class StoryEngine {
  constructor() {
    this.stories = new Map();
    this.gameSessions = new Map();
  }

  // Initialize story templates
  initialize() {
    this.loadStoryTemplates();
    logger.info('Story engine initialized with templates');
  }

  loadStoryTemplates() {
    // DevOps Quest Story Templates
    const templates = [
      {
        id: 'dragon-deployment',
        title: 'The Great Deployment Disaster',
        description: 'A dragon (production bug) is terrorizing the village (production environment)',
        difficulty: 'intermediate',
        chapters: [
          {
            id: 'chapter1',
            title: 'The Dragon Awakens',
            story: 'The village of Productionville is in chaos! A terrible dragon (critical bug) has awakened and is causing havoc. The villagers (users) are fleeing, and the kingdom (company) is losing gold (revenue) by the minute!',
            challenge: 'Debug and fix the critical production issue',
            tools: ['kubectl', 'docker', 'prometheus', 'grafana'],
            hints: ['Check the monitoring dashboards', 'Look at recent deployments', 'Verify service health']
          },
          {
            id: 'chapter2',
            title: 'The Quest for the Holy CI/CD',
            story: 'To prevent future dragon attacks, you must build an automated defense system (CI/CD pipeline) that can detect and slay dragons before they reach the village!',
            challenge: 'Set up a complete CI/CD pipeline',
            tools: ['jenkins', 'git', 'docker', 'kubernetes'],
            hints: ['Start with version control', 'Add automated testing', 'Implement deployment stages']
          }
        ]
      },
      {
        id: 'wizard-microservices',
        title: 'The Mystery of the Slow Spell',
        description: 'Debug why the wizard\'s cloud spell (microservices) is running slowly',
        difficulty: 'advanced',
        chapters: [
          {
            id: 'chapter1',
            title: 'The Sluggish Sorcerer',
            story: 'The great wizard Microservicus has cast a spell to summon cloud resources, but the spell is taking forever to complete! The kingdom needs those resources urgently for the upcoming battle (product launch).',
            challenge: 'Identify and fix performance bottlenecks in microservices',
            tools: ['jaeger', 'zipkin', 'prometheus', 'load-testing'],
            hints: ['Check service dependencies', 'Analyze request traces', 'Review resource allocation']
          }
        ]
      },
      {
        id: 'kubernetes-kingdom',
        title: 'The Kubernetes Kingdom Crisis',
        description: 'Scale the kingdom\'s infrastructure to handle an orc invasion',
        difficulty: 'expert',
        chapters: [
          {
            id: 'chapter1',
            title: 'The Siege Begins',
            story: 'The orc hordes (traffic spike) are attacking the kingdom! The castle walls (servers) are crumbling under the pressure. You must quickly reinforce the defenses!',
            challenge: 'Implement auto-scaling and load balancing',
            tools: ['kubernetes', 'helm', 'prometheus', 'hpa', 'vpa'],
            hints: ['Monitor resource usage', 'Set up horizontal pod autoscaling', 'Configure load balancers']
          }
        ]
      }
    ];

    templates.forEach(template => {
      this.stories.set(template.id, template);
    });
  }

  // Create a new game session
  async createGameSession(options) {
    const sessionId = uuidv4();
    const storyTemplate = this.getStoryTemplate(options.difficulty);
    
    const session = {
      id: sessionId,
      playerId: options.playerId,
      gameMode: options.gameMode,
      difficulty: options.difficulty,
      teamId: options.teamId,
      storyId: storyTemplate.id,
      currentChapter: 0,
      progress: 0,
      score: 0,
      startTime: new Date(),
      status: 'active',
      choices: [],
      achievements: []
    };

    this.gameSessions.set(sessionId, session);
    
    logger.info(`Game session created: ${sessionId}`, { session });
    return session;
  }

  // Get story template based on difficulty
  getStoryTemplate(difficulty) {
    const availableStories = Array.from(this.stories.values())
      .filter(story => story.difficulty === difficulty);
    
    if (availableStories.length === 0) {
      return Array.from(this.stories.values())[0]; // Default to first story
    }
    
    return availableStories[Math.floor(Math.random() * availableStories.length)];
  }

  // Get current story for a session
  getCurrentStory(sessionId) {
    const session = this.gameSessions.get(sessionId);
    if (!session) {
      throw new Error('Game session not found');
    }

    const story = this.stories.get(session.storyId);
    const currentChapter = story.chapters[session.currentChapter];
    
    return {
      sessionId,
      storyTitle: story.title,
      storyDescription: story.description,
      currentChapter: {
        ...currentChapter,
        chapterNumber: session.currentChapter + 1,
        totalChapters: story.chapters.length
      },
      progress: session.progress,
      score: session.score
    };
  }

  // Process player choice
  async processChoice(sessionId, choiceId, playerInput) {
    const session = this.gameSessions.get(sessionId);
    if (!session) {
      throw new Error('Game session not found');
    }

    const story = this.stories.get(session.storyId);
    const currentChapter = story.chapters[session.currentChapter];

    // Record the choice
    session.choices.push({
      choiceId,
      playerInput,
      timestamp: new Date()
    });

    // Calculate score based on choice and input
    const score = this.calculateScore(choiceId, playerInput, currentChapter);
    session.score += score;

    // Check if chapter is complete
    const isChapterComplete = await this.isChapterComplete(sessionId, choiceId, playerInput);
    
    if (isChapterComplete && session.currentChapter < story.chapters.length - 1) {
      session.currentChapter++;
      session.progress = Math.round((session.currentChapter / story.chapters.length) * 100);
    }

    // Check if story is complete
    const isStoryComplete = session.currentChapter >= story.chapters.length - 1;
    
    if (isStoryComplete) {
      session.status = 'completed';
      session.endTime = new Date();
      session.totalTime = session.endTime - session.startTime;
    }

    this.gameSessions.set(sessionId, session);

    return {
      success: true,
      score,
      totalScore: session.score,
      progress: session.progress,
      nextChapter: session.currentChapter,
      isComplete: isStoryComplete,
      nextChallenge: isStoryComplete ? null : story.chapters[session.currentChapter]
    };
  }

  // Calculate score based on choice and input
  calculateScore(choiceId, playerInput, chapter) {
    // Base score for making a choice
    let score = 10;

    // Bonus for creative solutions
    if (playerInput && playerInput.length > 50) {
      score += 5;
    }

    // Bonus for using correct tools
    if (playerInput && chapter.tools.some(tool => playerInput.toLowerCase().includes(tool))) {
      score += 15;
    }

    // Time bonus (faster solutions get more points)
    score += Math.floor(Math.random() * 10);

    return score;
  }

  // Check if chapter is complete
  async isChapterComplete(sessionId, choiceId, playerInput) {
    // Simple completion check - in real implementation, this would validate the solution
    return true;
  }

  // Get available choices for current story
  getAvailableChoices(story) {
    return [
      {
        id: 'choice1',
        text: 'Use the ancient debugging scroll (check logs)',
        hint: 'Look at application logs for clues'
      },
      {
        id: 'choice2',
        text: 'Cast the monitoring spell (check metrics)',
        hint: 'Use monitoring tools to identify issues'
      },
      {
        id: 'choice3',
        text: 'Summon the deployment wizard (rollback/forward)',
        hint: 'Consider deployment strategies'
      }
    ];
  }

  // Get game session
  getGameSession(sessionId) {
    return this.gameSessions.get(sessionId);
  }

  // Update game session
  updateGameSession(sessionId, updates) {
    const session = this.gameSessions.get(sessionId);
    if (session) {
      Object.assign(session, updates);
      this.gameSessions.set(sessionId, session);
    }
    return session;
  }

  // Get all stories
  getAllStories() {
    return Array.from(this.stories.values());
  }

  // Get stories by difficulty
  getStoriesByDifficulty(difficulty) {
    return Array.from(this.stories.values())
      .filter(story => story.difficulty === difficulty);
  }
}

module.exports = new StoryEngine();
