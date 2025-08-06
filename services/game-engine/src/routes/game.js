const express = require('express');
const router = express.Router();
const storyEngine = require('../services/storyEngine');
const questManager = require('../services/questManager');
const gameState = require('../services/gameState');

// Start a new game session
router.post('/start', async (req, res) => {
  try {
    const { playerId, gameMode, difficulty, teamId } = req.body;
    
    const gameSession = await storyEngine.createGameSession({
      playerId,
      gameMode, // 'individual' or 'team'
      difficulty, // 'beginner', 'intermediate', 'advanced', 'expert'
      teamId: teamId || null
    });

    res.json({
      success: true,
      gameSession,
      message: 'Welcome to DevOps Quest! Your adventure begins...'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get current story chapter
router.get('/story/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const story = await storyEngine.getCurrentStory(sessionId);
    
    res.json({
      success: true,
      story,
      choices: storyEngine.getAvailableChoices(story)
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Make a story choice
router.post('/story/:sessionId/choice', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { choiceId, playerInput } = req.body;
    
    const result = await storyEngine.processChoice(sessionId, choiceId, playerInput);
    
    res.json({
      success: true,
      result,
      nextChallenge: result.nextChallenge || null
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get active quests
router.get('/quests/:playerId', async (req, res) => {
  try {
    const { playerId } = req.params;
    const quests = await questManager.getActiveQuests(playerId);
    
    res.json({
      success: true,
      quests
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Start a quest
router.post('/quests/:questId/start', async (req, res) => {
  try {
    const { questId } = req.params;
    const { playerId, teamId } = req.body;
    
    const questInstance = await questManager.startQuest(questId, {
      playerId,
      teamId: teamId || null
    });
    
    res.json({
      success: true,
      questInstance,
      message: 'Quest started! May the DevOps force be with you!'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Submit quest solution
router.post('/quests/:instanceId/submit', async (req, res) => {
  try {
    const { instanceId } = req.params;
    const { solution, metadata } = req.body;
    
    const result = await questManager.submitSolution(instanceId, solution, metadata);
    
    res.json({
      success: true,
      result,
      rewards: result.rewards,
      nextQuests: result.nextQuests || []
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get game state
router.get('/state/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const state = await gameState.getGameState(sessionId);
    
    res.json({
      success: true,
      state
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get available challenges for a player/team
router.get('/challenges/:playerId', async (req, res) => {
  try {
    const { playerId } = req.params;
    const { difficulty, teamId } = req.query;
    
    const challenges = await questManager.getAvailableChallenges({
      playerId,
      difficulty,
      teamId
    });
    
    res.json({
      success: true,
      challenges
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get leaderboard for a challenge
router.get('/leaderboard/:challengeId', async (req, res) => {
  try {
    const { challengeId } = req.params;
    const { limit = 10 } = req.query;
    
    const leaderboard = await questManager.getChallengeLeaderboard(challengeId, parseInt(limit));
    
    res.json({
      success: true,
      leaderboard
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;
