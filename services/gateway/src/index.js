const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { createProxyMiddleware } = require('http-proxy-middleware');
const winston = require('winston');

const app = express();
const PORT = process.env.PORT || 3000;

// Logger setup
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'gateway.log' })
  ]
});

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Proxy configuration for microservices
const proxyConfig = {
  target: 'http://localhost',
  changeOrigin: true,
  logProvider: () => logger,
  onProxyReq: (proxyReq, req, res) => {
    logger.info(`Proxying request to: ${proxyReq.path}`);
  }
};

// Routes proxy
app.use('/api/game', createProxyMiddleware({ ...proxyConfig, target: 'http://localhost:3001' }));
app.use('/api/challenge', createProxyMiddleware({ ...proxyConfig, target: 'http://localhost:3002' }));
app.use('/api/player', createProxyMiddleware({ ...proxyConfig, target: 'http://localhost:3003' }));
app.use('/api/team', createProxyMiddleware({ ...proxyConfig, target: 'http://localhost:3004' }));
app.use('/api/leaderboard', createProxyMiddleware({ ...proxyConfig, target: 'http://localhost:3005' }));
app.use('/api/notification', createProxyMiddleware({ ...proxyConfig, target: 'http://localhost:3006' }));
app.use('/api/analytics', createProxyMiddleware({ ...proxyConfig, target: 'http://localhost:3007' }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'gateway', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  logger.info(`Gateway Service running on port ${PORT}`);
});

module.exports = app;
