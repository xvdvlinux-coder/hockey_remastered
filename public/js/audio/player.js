// Audio Player & AudioBufferSourceNode Web Audio Engine
import { getPlaylist, updateUI } from './playlist.js';
import { getAudioContext } from './sfx.js';

let currentIndex = 0;
let currentSource = null;
let isPlaying = false;

export function getIsPlaying() { return isPlaying; }
export function getCurrentIndex() { return currentIndex; }

export function stopCurrentTrack() {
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

export function playTrackFromRAM(index) {
    const playlist = getPlaylist();
    if (playlist.length === 0) return;

    stopCurrentTrack();

    const ctx = getAudioContext();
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
    updateUI(currentIndex, isPlaying);
  }

export function startPlaylist() {
    const playlist = getPlaylist();
    if (playlist.length === 0) return;

    if (!isPlaying) {
      getAudioContext();
      currentIndex = 0;
      playTrackFromRAM(currentIndex);
    }
  }

export function playNext() {
    const playlist = getPlaylist();
    if (playlist.length === 0) return;
    playTrackFromRAM(currentIndex + 1);
  }

export function resetState() {
    stopCurrentTrack();
    currentIndex = 0;
    isPlaying = false;
  }
