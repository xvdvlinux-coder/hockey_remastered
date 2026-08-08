// Global AudioManager Binding Layer
class AudioManager {
  constructor() {
    this.init();
  }

  get playlist() {
    return window.AudioPlaylist.getPlaylist();
  }

  get currentIndex() {
    return window.AudioPlayer.getCurrentIndex();
  }

  get isPlaying() {
    return window.AudioPlayer.getIsPlaying();
  }

  get audioCtx() {
    return window.AudioSFX.getAudioContext();
  }

  getAudioContext() {
    return window.AudioSFX.getAudioContext();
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
        await window.AudioPlaylist.handleFilesToRAM(e.target.files, ctx);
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
    await window.AudioPlaylist.handleFilesToRAM(files, ctx);
  }

  clearRAMPlaylist() {
    window.AudioPlayer.resetState();
    window.AudioPlaylist.clearRAMPlaylist();
  }

  updateUI() {
    window.AudioPlaylist.updateUI(this.currentIndex, this.isPlaying);
  }

  startPlaylist() {
    window.AudioPlayer.startPlaylist();
  }

  stopCurrentTrack() {
    window.AudioPlayer.stopCurrentTrack();
  }

  playTrackFromRAM(index) {
    window.AudioPlayer.playTrackFromRAM(index);
  }

  playNext() {
    window.AudioPlayer.playNext();
  }

  playHit(...args) {
    window.AudioSFX.playHit(...args);
  }

  playGoal() {
    window.AudioSFX.playGoal();
  }
}

// Instantiate global AudioManager instance upon load
window.audioManager = new AudioManager();