const tracks = [
    {
        title: "Summer Walk",
        artist: "Olexy",
        src: "https://cdn.pixabay.com/download/audio/2022/05/16/audio_9671d18f50.mp3?filename=summer-walk-152722.mp3",
        cover: "https://images.unsplash.com/photo-1493225457124-a1a2a5f5f464?q=80&w=600&auto=format&fit=crop"
    },
    {
        title: "Good Night",
        artist: "FASSounds",
        src: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_249876e537.mp3?filename=good-night-160166.mp3",
        cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop"
    },
    {
        title: "Lifelike",
        artist: "AlexiAction",
        src: "https://cdn.pixabay.com/download/audio/2022/10/25/audio_e6074213d2.mp3?filename=lifelike-126735.mp3",
        cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop"
    }
];

let currentTrackIndex = 0;
let isPlaying = false;

// DOM Elements
const audio = document.getElementById('audio-player');
const playPauseBtn = document.getElementById('play-pause-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const playIcon = document.getElementById('play-icon');
const pauseIcon = document.getElementById('pause-icon');

const titleEl = document.getElementById('track-title');
const artistEl = document.getElementById('track-artist');
const coverEl = document.getElementById('album-art');

const progressBar = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('total-duration');
const volumeSlider = document.getElementById('volume-slider');

const playlistContainer = document.getElementById('playlist');

// Initialize Player
function initPlayer() {
    loadTrack(currentTrackIndex);
    renderPlaylist();
    updateVolume();
}

function loadTrack(index) {
    const track = tracks[index];
    audio.src = track.src;
    titleEl.textContent = track.title;
    artistEl.textContent = track.artist;
    coverEl.src = track.cover;
    
    // Reset progress
    progressBar.value = 0;
    currentTimeEl.textContent = "0:00";
    
    // Update active state in playlist
    updatePlaylistUI();
}

// Play & Pause
function togglePlay() {
    if (isPlaying) {
        pauseTrack();
    } else {
        playTrack();
    }
}

function playTrack() {
    isPlaying = true;
    audio.play();
    playIcon.classList.add('hidden');
    pauseIcon.classList.remove('hidden');
    // Scale up album art slightly when playing
    coverEl.style.transform = "scale(1.05)";
}

function pauseTrack() {
    isPlaying = false;
    audio.pause();
    playIcon.classList.remove('hidden');
    pauseIcon.classList.add('hidden');
    coverEl.style.transform = "scale(1)";
}

// Next & Previous
function nextTrack() {
    currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
    loadTrack(currentTrackIndex);
    if (isPlaying) playTrack();
}

function prevTrack() {
    currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    loadTrack(currentTrackIndex);
    if (isPlaying) playTrack();
}

// Formatting time
function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// Update Progress Bar
function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    if (isNaN(duration)) return;
    
    const progressPercent = (currentTime / duration) * 100;
    progressBar.value = progressPercent;
    
    currentTimeEl.textContent = formatTime(currentTime);
    durationEl.textContent = formatTime(duration);
    
    // Update slider background fill
    progressBar.style.background = `linear-gradient(to right, var(--cta) ${progressPercent}%, rgba(255, 255, 255, 0.1) ${progressPercent}%)`;
}

// Set Progress from Slider
function setProgress(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;
    
    // If audio duration is available
    if (duration) {
        audio.currentTime = (clickX / width) * duration;
    } else {
        // Fallback using the slider value if dragging
        audio.currentTime = (progressBar.value / 100) * duration;
    }
}

function setProgressFromValue() {
    const duration = audio.duration;
    if (duration) {
        audio.currentTime = (progressBar.value / 100) * duration;
    }
}

// Volume Control
function updateVolume() {
    audio.volume = volumeSlider.value;
    const volumePercent = volumeSlider.value * 100;
    volumeSlider.style.background = `linear-gradient(to right, var(--cta) ${volumePercent}%, rgba(255, 255, 255, 0.1) ${volumePercent}%)`;
}

// Playlist functionality
function renderPlaylist() {
    playlistContainer.innerHTML = '';
    tracks.forEach((track, index) => {
        const li = document.createElement('li');
        li.classList.add('playlist-item', 'cursor-pointer');
        if (index === currentTrackIndex) li.classList.add('active');
        
        li.innerHTML = `
            <div class="playlist-item-info">
                <span class="playlist-item-title">${track.title}</span>
                <span class="playlist-item-artist">${track.artist}</span>
            </div>
        `;
        
        li.addEventListener('click', () => {
            currentTrackIndex = index;
            loadTrack(currentTrackIndex);
            playTrack();
        });
        
        playlistContainer.appendChild(li);
    });
}

function updatePlaylistUI() {
    const items = document.querySelectorAll('.playlist-item');
    items.forEach((item, index) => {
        if (index === currentTrackIndex) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// Event Listeners
playPauseBtn.addEventListener('click', togglePlay);
nextBtn.addEventListener('click', nextTrack);
prevBtn.addEventListener('click', prevTrack);

// Update progress bar as audio plays
audio.addEventListener('timeupdate', updateProgress);

// Load metadata to get duration right away
audio.addEventListener('loadedmetadata', () => {
    durationEl.textContent = formatTime(audio.duration);
});

// Autoplay next track when current ends
audio.addEventListener('ended', nextTrack);

// Seek functionality
progressBar.addEventListener('input', setProgressFromValue);
volumeSlider.addEventListener('input', updateVolume);

// Initialization
initPlayer();
