/* V1.0 persistent playback runtime — independent of #main page render lifecycle.
 * Only on-site licensed audio (kind="native") supports full controls and
 * automatic continuation. Third-party official embeds keep their own controls
 * and are mounted strictly on demand; external-only records never show a fake
 * on-site play button.
 */
(() => {
  "use strict";
  const T = (zh, en) => (window.lang === "zh" ? zh : en);
  const E = x => String(x ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = s => {
    if (!Number.isFinite(s) || s < 0) return "0:00";
    const m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ":" + String(r).padStart(2, "0");
  };

  const state = {
    id: null, kind: null, status: "idle", queue: [], index: -1,
    error: "", embedUrl: "", src: null, embed: null, record: null,
    position: 0, duration: 0, autoAdvance: false
  };
  let audio = null, host = null, dock = null, seekEl = null, timeEl = null,
      feedbackEl = null, titleEl = null, artistEl = null, statusEl = null,
      toggleBtn = null, prevBtn = null, nextBtn = null, closeBtn = null,
      embedMounted = false, stallTimer = null, lastSeekSent = -1;

  function boot() {
    if (dock) return;
    dock = document.getElementById("player-dock");
    if (!dock) return;
    dock.innerHTML =
      '<div class="dock-inner">' +
        '<div class="dock-vinyl" aria-hidden="true"></div>' +
        '<div class="dock-info"><strong class="dock-title"></strong>' +
          '<span class="dock-artist"></span><span class="dock-status"></span></div>' +
        '<div class="dock-progress"><input type="range" id="dock-seek" min="0" max="1000" value="0" aria-label="' + E(T("播放进度", "Playback position")) + '">' +
          '<span class="dock-time">0:00 / 0:00</span></div>' +
        '<div class="dock-controls">' +
          '<button type="button" data-dock="prev" aria-label="' + E(T("上一首", "Previous")) + '">⏮</button>' +
          '<button type="button" data-dock="toggle" class="primary" aria-label="' + E(T("播放 / 暂停", "Play / pause")) + '">▶</button>' +
          '<button type="button" data-dock="next" aria-label="' + E(T("下一首", "Next")) + '">⏭</button>' +
          '<button type="button" data-dock="close" aria-label="' + E(T("关闭播放器", "Close player")) + '">×</button>' +
        '</div>' +
        '<div class="dock-media"><audio id="audio" preload="none"></audio><div id="unified-embed-host"></div></div>' +
        '<div class="dock-feedback" role="status" aria-live="polite"></div>' +
      '</div>';
    audio = dock.querySelector("#audio");
    host = dock.querySelector("#unified-embed-host");
    seekEl = dock.querySelector("#dock-seek");
    timeEl = dock.querySelector(".dock-time");
    feedbackEl = dock.querySelector(".dock-feedback");
    titleEl = dock.querySelector(".dock-title");
    artistEl = dock.querySelector(".dock-artist");
    statusEl = dock.querySelector(".dock-status");
    toggleBtn = dock.querySelector('[data-dock="toggle"]');
    prevBtn = dock.querySelector('[data-dock="prev"]');
    nextBtn = dock.querySelector('[data-dock="next"]');
    closeBtn = dock.querySelector('[data-dock="close"]');

    audio.addEventListener("loadedmetadata", () => {
      state.duration = Number(audio.duration) || 0;
      clearStall();
      sync();
    });
    audio.addEventListener("timeupdate", () => {
      state.position = Number(audio.currentTime) || 0;
      state.duration = Number(audio.duration) || 0;
      if (state.status === "loading" && !audio.paused) state.status = "playing";
      updateProgress();
      updateMediaSessionPosition();
    });
    audio.addEventListener("play", () => {
      clearStall();
      state.status = "playing";
      state.error = "";
      armStall();
      sync();
    });
    audio.addEventListener("playing", () => {
      clearStall();
      state.status = "playing";
      state.error = "";
      sync();
    });
    audio.addEventListener("pause", () => {
      clearStall();
      if (["playing", "loading", "paused"].includes(state.status)) state.status = "paused";
      sync();
    });
    audio.addEventListener("waiting", () => { state.status = "loading"; armStall(); sync(); });
    audio.addEventListener("stalled", () => { state.status = "loading"; sync(); });
    audio.addEventListener("canplay", () => { clearStall(); sync(); });
    audio.addEventListener("error", () => fail(T("音频加载失败或音源不可用，请检查网络或打开原平台来源。",
      "Audio failed to load or the source is unavailable; check your connection or open the original platform.")));
    audio.addEventListener("ended", () => {
      clearStall();
      state.status = "paused";
      state.position = 0;
      const next = peek(1);
      if (next && next.kind === "native") {
        play(next.id, { queue: state.queue, fromAuto: true });
      } else if (next) {
        state.error = T("下一首为第三方官方嵌入，不支持自动续播；请手动播放。",
          "The next item is a third-party official embed and cannot auto-continue; start it manually.");
        state.status = "blocked";
        sync();
      } else {
        state.error = T("队列播放完毕。", "End of queue.");
        state.status = "paused";
        sync();
      }
    });

    seekEl.addEventListener("input", () => {
      const f = Number(seekEl.value) / 1000;
      if (state.kind === "native" && state.duration > 0) {
        try { audio.currentTime = f * state.duration; } catch (_) {}
      }
    });
    seekEl.addEventListener("change", () => {
      const f = Number(seekEl.value) / 1000;
      if (state.kind === "native" && state.duration > 0) {
        try { audio.currentTime = f * state.duration; } catch (_) {}
        updateMediaSessionPosition();
      }
    });
    dock.addEventListener("click", e => {
      const b = e.target.closest("[data-dock]");
      if (!b) return;
      const a = b.dataset.dock;
      if (a === "toggle") toggle();
      else if (a === "prev") step(-1);
      else if (a === "next") step(1);
      else if (a === "close") stop();
    });
    installMediaSession();
    sync();
  }

  function clearStall() { if (stallTimer) { clearTimeout(stallTimer); stallTimer = null; } }
  function armStall() {
    clearStall();
    stallTimer = setTimeout(() => {
      if (state.kind === "native" && state.status === "loading") {
        fail(T("音频缓冲超时，请稍后重试或打开原平台来源。",
          "Audio buffering timed out; retry later or open the original platform."));
      }
    }, 15000);
  }
  function fail(msg) {
    clearStall();
    state.error = msg;
    state.status = "error";
    sync();
  }
  function stageOf(id) {
    if (typeof window.hpResolve === "function" && typeof window.hpStage === "function") {
      const r = window.hpResolve(id);
      return r ? window.hpStage(r) : null;
    }
    return null;
  }
  function peek(delta) {
    if (!state.queue.length) return null;
    const i = state.index < 0 ? 0 : (state.index + delta + state.queue.length) % state.queue.length;
    const id = state.queue[i];
    const st = stageOf(id);
    return st ? { id, index: i, kind: st.kind, src: st.src, embed: st.embed, url: st.url } : null;
  }

  function mountEmbed(e) {
    if (!host || !e || !e.iframe_url) return;
    if (embedMounted && host.dataset.url === e.iframe_url) return;
    host.innerHTML = "";
    host.dataset.url = e.iframe_url;
    const f = document.createElement("iframe");
    f.id = "unified-embed";
    f.title = (window.lang === "zh" ? e.title_zh : e.title_en) || e.title_en || "Official embed";
    f.src = e.iframe_url;
    f.style.height = Math.max(120, Math.min(300, Number(e.height) || 190)) + "px";
    f.style.maxWidth = "100%";
    f.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
    f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    f.setAttribute("allowfullscreen", "");
    f.setAttribute("loading", "lazy");
    host.appendChild(f);
    embedMounted = true;
  }
  function clearEmbed() {
    if (host) { host.innerHTML = ""; delete host.dataset.url; }
    embedMounted = false;
  }

  function play(id, opts) {
    opts = opts || {};
    const st = stageOf(id);
    if (!st) return false;
    if (opts.queue && opts.queue.length) state.queue = opts.queue.slice();
    else if (!state.queue.length) state.queue = [id];
    state.index = Math.max(0, state.queue.indexOf(id));
    state.id = id;
    state.kind = st.kind;
    state.src = st.src || null;
    state.embed = st.embed || null;
    state.record = typeof window.hpResolve === "function" ? window.hpResolve(id) : null;
    state.error = "";
    state.position = 0;
    state.duration = 0;
    state.autoAdvance = !!opts.fromAuto;
    clearStall();

    if (st.kind === "native") {
      clearEmbed();
      const url = st.src && st.src.audio_url;
      if (!url) return fail(T("该音源缺少可播放地址。", "This source has no playable URL.")), false;
      state.status = "loading";
      state.embedUrl = "";
      sync();
      if (audio.getAttribute("src") !== url) audio.src = url;
      audio.load();
      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(err => {
          if (err && err.name === "AbortError") return;
          fail(T("浏览器拒绝自动播放或音频不可用，请点击播放按钮重试。",
            "Playback was blocked or the audio is unavailable; press play to retry."));
        });
      }
    } else if (st.kind === "official") {
      try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch (_) {}
      state.status = "embed_ready";
      state.embedUrl = (st.embed && st.embed.iframe_url) || "";
      mountEmbed(st.embed);
      state.error = T("第三方官方嵌入：请在官方控件中启动播放；本站无法接管其播放状态或自动续播。",
        "Third-party official embed: start playback in its official controls; this site cannot take over its playback state or auto-continue.");
      sync();
    } else {
      try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch (_) {}
      clearEmbed();
      state.status = "external";
      state.embedUrl = st.url || "";
      state.error = T("该条目仅提供原平台外链，无站内播放按钮。",
        "External link only; there is no on-site play button for this item.");
      sync();
    }
    updateMediaSession();
    notify();
    return true;
  }

  function toggle() {
    if (!state.id) return;
    if (state.kind === "native") {
      if (audio.paused) { state.error = ""; const p = audio.play(); if (p && p.catch) p.catch(() => fail(T("无法启动播放，请检查音源或网络。", "Unable to start playback; check the source or connection."))); }
      else audio.pause();
    } else if (state.kind === "official") {
      mountEmbed(state.embed);
      state.error = T("请在官方控件中启动播放，平台限制与逐曲证据仍适用。",
        "Start playback in the official controls; platform limits and per-track evidence still apply.");
    }
    sync();
    notify();
  }
  function step(delta) {
    const next = peek(delta);
    if (!next) return;
    play(next.id, { queue: state.queue, fromAuto: false });
  }
  function stop() {
    clearStall();
    try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch (_) {}
    clearEmbed();
    Object.assign(state, { id: null, kind: null, status: "idle", queue: [], index: -1, error: "", embedUrl: "", src: null, embed: null, record: null, position: 0, duration: 0, autoAdvance: false });
    if ("mediaSession" in navigator) {
      try { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = "none"; } catch (_) {}
    }
    sync();
    notify();
  }

  function updateProgress() {
    if (!seekEl) return;
    const f = state.duration > 0 ? Math.max(0, Math.min(1, state.position / state.duration)) : 0;
    seekEl.value = String(Math.round(f * 1000));
    seekEl.disabled = state.kind !== "native" || state.duration <= 0;
    if (timeEl) timeEl.textContent = fmt(state.position) + " / " + fmt(state.duration);
  }
  function statusLabel() {
    if (state.status === "playing") return T("正在播放", "Playing");
    if (state.status === "paused") return T("已暂停", "Paused");
    if (state.status === "loading") return T("缓冲中…", "Buffering…");
    if (state.status === "embed_ready") return T("官方嵌入已载入 · 请在官方控件启动", "Official embed loaded · start in official controls");
    if (state.status === "external") return T("仅原平台外链", "External link only");
    if (state.status === "error") return T("播放失败", "Playback error");
    if (state.status === "blocked") return T("无法自动续播", "Auto-continue unavailable");
    return "";
  }
  function sync() {
    if (!dock) return;
    const r = state.record;
    const label = r && typeof window.hpTitle === "function" ? window.hpTitle(r) : (state.id || "");
    const who = r && (r.performers || []).length ? r.performers.join(" · ") : "";
    dock.hidden = !state.id;
    dock.dataset.playId = state.id || "";
    dock.dataset.playKind = state.kind || "none";
    dock.dataset.playStatus = state.status;
    if (titleEl) titleEl.textContent = label;
    if (artistEl) artistEl.textContent = who;
    if (statusEl) statusEl.textContent = statusLabel();
    if (toggleBtn) {
      toggleBtn.textContent = state.kind === "native" && state.status === "playing" ? "❚❚" : "▶";
      toggleBtn.disabled = !state.id || state.kind === "external";
    }
    if (prevBtn) prevBtn.disabled = state.index <= 0;
    if (nextBtn) nextBtn.disabled = state.index < 0 || state.index >= state.queue.length - 1;
    if (feedbackEl) {
      const msg = state.error || "";
      feedbackEl.textContent = msg;
      feedbackEl.hidden = !msg;
    }
    updateProgress();
  }
  function notify() {
    if (typeof window.hpPlayerChanged === "function") window.hpPlayerChanged();
  }

  function installMediaSession() {
    if (!("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    try { ms.setActionHandler("play", () => { if (state.kind === "native") toggle(); }); } catch (_) {}
    try { ms.setActionHandler("pause", () => { if (state.kind === "native" && !audio.paused) audio.pause(); }); } catch (_) {}
    try { ms.setActionHandler("previoustrack", () => { if (state.kind === "native") step(-1); }); } catch (_) {}
    try { ms.setActionHandler("nexttrack", () => { if (state.kind === "native") step(1); }); } catch (_) {}
    try {
      ms.setActionHandler("seekto", d => {
        if (state.kind === "native" && state.duration > 0 && Number.isFinite(d.seekTime)) {
          audio.currentTime = Math.max(0, Math.min(state.duration, d.seekTime));
          updateMediaSessionPosition();
        }
      });
    } catch (_) {}
  }
  function updateMediaSession() {
    if (!("mediaSession" in navigator) || !("MediaMetadata" in window)) return;
    const r = state.record;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: r && typeof window.hpTitle === "function" ? window.hpTitle(r) : (state.id || ""),
        artist: r && (r.performers || []).length ? r.performers.join(" · ") : "",
        album: (r && (r.release_ids || []).length && typeof window.hpResolve === "function") ? (window.hpResolve(r.release_ids[0])?.title_en || "") : ""
      });
    } catch (_) {}
    updateMediaSessionPosition();
  }
  function updateMediaSessionPosition() {
    if (!("mediaSession" in navigator) || !navigator.mediaSession.setPositionState) return;
    if (state.kind !== "native" || !Number.isFinite(state.duration) || state.duration <= 0) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: state.duration,
        playbackRate: audio.playbackRate || 1,
        position: Math.max(0, Math.min(state.duration, state.position || 0))
      });
    } catch (_) {}
  }

  window.HPEngine = {
    boot, play, toggle, step, stop, sync, notify,
    get state() { return state; },
    get audio() { return audio; },
    peek
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
