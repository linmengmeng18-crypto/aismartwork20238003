/* ==========================================================================
   audio-player.js — 우측 하단 플로팅 테크놀로지 앰비언스 플레이어
   - 자동 재생 금지: 사용자가 재생 버튼을 눌러야 시작
   - 페이지 이동 간 음량/상태 유지 (sessionStorage)
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'coupang_p3_bgm_v1';
  var AUDIO_SRC = 'assets/audio/background-ambient.mp3';

  function loadState() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { playing: false, volume: 0.22, muted: false, time: 0, collapsed: false };
  }

  function saveState(st) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) {}
  }

  function createPlayerUI(state) {
    var widget = document.createElement('aside');
    widget.className = 'audio-widget' + (state.collapsed ? ' collapsed' : '');
    widget.setAttribute('aria-label', '배경음악 플레이어');
    widget.innerHTML =
      '<button type="button" class="audio-btn primary" id="bgmPlayBtn" aria-label="배경음악 재생">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' +
      '</button>' +
      '<div class="audio-status-meta">' +
        '<span class="audio-title">배경음악</span>' +
        '<span class="audio-state" id="bgmStateText">재생 대기</span>' +
      '</div>' +
      '<div class="audio-vol-wrap">' +
        '<button type="button" class="audio-btn" id="bgmMuteBtn" aria-label="음소거 전환">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>' +
        '</button>' +
        '<label for="bgmVolSlider" class="sr-only">배경음악 음량</label>' +
        '<input type="range" id="bgmVolSlider" class="audio-vol" min="0" max="1" step="0.02" value="' + state.volume + '">' +
      '</div>' +
      '<button type="button" class="audio-btn" id="bgmCollapseBtn" aria-label="음악 플레이어 접기/펼치기" title="접기/펼치기">' +
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>' +
      '</button>';

    document.body.appendChild(widget);
    return widget;
  }

  function initAudioPlayer() {
    var state = loadState();
    var widget = createPlayerUI(state);
    var playBtn = document.getElementById('bgmPlayBtn');
    var muteBtn = document.getElementById('bgmMuteBtn');
    var volSlider = document.getElementById('bgmVolSlider');
    var stateText = document.getElementById('bgmStateText');
    var collapseBtn = document.getElementById('bgmCollapseBtn');

    var audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = typeof state.volume === 'number' ? state.volume : 0.22;
    audio.muted = !!state.muted;

    var audioAvailable = true;

    var PLAY_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
    var PAUSE_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
    var VOL_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
    var MUTE_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

    function syncUI() {
      var isPlaying = !audio.paused && audioAvailable;
      playBtn.innerHTML = isPlaying ? PAUSE_ICON : PLAY_ICON;
      playBtn.setAttribute('aria-label', isPlaying ? '배경음악 일시정지' : '배경음악 재생');
      muteBtn.innerHTML = audio.muted || audio.volume === 0 ? MUTE_ICON : VOL_ICON;
      muteBtn.setAttribute('aria-label', audio.muted ? '음소거 해제' : '음소거');

      if (!audioAvailable) {
        stateText.textContent = '파일 준비 중';
        playBtn.disabled = true;
      } else if (isPlaying && audio.muted) {
        stateText.textContent = '음소거됨';
      } else if (isPlaying) {
        stateText.textContent = '재생 중';
      } else if (state.time > 0) {
        stateText.textContent = '일시정지';
      } else {
        stateText.textContent = '재생 대기';
      }
    }

    audio.addEventListener('error', function () {
      audioAvailable = false;
      syncUI();
    });

    audio.addEventListener('loadedmetadata', function () {
      if (state.time && state.time < audio.duration) {
        try { audio.currentTime = state.time; } catch (e) {}
      }
    });

    playBtn.addEventListener('click', function () {
      if (!audioAvailable) return;
      if (audio.paused) {
        audio.play().then(function () {
          state.playing = true;
          saveState(state);
          syncUI();
        }).catch(function () {
          state.playing = false;
          saveState(state);
          syncUI();
        });
      } else {
        audio.pause();
        state.playing = false;
        state.time = audio.currentTime || 0;
        saveState(state);
        syncUI();
      }
    });

    muteBtn.addEventListener('click', function () {
      audio.muted = !audio.muted;
      state.muted = audio.muted;
      saveState(state);
      syncUI();
    });

    volSlider.addEventListener('input', function () {
      var v = parseFloat(volSlider.value);
      audio.volume = v;
      if (v > 0 && audio.muted) {
        audio.muted = false;
        state.muted = false;
      }
      state.volume = v;
      saveState(state);
      syncUI();
    });

    collapseBtn.addEventListener('click', function () {
      var collapsed = widget.classList.toggle('collapsed');
      state.collapsed = collapsed;
      saveState(state);
    });

    // Save playback position before navigating away
    window.addEventListener('beforeunload', function () {
      state.playing = !audio.paused;
      state.time = audio.currentTime || 0;
      state.volume = audio.volume;
      state.muted = audio.muted;
      saveState(state);
    });

    // Resume only if user had explicitly started playback on a previous page
    if (state.playing) {
      audio.play().then(function () {
        syncUI();
      }).catch(function () {
        state.playing = false;
        saveState(state);
        syncUI();
        stateText.textContent = '클릭해 이어듣기';
      });
    } else {
      syncUI();
    }
  }

  document.addEventListener('DOMContentLoaded', initAudioPlayer);
})();
