const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const winston = require('winston');
const { Pool } = require('pg');
const redis = require('redis');
const amqp = require('amqplib');
const gameRoutes = require('./routes/game');
const storyEngine = require('./services/storyEngine');
const questManager = require('./services/questManager');

const app = express();
const PORT = process.env.PORT || 3001;

// Logger configuration
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'game-engine.log' })
  ]
});

// Database connection
const pool = new Pool({
  connectionString: process.env.POSTGRES_URL || 'postgresql://postgres:password@localhost:5432/devopsquest'
});

// Redis client
const redisClient = redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'game-engine', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/game', gameRoutes);

// Initialize services
async function initializeServices() {
  try {
    // Connect to PostgreSQL
    await pool.connect();
    logger.info('Connected to PostgreSQL');

    // Connect to Redis
    await redisClient.connect();
    logger.info('Connected to Redis');

    // Initialize story engine
    await storyEngine.initialize();
    logger.info('Story engine initialized');

    // Initialize quest manager
    await questManager.initialize();
    logger.info('Quest manager initialized');

    // Setup message queue connection
    const connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
    const channel = await connection.createChannel();
    
    // Declare exchanges and queues
    await channel.assertExchange('game-events', 'topic', { durable: true });
    await channel.assertQueue('game-updates');
    await channel.assertQueue('story-events');
    
    logger.info('Message queue initialized');

  } catch (error) {
    logger.error('Failed to initialize services:', error);
    process.exit(1);
  }
}

// Start server
async function startServer() {
  await initializeServices();
  
  app.listen(PORT, () => {
    logger.info(`Game Engine Service running on port ${PORT}`);
  });
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down gracefully');
  await pool.end();
  await redisClient.quit();
  process.exit(0);
});

// Export for testing
module.exports = { app, pool, redisClient };

// Start if not testing
if (require.main === module) {
  startServer();
}
