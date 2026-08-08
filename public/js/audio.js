import { getAudioContext, playHit, playGoal } from './audio/sfx.js';
import { handleFilesToRAM, clearRAMPlaylist, getPlaylist, updateUI } from './audio/playlist.js';
import { startPlaylist, playTrackFromRAM, playNext, stopCurrentTrack, resetState, getIsPlaying, getCurrentIndex } from './audio/player.js';

// Global AudioManager Binding Layer
export class AudioManager {
  constructor() {
    this.init();
  }

  get playlist() {
    return getPlaylist();
  }

  get currentIndex() {
    return getCurrentIndex();
  }

  get isPlaying() {
    return getIsPlaying();
  }

  get audioCtx() {
    return getAudioContext();
  }

  getAudioContext() {
    return getAudioContext();
  }

  init() {
    const selectAudioBtn = document.getElementById('selectAudioBtn');
    const audioInput = document.getElementById('audioInput');
    const clearAudioBtn = document.getElementById('clearAudioBtn');
    const startBtn = document.getElementById('startBtn');

    if (selectAudioBtn && audioInput) {
      selectAudioBtn.addEventListener('click', () => {
        audioInput.click();
      });

      audioInput.addEventListener('change', async (e) => {
        const ctx = this.getAudioContext();
        await handleFilesToRAM(e.target.files, ctx);
        audioInput.value = '';
      });
    }

    if (clearAudioBtn) {
      clearAudioBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.clearRAMPlaylist();
      });
    }

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        this.startPlaylist();
      });
    }
  }

  async handleFilesToRAM(files) {
    const ctx = this.getAudioContext();
    await handleFilesToRAM(files, ctx);
  }

  clearRAMPlaylist() {
    resetState();
    clearRAMPlaylist();
  }

  updateUI() {
    updateUI(this.currentIndex, this.isPlaying);
  }

  startPlaylist() {
    startPlaylist();
  }

  stopCurrentTrack() {
    stopCurrentTrack();
  }

  playTrackFromRAM(index) {
    playTrackFromRAM(index);
  }

  playNext() {
    playNext();
  }

  playHit(...args) {
    playHit(...args);
  }

  playGoal() {
    playGoal();
  }
}

// Instantiate global AudioManager instance upon load
export const audioManager = new AudioManager();