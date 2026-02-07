"use strict";
(function () {
  console.log("Welcome to Spotify");

  const songs = [
    { songName: "Midnight Dreams", filePath: "Aaja Dil Mein O Ladki Deewani(PagaiWorld.com).mp3", coverPath: "new 1.jpg" },
    { songName: "Urban Pulse", filePath: "Balkan Girl(PagaiWorld.com).mp3", coverPath: "1573709.jpg" },
    { songName: "Neon Lights", filePath: "Ishq Bina(PagaiWorld.com).mp3", coverPath: "mmm1.jpg" },
    { songName: "Digital Echo", filePath: ".Phurr(PagaiWorld.com)mp3", coverPath: "IMG-20240825-WA0010(1).jpg" },
    { songName: "Cosmic Journey", filePath: "Tu Dua Hai Dua(PagaiWorld.com).mp3", coverPath: "WhatsApp Image 2025-08-04 at 13,38,23_fbd15543-Picsart-AiImageEnhancer (1).jpg" }
  ];

  const songContainer = document.querySelector('.songItemContainer');
  const masterPlay = document.getElementById('masterPlay');
  const myProgressBar = document.getElementById('myProgressBar');
  const gif = document.getElementById('gif');
  const currentSongTitle = document.getElementById('currentSongTitle');

  if (!songContainer) {
    console.warn('No .songItemContainer found - aborting script.');
    return;
  }

  let songIndex = 0;
  // Use shared player instead of local audio
  const audioElement = window.SharedPlayer.getOrCreateAudio();

  function loadSong(index) {
    const s = songs[index];
    window.SharedPlayer.loadSong(s.filePath, s.songName);
    if (currentSongTitle) currentSongTitle.textContent = s.songName;
  }

  // render list
  songs.forEach((song, i) => {
    const songItem = document.createElement('div');
    songItem.className = 'songItem';
    songItem.innerHTML = `
      <div style="display:flex;align-items:center">
        <img src="${song.coverPath}" alt="${song.songName} cover">
        <span class="title">${song.songName}</span>
      </div>
      <span class="songlistplay">
        <span class="timestamp">03:30 <i class="fa-solid fa-circle-play" data-index="${i}" tabindex="0" role="button" aria-label="Play ${song.songName}"></i></span>
      </span>
    `;
    songContainer.appendChild(songItem);
  });

  // Restore state from last session
  const lastState = window.SharedPlayer.getState();
  if (lastState.src) {
    const idx = songs.findIndex(s => s.filePath === lastState.src);
    if (idx !== -1) songIndex = idx;
  }

  function setPlayIcon(isPlaying) {
    if (!masterPlay) return;
    if (isPlaying) {
      masterPlay.classList.remove('fa-circle-play');
      masterPlay.classList.add('fa-circle-pause');
      if (gif) gif.style.opacity = 1;
    } else {
      masterPlay.classList.remove('fa-circle-pause');
      masterPlay.classList.add('fa-circle-play');
      if (gif) gif.style.opacity = 0;
    }
  }

  function togglePlay() {
    if (audioElement.paused || audioElement.currentTime <= 0) {
      window.SharedPlayer.play();
      setPlayIcon(true);
    } else {
      window.SharedPlayer.pause();
      setPlayIcon(false);
    }
  }

  if (masterPlay) {
    masterPlay.addEventListener('click', togglePlay);
    masterPlay.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    });
  }

  audioElement.addEventListener('timeupdate', () => {
    if (!audioElement.duration || isNaN(audioElement.duration)) return;
    const progress = Math.floor((audioElement.currentTime / audioElement.duration) * 100);
    if (myProgressBar) myProgressBar.value = progress;
  });

  if (myProgressBar) {
    myProgressBar.addEventListener('input', () => {
      if (!audioElement.duration || isNaN(audioElement.duration)) return;
      audioElement.currentTime = (myProgressBar.value * audioElement.duration) / 100;
    });
  }

  // clicking a song play icon
  songContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('i[data-index]');
    if (!btn) return;
    const idx = Number(btn.getAttribute('data-index'));
    if (!Number.isFinite(idx)) return;
    songIndex = idx;
    loadSong(songIndex);
    window.SharedPlayer.play();
    setPlayIcon(true);
  });

  songContainer.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target && e.target.matches('i[data-index]')) {
      e.target.click();
    }
  });

  // Previous / Next controls
  const prevBtn = document.querySelector('.fa-backward-step');
  const nextBtn = document.querySelector('.fa-forward-step');

  function playNext() {
    songIndex = (songIndex + 1) % songs.length;
    loadSong(songIndex);
    window.SharedPlayer.play();
    setPlayIcon(true);
  }

  function playPrev() {
    songIndex = (songIndex - 1 + songs.length) % songs.length;
    loadSong(songIndex);
    window.SharedPlayer.play();
    setPlayIcon(true);
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', playNext);
    nextBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playNext(); }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', playPrev);
    prevBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playPrev(); }
    });
  }

  audioElement.addEventListener('ended', () => {
    songIndex = (songIndex + 1) % songs.length;
    loadSong(songIndex);
    window.SharedPlayer.play().catch(() => {});
  });
})();