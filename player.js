// Shared player state manager - persists across page navigation using sessionStorage
window.SharedPlayer = (function() {
  const STORAGE_KEY = 'spotify_player_state';

  // Get or create shared audio element
  function getOrCreateAudio() {
    if (window.sharedAudioElement) return window.sharedAudioElement;
    const audio = new Audio();
    audio.id = 'sharedAudio';
    audio.style.display = 'none';
    document.body.appendChild(audio);
    window.sharedAudioElement = audio;
    return audio;
  }

  // Save state to sessionStorage
  function saveState(state) {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // Load state from sessionStorage
  function loadState() {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {
      src: '',
      currentTime: 0,
      isPlaying: false,
      title: 'No song'
    };
  }

  // Restore audio state from sessionStorage
  function restoreAudio() {
    const audio = getOrCreateAudio();
    const state = loadState();
    audio.src = state.src;
    if (audio.src) {
      audio.currentTime = state.currentTime;
      if (state.isPlaying) {
        audio.play().catch(err => console.warn('Auto-play failed:', err));
      }
    }
    return audio;
  }

  // Save current audio state
  function syncState() {
    const audio = window.sharedAudioElement;
    if (!audio) return;
    const state = {
      src: audio.src,
      currentTime: audio.currentTime,
      isPlaying: !audio.paused,
      title: sessionStorage.getItem('spotify_current_title') || 'No song'
    };
    saveState(state);
  }

  // Load a new song
  function loadSong(src, title) {
    const audio = getOrCreateAudio();
    audio.src = src;
    audio.load();
    sessionStorage.setItem('spotify_current_title', title);
    saveState({
      src: src,
      currentTime: 0,
      isPlaying: false,
      title: title
    });
    return audio;
  }

  // Play the current song
  function play() {
    const audio = getOrCreateAudio();
    return audio.play().catch(err => console.warn('Play failed:', err));
  }

  // Pause the current song
  function pause() {
    const audio = window.sharedAudioElement;
    if (audio) audio.pause();
  }

  // Get current state
  function getState() {
    return loadState();
  }

  // Initialize: restore state on page load
  function init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', restoreAudio);
    } else {
      restoreAudio();
    }
    // Sync state periodically and on page hide
    setInterval(syncState, 500);
    window.addEventListener('beforeunload', syncState);
    window.addEventListener('pagehide', syncState);
  }

  init();

  return {
    getOrCreateAudio,
    loadSong,
    play,
    pause,
    getState,
    syncState
  };
})();
