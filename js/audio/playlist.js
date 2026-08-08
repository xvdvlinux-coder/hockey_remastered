// Playlist Management Module (PCM AudioBuffer Storage in RAM)
window.AudioPlaylist = (function () {
  let playlist = []; // Stores { name: string, buffer: AudioBuffer } in RAM

  async function handleFilesToRAM(files, ctx) {
    if (!files || files.length === 0) return;

    const playlistTracks = document.getElementById('playlistTracks');
    if (playlistTracks) {
      playlistTracks.innerHTML = '<span class="empty-msg">Decoding to RAM...</span>';
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        // Read file into an ArrayBuffer (RAM)
        const arrayBuffer = await file.arrayBuffer();
        
        // Decode audio data into a PCM AudioBuffer in RAM memory
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);

        playlist.push({
          name: file.name,
          buffer: audioBuffer
        });
      } catch (err) {
        console.error("Error decoding audio into RAM memory:", err);
      }
    }

    updateUI();
  }

  function clearRAMPlaylist() {
    playlist = []; // Releases memory references for garbage collection
    updateUI();
  }

  function getPlaylist() {
    return playlist;
  }

  function updateUI(currentIndex = 0, isPlaying = false) {
    const playlistTracks = document.getElementById('playlistTracks');
    const playlistTitle = document.querySelector('.playlist-title');
    const clearAudioBtn = document.getElementById('clearAudioBtn');

    if (!playlistTracks) return;

    if (playlistTitle) {
      playlistTitle.textContent = `RAM PLAYLIST (${playlist.length} SONG${playlist.length === 1 ? '' : 'S'})`;
    }

    if (clearAudioBtn) {
      clearAudioBtn.style.display = playlist.length > 0 ? 'inline-block' : 'none';
    }

    if (playlist.length === 0) {
      playlistTracks.innerHTML = '<span class="empty-msg">No songs loaded in RAM</span>';
      return;
    }

    const ul = document.createElement('ul');
    ul.className = 'track-list';

    playlist.forEach((track, index) => {
      const li = document.createElement('li');
      li.className = 'track-item';
      if (index === currentIndex && isPlaying) {
        li.classList.add('active');
      }

      const num = document.createElement('span');
      num.className = 'track-num';
      num.textContent = `${index + 1}.`;

      const name = document.createElement('span');
      name.className = 'track-name';
      name.textContent = track.name;

      li.appendChild(num);
      li.appendChild(name);
      ul.appendChild(li);
    });

    playlistTracks.innerHTML = '';
    playlistTracks.appendChild(ul);
  }

  return {
    handleFilesToRAM,
    clearRAMPlaylist,
    getPlaylist,
    updateUI
  };
})();