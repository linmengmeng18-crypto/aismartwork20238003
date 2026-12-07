/* ==========================================================================
   music-player.js — 다중 트랙 배경음악 컨트롤러
   - 3종 음원 선택: Ambient Technology, Soft Piano, Corporate Background
   - 재생/일시정지, 음소거/해제, 음악 끄기(전 페이지 중단), 볼륨 조절
   - 첫 방문 시 자동 재생 금지 (사용자 조작으로 시작), sessionStorage 상태 유지
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'p3_navy_gold_music_v1';
  var BASE = document.body.getAttribute('data-base') || '.';

  var TRACKS = [
    { id: 'ambient', title: 'Ambient Technology', desc: '차분한 기술·분석 분위기', file: 'assets/music/ambient-technology.mp3' },
    { id: 'piano', title: 'Soft Piano', desc: '부드러운 피아노', file: 'assets/music/soft-piano.wav' },
    { id: 'corporate', title: 'Corporate Background', desc: '전문적인 비즈니스 분위기', file: 'assets/music/corporate-background.wav' }
  ];

  function getTrack(id) {
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].id === id) return TRACKS[i];
    }
    return TRACKS[0];
  }

  function loadState() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      trackId: 'ambient',
      playing: false,
      stopped: false,
      volume: 0.22,
      muted: false,
      time: 0,
      minimized: false
    };
  }

  function saveState(st) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) {}
  }

  function buildWidget(state) {
    var widget = document.createElement('aside');
    widget.id = 'musicWidget';
    widget.className = 'music-widget' + (state.minimized ? ' minimized' : '');
    widget.setAttribute('aria-label', '배경음악 제어 패널');

    var optionsHtml = TRACKS.map(function (t) {
      return '<option value="' + t.id + '"' + (t.id === state.trackId ? ' selected' : '') + '>' + t.title + ' · ' + t.desc + '</option>';
    }).join('');

    widget.innerHTML =
      '<div class="music-head">' +
        '<div class="music-head-title">' +
          '<span class="music-status-dot" id="musicDot"></span>' +
          '<span id="musicTitleLabel">' + getTrack(state.trackId).title + '</span>' +
        '</div>' +
        '<div class="music-head-actions">' +
          '<button type="button" class="music-icon-btn" id="musicStopBtn" title="음악 끄기 (모든 페이지 중단)" aria-label="음악 끄기">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>' +
          '</button>' +
          '<button type="button" class="music-icon-btn" id="musicMinBtn" title="패널 접기/펼치기" aria-label="음악 패널 접기/펼치기">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="music-body">' +
        '<label for="musicTrackSelect" class="sr-only">배경음악 선택</label>' +
        '<select id="musicTrackSelect" class="music-track-select">' + optionsHtml + '</select>' +
        '<div class="music-controls-row">' +
          '<button type="button" class="music-play-btn" id="musicPlayBtn" aria-label="배경음악 재생">' +
            '<span id="musicPlayText">재생</span>' +
          '</button>' +
          '<button type="button" class="music-icon-btn" id="musicMuteBtn" title="음소거 전환" aria-label="음소거">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>' +
          '</button>' +
          '<label for="musicVolSlider" class="sr-only">볼륨 조절</label>' +
          '<input type="range" id="musicVolSlider" class="music-vol" min="0" max="1" step="0.02" value="' + state.volume + '">' +
        '</div>' +
        '<div class="music-now">' +
          '<span id="musicStatusText">대기 중 (클릭해 재생)</span>' +
          '<span id="musicVolPct">' + Math.round(state.volume * 100) + '%</span>' +
        '</div>' +
      '</div>';

    document.body.appendChild(widget);
    return widget;
  }

  function init() {
    var state = loadState();
    var widget = buildWidget(state);

    var dot = document.getElementById('musicDot');
    var titleLabel = document.getElementById('musicTitleLabel');
    var trackSelect = document.getElementById('musicTrackSelect');
    var playBtn = document.getElementById('musicPlayBtn');
    var playText = document.getElementById('musicPlayText');
    var muteBtn = document.getElementById('musicMuteBtn');
    var stopBtn = document.getElementById('musicStopBtn');
    var minBtn = document.getElementById('musicMinBtn');
    var volSlider = document.getElementById('musicVolSlider');
    var statusText = document.getElementById('musicStatusText');
    var volPct = document.getElementById('musicVolPct');
    var headerBtn = document.getElementById('headerMusicBtn');

    var audio = new Audio();
    audio.loop = true;
    audio.preload = 'metadata';

    var currentTrack = getTrack(state.trackId);
    audio.src = BASE + '/' + currentTrack.file;
    audio.volume = typeof state.volume === 'number' ? state.volume : 0.22;
    audio.muted = !!state.muted;

    var loadFailed = false;

    var VOL_ON_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
    var VOL_OFF_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

    function syncUI(customStatus) {
      var isPlaying = !audio.paused && !loadFailed;
      currentTrack = getTrack(state.trackId);
      titleLabel.textContent = currentTrack.title;
      dot.classList.toggle('playing', isPlaying && !audio.muted);
      playText.textContent = isPlaying ? '일시정지' : '재생';
      playBtn.setAttribute('aria-label', isPlaying ? '배경음악 일시정지' : '배경음악 재생');
      muteBtn.innerHTML = audio.muted || audio.volume === 0 ? VOL_OFF_SVG : VOL_ON_SVG;
      muteBtn.setAttribute('aria-label', audio.muted ? '소리 켜기' : '음소거');
      volPct.textContent = audio.muted ? '음소거' : Math.round(audio.volume * 100) + '%';

      if (customStatus) {
        statusText.textContent = customStatus;
      } else if (loadFailed) {
        statusText.textContent = '음원 로드 불가 (사이트 기능 정상)';
      } else if (isPlaying && audio.muted) {
        statusText.textContent = '재생 중 (음소거)';
      } else if (isPlaying) {
        statusText.textContent = '재생 중 · ' + currentTrack.title;
      } else if (state.stopped) {
        statusText.textContent = '종료됨 (전체 페이지 정지)';
      } else if (state.time > 0) {
        statusText.textContent = '일시정지됨';
      } else {
        statusText.textContent = '대기 중 (클릭해 재생)';
      }
    }

    audio.addEventListener('error', function () {
      loadFailed = true;
      syncUI();
    });

    audio.addEventListener('loadedmetadata', function () {
      loadFailed = false;
      if (state.time && state.time < audio.duration) {
        try { audio.currentTime = state.time; } catch (e) {}
      }
    });

    trackSelect.addEventListener('change', function () {
      var wasPlaying = !audio.paused;
      state.trackId = trackSelect.value;
      state.time = 0;
      state.stopped = false;
      loadFailed = false;
      var tr = getTrack(state.trackId);
      audio.src = BASE + '/' + tr.file;
      saveState(state);
      if (wasPlaying) {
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
        syncUI('트랙 선택됨: ' + tr.title);
      }
    });

    playBtn.addEventListener('click', function () {
      if (loadFailed) return;
      if (audio.paused) {
        state.stopped = false;
        audio.play().then(function () {
          state.playing = true;
          saveState(state);
          syncUI();
        }).catch(function () {
          state.playing = false;
          saveState(state);
          syncUI('재생 버튼을 다시 눌러주세요');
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

    stopBtn.addEventListener('click', function () {
      audio.pause();
      try { audio.currentTime = 0; } catch (e) {}
      state.playing = false;
      state.stopped = true;
      state.time = 0;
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

    minBtn.addEventListener('click', function () {
      state.minimized = widget.classList.toggle('minimized');
      saveState(state);
    });

    if (headerBtn) {
      headerBtn.addEventListener('click', function () {
        if (widget.classList.contains('minimized')) {
          widget.classList.remove('minimized');
          state.minimized = false;
          saveState(state);
        }
        widget.classList.add('highlight-pulse');
        setTimeout(function () { widget.classList.remove('highlight-pulse'); }, 900);
        trackSelect.focus();
      });
    }

    window.addEventListener('beforeunload', function () {
      state.playing = !audio.paused && !state.stopped;
      state.time = audio.currentTime || 0;
      state.volume = audio.volume;
      state.muted = audio.muted;
      saveState(state);
    });

    if (state.playing && !state.stopped) {
      audio.play().then(function () {
        syncUI();
      }).catch(function () {
        state.playing = false;
        saveState(state);
        syncUI('재생 클릭 시 이어듣기');
      });
    } else {
      syncUI();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
