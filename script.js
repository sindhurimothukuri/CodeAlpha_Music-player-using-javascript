document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // Playlist Playlist Definition
    // ----------------------------------------------------
    const playlist = [
        {
            id: 0,
            title: "Bairan - Duet Version",
            artist: "Banjaare, Simiran Kaur Dhadli, Skyfall",
            audioSrc: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
            coverSrc: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=600&q=80",
            duration: "06:12"
        },
        {
            id: 1,
            title: "Skyfall",
            artist: "Adele",
            audioSrc: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
            coverSrc: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=600&q=80",
            duration: "07:05"
        },
        {
            id: 2,
            title: "Blue",
            artist: "Yung Kai",
            audioSrc: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
            coverSrc: "https://images.unsplash.com/photo-1500485035595-cbe6f645feb1?auto=format&fit=crop&w=600&q=80",
            duration: "05:44"
        }
    ];
    // DOM Elements
    const audio = document.getElementById('audio-player');
    const playBtn = document.getElementById('play-btn');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const playIcon = document.getElementById('play-icon');
    
    const albumArtImg = document.getElementById('album-art-img');
    const artWrapper = document.getElementById('art-wrapper');
    const songTitle = document.getElementById('song-title');
    const songArtist = document.getElementById('song-artist');
    const songDurationDisplay = document.getElementById('song-duration-display');
    
    const progressContainer = document.getElementById('progress-container');
    const progressBar = document.getElementById('progress-bar');
    const progressThumb = document.getElementById('progress-thumb');
    const currentTimeEl = document.getElementById('current-time');
    const totalTimeEl = document.getElementById('total-time');
    
    const volumeSlider = document.getElementById('volume-slider');
    const muteBtn = document.getElementById('mute-btn');
    const volumeIcon = document.getElementById('volume-icon');
    
    const shuffleBtn = document.getElementById('shuffle-btn');
    const loopBtn = document.getElementById('loop-btn');
    const loopIcon = document.getElementById('loop-icon');
    const downloadBtn = document.getElementById('download-btn');
    const favoriteBtn = document.getElementById('favorite-btn');
    const heartIcon = document.getElementById('heart-icon');
    
    const menuBtn = document.getElementById('menu-btn');
    const playlistDrawer = document.getElementById('playlist-drawer');
    const closeDrawerBtn = document.getElementById('close-drawer');
    const searchInput = document.getElementById('search-input');
    const songListContainer = document.getElementById('song-list-container');
    const recentListContainer = document.getElementById('recent-list-container');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const themeSvg = document.getElementById('theme-svg');
    // State variables
    let currentIndex = 0;
    let isPlaying = false;
    let isMuted = false;
    let previousVolume = 0.8;
    let isShuffle = false;
    let loopMode = 'none'; // 'none' (plays list), 'one' (loops song), 'all' (loops list)
    
    let favorites = JSON.parse(localStorage.getItem('music_favorites')) || [];
    let recentlyPlayed = JSON.parse(localStorage.getItem('music_recent')) || [];
    // ----------------------------------------------------
    // Load Song Data
    // ----------------------------------------------------
    const loadSong = (song) => {
        songTitle.textContent = song.title;
        songArtist.textContent = song.artist;
        albumArtImg.src = song.coverSrc;
        audio.src = song.audioSrc;
        downloadBtn.href = song.audioSrc;
        
        // Favorite heart icon color update
        if (favorites.includes(song.id)) {
            favoriteBtn.classList.add('liked');
        } else {
            favoriteBtn.classList.remove('liked');
        }
        // Reset progress bar
        progressBar.style.width = '0%';
        progressThumb.style.left = '0%';
        currentTimeEl.textContent = '00:00';
        totalTimeEl.textContent = '00:00';
    };
    // ----------------------------------------------------
    // Play / Pause controls
    // ----------------------------------------------------
    const playSong = () => {
        isPlaying = true;
        audio.play().catch(e => console.log("Play failed: context user interaction needed.", e));
        playIcon.innerHTML = `<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>`; // Switch to pause icon
        artWrapper.classList.add('playing');
        
        // Register to recently played list
        addToRecentlyPlayed(playlist[currentIndex]);
    };
    const pauseSong = () => {
        isPlaying = false;
        audio.pause();
        playIcon.innerHTML = `<path d="M8 5v14l11-7z"/>`; // Switch to play icon
        artWrapper.classList.remove('playing');
    };
    const togglePlay = () => {
        if (isPlaying) {
            pauseSong();
        } else {
            playSong();
        }
    };
    // ----------------------------------------------------
    // Navigation (Next / Previous)
    // ----------------------------------------------------
    const prevSong = () => {
        if (isShuffle) {
            currentIndex = getRandomIndex();
        } else {
            currentIndex = (currentIndex - 1 + playlist.length) % playlist.length;
        }
        loadSong(playlist[currentIndex]);
        if (isPlaying) playSong();
        else updateScreenDetails();
        highlightActiveSong();
    };
    const nextSong = () => {
        if (isShuffle) {
            currentIndex = getRandomIndex();
        } else {
            currentIndex = (currentIndex + 1) % playlist.length;
        }
        loadSong(playlist[currentIndex]);
        if (isPlaying) playSong();
        else updateScreenDetails();
        highlightActiveSong();
    };
    const getRandomIndex = () => {
        let randomIndex = Math.floor(Math.random() * playlist.length);
        // Avoid playing the same song immediately if possible
        while (playlist.length > 1 && randomIndex === currentIndex) {
            randomIndex = Math.floor(Math.random() * playlist.length);
        }
        return randomIndex;
    };
    // Helper to calculate total time when metadata loads
    const updateScreenDetails = () => {
        // Triggers duration display text
        if (audio.duration) {
            totalTimeEl.textContent = formatTime(audio.duration);
            updateDurationDisplay();
        }
    };
    // ----------------------------------------------------
    // Time Formatting
    // ----------------------------------------------------
    const formatTime = (secs) => {
        const minutes = Math.floor(secs / 60);
        const seconds = Math.floor(secs % 60);
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };
    const updateDurationDisplay = () => {
        const cur = audio.currentTime ? formatTime(audio.currentTime) : '00:00';
        const dur = audio.duration ? formatTime(audio.duration) : playlist[currentIndex].duration;
        songDurationDisplay.textContent = `${cur} / ${dur}`;
    };
    // ----------------------------------------------------
    // Time / Progress Bar Updates
    // ----------------------------------------------------
    const updateProgress = (e) => {
        const { duration, currentTime } = e.srcElement;
        if (!duration) return;
        const progressPercent = (currentTime / duration) * 100;
        progressBar.style.width = `${progressPercent}%`;
        progressThumb.style.left = `${progressPercent}%`;
        
        currentTimeEl.textContent = formatTime(currentTime);
        totalTimeEl.textContent = formatTime(duration);
        
        updateDurationDisplay();
    };
    // Click on progress bar to seek
    const setProgress = (e) => {
        const width = progressContainer.clientWidth;
        const clickX = e.offsetX;
        const duration = audio.duration;
        
        if (!duration) return;
        audio.currentTime = (clickX / width) * duration;
    };
    // ----------------------------------------------------
    // Volume Control & Mute
    // ----------------------------------------------------
    const handleVolume = () => {
        audio.volume = volumeSlider.value;
        if (audio.volume === 0) {
            isMuted = true;
            volumeIcon.innerHTML = `<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.21.05-.42.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>`;
        } else {
            isMuted = false;
            updateVolumeIcon();
        }
    };
    const updateVolumeIcon = () => {
        if (audio.volume > 0.5) {
            volumeIcon.innerHTML = `<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>`;
        } else if (audio.volume > 0) {
            volumeIcon.innerHTML = `<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>`;
        }
    };
    const toggleMute = () => {
        if (isMuted) {
            audio.volume = previousVolume;
            volumeSlider.value = previousVolume;
            isMuted = false;
            updateVolumeIcon();
        } else {
            previousVolume = audio.volume;
            audio.volume = 0;
            volumeSlider.value = 0;
            isMuted = true;
            volumeIcon.innerHTML = `<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.21.05-.42.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>`;
        }
    };
    // ----------------------------------------------------
    // Loop / Shuffle Logic
    // ----------------------------------------------------
    const toggleShuffle = () => {
        isShuffle = !isShuffle;
        shuffleBtn.classList.toggle('active', isShuffle);
    };
    const toggleLoop = () => {
        if (loopMode === 'none') {
            loopMode = 'all'; // Loop entire playlist
            loopBtn.classList.add('active');
            loopIcon.innerHTML = `<path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>`;
            showTooltip(loopBtn, "Loop All");
        } else if (loopMode === 'all') {
            loopMode = 'one'; // Loop single song
            loopBtn.classList.add('active');
            loopIcon.innerHTML = `<path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/> <text x="10" y="15" font-size="8" font-weight="bold" fill="#FF4F9A">1</text>`;
            // Add a visual '1' indicator over the loop icon
            const indicator = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            indicator.setAttribute('x', '10');
            indicator.setAttribute('y', '15');
            indicator.setAttribute('font-size', '9');
            indicator.setAttribute('font-weight', '700');
            indicator.setAttribute('fill', 'currentColor');
            indicator.textContent = '1';
            loopIcon.appendChild(indicator);
            showTooltip(loopBtn, "Loop One");
        } else {
            loopMode = 'none'; // Loop off
            loopBtn.classList.remove('active');
            // Clean up indicator
            loopIcon.innerHTML = `<path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>`;
            showTooltip(loopBtn, "Loop Off");
        }
    };
    const showTooltip = (btn, text) => {
        btn.setAttribute('title', text);
    };
    // Autoplay when song ends
    audio.addEventListener('ended', () => {
        if (loopMode === 'one') {
            audio.currentTime = 0;
            playSong();
        } else if (loopMode === 'all') {
            nextSong();
        } else {
            // If it's the last song, stop playing, otherwise play next
            if (currentIndex === playlist.length - 1 && !isShuffle) {
                pauseSong();
            } else {
                nextSong();
            }
        }
    });
    // ----------------------------------------------------
    // Favorite Songs Registry
    // ----------------------------------------------------
    const toggleFavorite = () => {
        const songId = playlist[currentIndex].id;
        if (favorites.includes(songId)) {
            favorites = favorites.filter(id => id !== songId);
            favoriteBtn.classList.remove('liked');
        } else {
            favorites.push(songId);
            favoriteBtn.classList.add('liked');
        }
        localStorage.setItem('music_favorites', JSON.stringify(favorites));
        renderPlaylist(); // Re-render to update search list heart indicators if needed
    };
    // ----------------------------------------------------
    // Recently Played Registry
    // ----------------------------------------------------
    const addToRecentlyPlayed = (song) => {
        // Remove duplicate entry if it was played recently
        recentlyPlayed = recentlyPlayed.filter(s => s.id !== song.id);
        // Add to front of queue
        recentlyPlayed.unshift(song);
        // Keep only top 5 songs
        if (recentlyPlayed.length > 5) {
            recentlyPlayed.pop();
        }
        localStorage.setItem('music_recent', JSON.stringify(recentlyPlayed));
        renderRecentList();
    };
    const renderRecentList = () => {
        if (recentlyPlayed.length === 0) {
            recentListContainer.innerHTML = `<div class="empty-recent">No songs played yet</div>`;
            return;
        }
        recentListContainer.innerHTML = '';
        recentlyPlayed.forEach(song => {
            const recentItem = document.createElement('div');
            recentItem.classList.add('recent-item');
            recentItem.setAttribute('data-id', song.id);
            
            recentItem.innerHTML = `
                <img src="${song.coverSrc}" alt="${song.title}" class="recent-cover">
                <div class="recent-title">${song.title}</div>
            `;
            recentItem.addEventListener('click', () => {
                const targetIndex = playlist.findIndex(s => s.id === song.id);
                if (targetIndex !== -1) {
                    currentIndex = targetIndex;
                    loadSong(playlist[currentIndex]);
                    playSong();
                    highlightActiveSong();
                    playlistDrawer.classList.remove('show');
                }
            });
            recentListContainer.appendChild(recentItem);
        });
    };
    // ----------------------------------------------------
    // Playlist Drawer Rendering & Search
    // ----------------------------------------------------
    const renderPlaylist = (searchTerm = '') => {
        songListContainer.innerHTML = '';
        
        const filteredList = playlist.filter(song => 
            song.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
            song.artist.toLowerCase().includes(searchTerm.toLowerCase())
        );
        if (filteredList.length === 0) {
            songListContainer.innerHTML = `<div class="empty-history" style="text-align:center; padding:20px; color:#555;">No songs found</div>`;
            return;
        }
        filteredList.forEach(song => {
            const songItem = document.createElement('div');
            songItem.classList.add('song-item');
            if (song.id === playlist[currentIndex].id) {
                songItem.classList.add('active');
            }
            
            songItem.innerHTML = `
                <img src="${song.coverSrc}" alt="${song.title}" class="song-item-cover">
                <div class="song-item-info">
                    <div class="song-item-title">${song.title}</div>
                    <div class="song-item-artist">${song.artist}</div>
                </div>
                <div class="song-item-duration">${song.duration}</div>
            `;
            songItem.addEventListener('click', () => {
                currentIndex = playlist.findIndex(s => s.id === song.id);
                loadSong(playlist[currentIndex]);
                playSong();
                highlightActiveSong();
                playlistDrawer.classList.remove('show');
            });
            songListContainer.appendChild(songItem);
        });
    };
    const highlightActiveSong = () => {
        const items = document.querySelectorAll('.song-item');
        items.forEach((item, index) => {
            if (playlist[index] && playlist[index].id === playlist[currentIndex].id) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    };
    // Drawer Toggles
    menuBtn.addEventListener('click', () => {
        renderPlaylist();
        renderRecentList();
        playlistDrawer.classList.add('show');
    });
    closeDrawerBtn.addEventListener('click', () => {
        playlistDrawer.classList.remove('show');
    });
    // Real-time search inside drawer
    searchInput.addEventListener('input', (e) => {
        renderPlaylist(e.target.value);
    });
    // ----------------------------------------------------
    // Theme Management (Light / Dark)
    // ----------------------------------------------------
    const toggleTheme = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        if (currentTheme === 'light') {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('music_theme', 'dark');
            themeSvg.innerHTML = `<path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/>`;
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('music_theme', 'light');
            themeSvg.innerHTML = `<path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.38.39-1.03 0-1.41zm-12.37 12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.38.39-1.03 0-1.41z"/>`;
        }
    };
    // Load theme from preference
    if (localStorage.getItem('music_theme') === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
        themeSvg.innerHTML = `<path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.38.39-1.03 0-1.41zm-12.37 12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.38.39-1.03 0-1.41z"/>`;
    }
    // ----------------------------------------------------
    // Keyboard Shortcuts Support
    // ----------------------------------------------------
    document.addEventListener('keydown', (e) => {
        // Ignore key shortcuts if user is typing in the search box
        if (document.activeElement === searchInput) return;
        const key = e.key.toLowerCase();
        
        if (e.key === ' ' || key === 'spacebar') {
            e.preventDefault(); // Prevent page spacebar scrolling
            togglePlay();
        } else if (e.key === 'ArrowLeft') {
            prevSong();
        } else if (e.key === 'ArrowRight') {
            nextSong();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            volumeSlider.value = Math.min(1, parseFloat(volumeSlider.value) + 0.1);
            handleVolume();
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            volumeSlider.value = Math.max(0, parseFloat(volumeSlider.value) - 0.1);
            handleVolume();
        } else if (key === 'm') {
            toggleMute();
        }
    });
    // ----------------------------------------------------
    // Event Listeners Hooks
    // ----------------------------------------------------
    playBtn.addEventListener('click', togglePlay);
    prevBtn.addEventListener('click', prevSong);
    nextBtn.addEventListener('click', nextSong);
    
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', updateScreenDetails);
    progressContainer.addEventListener('click', setProgress);
    
    volumeSlider.addEventListener('input', handleVolume);
    muteBtn.addEventListener('click', toggleMute);
    
    shuffleBtn.addEventListener('click', toggleShuffle);
    loopBtn.addEventListener('click', toggleLoop);
    favoriteBtn.addEventListener('click', toggleFavorite);
    themeToggleBtn.addEventListener('click', toggleTheme);
    // Default Initialization
    loadSong(playlist[currentIndex]);
    renderPlaylist();
    renderRecentList();
});
