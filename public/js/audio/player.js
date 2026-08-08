// Audio Player & AudioBufferSourceNode Web Audio Engine
window.AudioPlayer = (function () {
  let currentIndex = 0;
  let currentSource = null;
  let isPlaying = false;

  function stopCurrentTrack() {
    if (currentSource) {
      currentSource.onended = null;
      try {
        currentSource.stop();
      } catch (e) {
        // Source might have already stopped
      }
      currentSource = null;
    }
  }

  function playTrackFromRAM(index) {
    const playlist = window.AudioPlaylist.getPlaylist();
    if (playlist.length === 0) return;

    stopCurrentTrack();

    const ctx = window.AudioSFX.getAudioContext();
    currentIndex = index % playlist.length;
    const track = playlist[currentIndex];

    // Create a Web Audio source node directly from the RAM buffer
    const source = ctx.createBufferSource();
    source.buffer = track.buffer;
    source.connect(ctx.destination);

    source.onended = () => {
      if (isPlaying) {
        playNext();
      }
    };

    currentSource = source;
    source.start(0);
    isPlaying = true;
    window.AudioPlaylist.updateUI(currentIndex, isPlaying);
  }

  function startPlaylist() {
    const playlist = window.AudioPlaylist.getPlaylist();
    if (playlist.length === 0) return;

    if (!isPlaying) {
      window.AudioSFX.getAudioContext();
      currentIndex = 0;
      playTrackFromRAM(currentIndex);
    }
  }

  function playNext() {
    const playlist = window.AudioPlaylist.getPlaylist();
    if (playlist.length === 0) return;
    playTrackFromRAM(currentIndex + 1);
  }

  function resetState() {
    stopCurrentTrack();
    currentIndex = 0;
    isPlaying = false;
  }

  return {
    startPlaylist,
    playTrackFromRAM,
    playNext,
    stopCurrentTrack,
    resetState,
    getIsPlaying: () => isPlaying,
    getCurrentIndex: () => currentIndex
  };
})();