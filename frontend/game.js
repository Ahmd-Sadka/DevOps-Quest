// Frontend JavaScript for DevOps Quest Game

// Audio elements
const backgroundMusic = document.getElementById('background-music');
const questCompleteSound = document.getElementById('quest-complete-sound');
const achievementSound = document.getElementById('achievement-sound');
const clickSound = document.getElementById('click-sound');
const dragonRoarSound = document.getElementById('dragon-roar');

let isMuted = false;

// Start background music
function startBackgroundMusic() {
  if (!isMuted) {
    backgroundMusic.volume = 0.5;
    backgroundMusic.play();
  }
}

// Toggle mute/unmute
function toggleMute() {
  isMuted = !isMuted;
  if (isMuted) {
    backgroundMusic.pause();
    document.getElementById('mute-btn').textContent = '🔇';
  } else {
    backgroundMusic.play();
    document.getElementById('mute-btn').textContent = '🔊';
  }
}

// Set volume
function setVolume(value) {
  const volume = value / 100;
  backgroundMusic.volume = volume;
}

// Play click sound
function playClickSound() {
  if (!isMuted) {
    clickSound.currentTime = 0;
    clickSound.play();
  }
}

// Play quest complete sound
function playQuestCompleteSound() {
  if (!isMuted) {
    questCompleteSound.currentTime = 0;
    questCompleteSound.play();
  }
}

// Play achievement sound
function playAchievementSound() {
  if (!isMuted) {
    achievementSound.currentTime = 0;
    achievementSound.play();
  }
}

// Play dragon roar sound
function playDragonRoarSound() {
  if (!isMuted) {
    dragonRoarSound.currentTime = 0;
    dragonRoarSound.play();
  }
}

// Show achievement popup
function showAchievement(text) {
  const popup = document.getElementById('achievement-popup');
  const achievementText = document.getElementById('achievement-text');
  achievementText.textContent = text;
  popup.classList.add('show');
  playAchievementSound();
  setTimeout(() => {
    popup.classList.remove('show');
  }, 4000);
}

// Start with loading screen active
document.getElementById('loading-screen').classList.add('active');
