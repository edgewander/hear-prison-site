/* Bookshelf & Record Shelf — retro typographic covers, bilingual discovery, no invented covers or audio. */
(() => {
const SH = () => window.SHELF_DATA || { books: [], albums: [], relations: [], matrix: [], audit: {} };
const state = { book: { q: "", cat: "all", status: "all" }, album: { q: "", cat: "all" } };
const LAB = {
  book_cat: { core: ["核心书目", "Core"], historical_song_collection: ["历史歌集", "Historical song collections"], related: ["延伸阅读", "Related reading"] },
  album_cat: { in_prison_or_field_recording: ["狱内 / 田野录制", "In-prison & field"], in_prison_live_recording: ["狱内现场演出", "In-prison live"], prison_music_education: ["监狱音乐教育", "Prison music education"], prison_theme_or_unverified: ["监狱主题 / 待核", "Prison theme / unverified"] },
  acq: { complete_original: ["完整原著", "Complete original"], toc_and_preface: ["目录与序言", "TOC & preface"], professional_review: ["专业书评", "Professional review"], bibliographic_only: ["仅有书目信息", "Bibliographic only"] },
};
const L = (pair) => lang === "zh" ? pair[0] : pair[1];
const bt = b => (lang === "zh" ? (b.title_zh || b.title_original || b.title_en) : (b.title_en || b.title_original || b.title_zh)) || b.id;
const at = a => (lang === "zh" ? (a.title_zh || a.title_original || a.title_en) : (a.title_en || a.title_original || a.title_zh)) || a.id;
const bd = b => (lang === "zh" ? (b.background_zh || b.background_en) : (b.background_en || b.background_zh)) || "";
const ad = a => (lang === "zh" ? (a.background_zh || a.background_en) : (a.background_en || a.background_zh)) || "";
const uOK = u => { try { return new URL(u).protocol === "https:"; } catch { return false; } };
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const T = (a, b) => lang === "zh" ? a : b;

const KEYWORDS = {
  cash: ["johnny cash", "卡什"], folsom: ["folsom", "福尔瑟姆"], quentin: ["san quentin", "圣昆廷", "圣昆汀"],
  bbking: ["b.b. king", "bb king"], zomba: ["zomba", "宗巴"], lomax: ["lomax", "罗马克斯", "洛马克斯"],
  angola: ["angola", "安哥拉"],
};
const matrixFor = text => {
  const low = String(text || "").toLowerCase();
  if (!low) return [];
  const out = [];
  for (const m of SH().matrix || []) {
    const words = KEYWORDS[m.key] || [];
    if (words.some(w => low.includes(w))) out.push(m);
  }
  return out;
};
const matrixBlock = (text, compact) => {
  const arr = matrixFor(text);
  if (!arr.length) return "";
  return '<section class="shelf-section"><h3>' + E(T("跨站关联", "Across the matrix")) + '</h3>' +
    (compact ? '<div class="shelf-chips">' : '<div class="shelf-links">') +
    arr.map(m => '<span class="shelf-topic">' + E(lang === "zh" ? m.zh : m.en) + '</span>' +
      m.links.map(l => '<a target="_blank" rel="noopener noreferrer" href="' + E(l.url) + '">' + E(lang === "zh" ? l.zh : l.en) + ' ↗</a>').join("")).join("") +
    '</div></section>';
};
const cover = (r, kind) => {
  const label = kind === "book" ? bt(r) : at(r);
  const sub = kind === "book" ? (r.author || "") : (r.artist || "");
  const mark = kind === "book" ? "▤" : "◎";
  const yr = r.year || "";
  return '<div class="shelf-cover ' + kind + '"><span class="shelf-cover-mark">' + mark + '</span>' +
    '<b>' + E(label.length > 54 ? label.slice(0, 54) + "…" : label) + '</b>' +
    '<small>' + E(sub.length > 44 ? sub.slice(0, 44) + "…" : sub) + (yr ? ' · ' + E(yr) : '') + '</small></div>';
};
const audioGuideBlock = r => {
  const zh = r.audio_guide_audio_zh, en = r.audio_guide_audio_en;
  if (!zh && !en) return ""; // No empty player, no placeholder programme.
  const src = lang === "zh" ? (zh || en) : (en || zh);
  const title = lang === "zh" ? r.audio_guide_title_zh : r.audio_guide_title_en;
  const dur = Number(r.audio_guide_duration_seconds);
  const trans = lang === "zh" ? r.audio_guide_transcript_zh : r.audio_guide_transcript_en;
  return '<section class="shelf-section"><h3>' + E(T("中英文双人对谈音频导读", "Bilingual two-voice audio guide")) + '</h3>' +
    (title ? '<p class="small">' + E(title) + (dur > 0 ? ' · ' + Math.floor(dur / 60) + ':' + String(dur % 60).padStart(2, "0") : '') + '</p>' : '') +
    '<audio controls preload="none" src="' + E(src) + '"></audio>' +
    (trans ? '<p>' + E(trans) + '</p>' : '') +
    ((r.audio_guide_references || []).length ? '<div class="shelf-links">' + r.audio_guide_references.map(x =>
      typeof x === "string" ? '<span>' + E(x) + '</span>' : (uOK(x.url) ? '<a target="_blank" rel="noopener noreferrer" href="' + E(x.url) + '">' + E(x.label || x.url) + '</a>' : '<span>' + E(x.label || "") + '</span>')).join("") + '</div>' : '') +
    (r.audio_guide_rights_note ? '<p class="small">' + E(r.audio_guide_rights_note) + '</p>' : '') + '</section>';
};
const shelfCard = (r, kind) => {
  const id = kind === "book" ? "hp-b-" : "hp-a-";
  const href = "#" + kind + "shelf/" + encodeURIComponent(r.id);
  const d = kind === "book" ? bd(r) : ad(r);
  const meta = kind === "book"
    ? [r.author, r.year, r.publisher].filter(Boolean).join(" · ")
    : [r.artist, r.year || r.release_date, r.label].filter(Boolean).join(" · ");
  const badge = kind === "book"
    ? (LAB.acq[r.acquisition_status] ? L(LAB.acq[r.acquisition_status]) : T("书目", "Bibliography"))
    : (LAB.album_cat[r.recording_context_class] ? L(LAB.album_cat[r.recording_context_class]) : T("唱片", "Release"));
  return '<article class="shelf-card"><a class="shelf-card-link" href="' + href + '" data-shelf-nav="' + E(href) + '">' +
    cover(r, kind) + '<div class="shelf-card-body"><div class="meta"><span class="badge">' + E(badge) + '</span>' +
    (r.track_count ? '<span>' + E(r.track_count) + ' ' + T("首", "tracks") + '</span>' : '') + '</div>' +
    '<h3>' + E(kind === "book" ? bt(r) : at(r)) + '</h3><p class="small">' + E(meta) + '</p>' +
    '<p>' + E(d.length > 92 ? d.slice(0, 92) + "…" : d) + '</p></div></a></article>';
};
const featured = (kind) => {
  const rows = kind === "book" ? SH().books : SH().albums;
  const pick = kind === "book"
    ? rows.filter(r => r.shelf_category === "core" && bd(r)).concat(rows.filter(r => bd(r)))
    : rows.filter(r => ["in_prison_or_field_recording", "in_prison_live_recording"].includes(r.recording_context_class) && ad(r))
        .concat(rows.filter(r => ad(r)), rows);
  const seen = new Set(), out = [];
  for (const r of pick) { if (!seen.has(r.id)) { seen.add(r.id); out.push(r); } if (out.length >= 5) break; }
  return out;
};
window.shelfHomeBlocks = function () {
  const bk = featured("book"), al = featured("album");
  const block = (kind, title, items, more) =>
    '<section class="section side-block shelf-preview"><div class="heading"><h2>' + E(title) + '</h2>' +
    '<button class="plain" data-page="' + more + '">' + E(T("更多", "More")) + ' →</button></div>' +
    '<div class="shelf-preview-list">' + items.map(r => {
      const href = "#" + kind + "shelf/" + encodeURIComponent(r.id);
      const name = kind === "book" ? bt(r) : at(r);
      const sub = kind === "book" ? [r.author, r.year].filter(Boolean).join(" · ") : [r.artist, r.year].filter(Boolean).join(" · ");
      return '<div class="side-item"><span class="side-icon">' + (kind === "book" ? "▤" : "◎") + '</span>' +
        '<div><strong><a href="' + href + '" data-shelf-nav="' + E(href) + '">' + E(name) + '</a></strong>' +
        '<p class="small">' + E(sub) + '</p></div>' +
        '<button class="outline" data-shelf-nav="' + E(href) + '">' + E(T("详情", "Open")) + '</button></div>';
    }).join("") + '</div></section>';
  return block("book", T("书架", "Bookshelf"), bk, "bookshelf") +
    block("album", T("唱片架", "Record Shelf"), al, "recordshelf");
};
const searchBar = (kind, val) =>
  '<div class="toolbar"><input id="shelf-search" value="' + E(val) + '" placeholder="' +
  E(kind === "book" ? T("搜索书名、作者、出版社、简介", "Search title, author, publisher…") : T("搜索唱片、演唱者、监狱、曲目", "Search album, artist, prison, tracks…")) + '">' +
  '<button id="shelf-do-search" class="action" data-shelf-search="' + E(kind) + '">' + E(T("搜索", "Search")) + '</button></div>';
const chips = (items, active, attr, val) =>
  '<div class="filterrow"><span class="filterlabel">' + E(T("分类", "Category")) + '</span><div class="chips">' +
  items.map(([v, t]) => '<button class="pill ' + (active === v ? "active" : "") + '" aria-pressed="' + (active === v) + '" ' + attr + '="' + E(v) + '" data-shelf-value="' + E(val) + '">' + E(t) + '</button>').join("") + '</div></div>';
window.shelfListPage = function (kind) {
  const sh = SH(), isBook = kind === "book", s = state[kind];
  const all = isBook ? sh.books : sh.albums;
  const cats = isBook
    ? [["all", T("全部", "All")], ...Object.entries(LAB.book_cat).map(([k, v]) => [k, L(v)])]
    : [["all", T("全部", "All")], ...Object.entries(LAB.album_cat).map(([k, v]) => [k, L(v)])];
  const q = (s.q || "").trim().toLowerCase();
  const rows = all.filter(r => {
    if (isBook && s.cat !== "all" && r.shelf_category !== s.cat) return false;
    if (!isBook && s.cat !== "all" && r.recording_context_class !== s.cat) return false;
    if (isBook && s.status !== "all" && r.acquisition_status !== s.status) return false;
    if (!q) return true;
    const hay = isBook ? [bt(r), r.title_original, r.title_en, r.author, r.publisher, bd(r)].join(" ") :
      [at(r), r.title_original, r.title_en, r.artist, r.label, r.prison, r.project, ad(r), ...(r.tracks || []).map(t => t.title_original || t.title_en)].join(" ");
    return String(hay).toLowerCase().includes(q);
  });
  const head = isBook
    ? '<div class="eyebrow">BOOKSHELF</div><h1>' + E(T("书架", "Bookshelf")) + '</h1>'
    : '<div class="eyebrow">RECORD SHELF</div><h1>' + E(T("唱片架", "Record Shelf")) + '</h1>';
  const statusRow = isBook
    ? '<div class="filterrow"><span class="filterlabel">' + E(T("原著获取", "Original text")) + '</span><div class="chips">' +
      [["all", T("全部", "All")], ...Object.entries(LAB.acq).map(([k, v]) => [k, L(v)])].map(([v, t]) =>
        '<button class="pill ' + (s.status === v ? "active" : "") + '" aria-pressed="' + (s.status === v) + '" data-shelf-status="' + E(v) + '">' + E(t) + '</button>').join("") + '</div></div>'
    : '';
  return '<div class="heading"><div>' + head + '</div><span class="small">' + rows.length + ' / ' + all.length + ' ' + E(T("条已审核记录", "reviewed records")) + '</span></div>' +
    '<p>' + E(isBook
      ? T("出版信息、内容简述、合法阅读入口与原著获取状态；未授权封面统一使用文字封面。", "Publication details, description, lawful reading entrances and original-text status; unauthorized covers use typographic covers.")
      : T("发行信息、历史背景、已有曲目与合法收听入口；未授权封面统一使用文字封面。", "Release details, historical background, existing tracklist and lawful listening entrances; unauthorized covers use typographic covers.")) + '</p>' +
    searchBar(kind, s.q) +
    '<div class="filterbox">' + chips(cats, s.cat, "data-shelf-cat", kind) + statusRow +
    '<button class="reset" data-shelf-reset="' + kind + '">' + E(T("清除全部筛选", "Reset filters")) + '</button></div>' +
    (rows.length ? '<div class="shelf-grid">' + rows.map(r => shelfCard(r, kind)).join("") + '</div>' : '<div class="emptybox">' + E(T("没有匹配项", "No results")) + '</div>') +
    '<p class="small section">' + E(T("上线审核：", "Publication review: ")) +
    E(sh.audit.books_base + sh.audit.albums_base) + ' ' + E(T("条冻结底稿中，", "frozen records; ")) +
    E((sh.audit.held.books || []).length + (sh.audit.held.albums || []).length) + ' ' + E(T("条待核记录暂未公开；封面展示授权 0；音频导读尚未制作。", "held pending verification; 0 authorized covers; no audio guides produced yet.")) + '</p>';
};
const dl = (label, value) => value ? '<dt>' + E(label) + '</dt><dd>' + E(value) + '</dd>' : '';
const audioBtn = (id) => '<button class="plain" data-detail="' + E(id) + '">' + E(T("查看音乐档案", "Open music record")) + ' →</button>';
window.shelfBookPage = function (id) {
  const b = (SH().books || []).find(x => x.id === id);
  if (!b) return '<div class="emptybox">' + E(T("未找到该书目", "Book not found")) + '</div>';
  const links = [];
  if (uOK(b.reading_url)) links.push('<a class="action" target="_blank" rel="noopener noreferrer" href="' + E(b.reading_url) + '">' + E(T("合法在线阅读", "Lawful online reading")) + ' ↗</a>');
  if (uOK(b.acquisition_url)) links.push('<a class="outline" target="_blank" rel="noopener noreferrer" href="' + E(b.acquisition_url) + '">' + E(T("原著获取依据", "Acquisition source")) + ' ↗</a>');
  if (uOK(b.source_url)) links.push('<a class="outline" target="_blank" rel="noopener noreferrer" href="' + E(b.source_url) + '">' + E(T("书目来源", "Bibliographic source")) + ' ↗</a>');
  const rels = (SH().relations || []).filter(r => (r.from === "article" && r.to === "book" && r.to_id === id) || (r.from === "book" && r.from_id === id));
  const arts = rels.filter(r => r.from === "article").map(r => r.from_id);
  const ext = rels.filter(r => r.to === "external_album_reference").map(r => r.to_object);
  const cross = matrixFor([bt(b), b.title_original, b.author, bd(b)].join(" "));
  const musicFromCross = cross.flatMap(m => m.links.filter(l => l.site === "hear-prison" && l.url.includes("#item/")).map(l => l.url.split("#item/")[1]));
  const musicIds = [...new Set([...(b.related_music_ids || []), ...musicFromCross])].filter(x => get(x));
  return '<div class="shelf-detail"><button class="outline" data-page="bookshelf">← ' + E(T("返回书架", "Back to Bookshelf")) + '</button>' +
    '<div class="shelf-detail-head">' + cover(b, "book") + '<div><div class="eyebrow">BOOKSHELF · ' + E(b.id) + '</div>' +
    '<h1>' + E(bt(b)) + '</h1>' + (b.title_original && bt(b) !== b.title_original ? '<p class="small">' + E(b.title_original) + '</p>' : '') +
    '<div class="meta"><span class="badge">' + E(b.acquisition_status_zh || T("书目信息", "Bibliography")) + '</span>' +
    (LAB.book_cat[b.shelf_category] ? '<span>' + E(L(LAB.book_cat[b.shelf_category])) + '</span>' : '') + '</div></div></div>' +
    '<section class="shelf-section"><h3>' + E(T("内容简介", "Description")) + '</h3><p>' + E(bd(b) || T("暂无经核实的简介。", "No verified description yet.")) + '</p></section>' +
    '<section class="shelf-section"><h3>' + E(T("出版信息", "Publication details")) + '</h3><dl class="shelf-dl">' +
    dl(T("作者", "Author"), b.author) + dl(T("出版年份", "Year"), b.year) + dl(T("出版社", "Publisher"), b.publisher) +
    dl(T("ISBN / 编号", "ISBN / identifier"), b.identifier) + dl(T("页数", "Pages"), b.pages) + dl(T("国家 / 地区", "Country"), b.country) +
    '</dl>' + (b.permission_basis ? '<p class="small">' + E(b.permission_basis) + '</p>' : '') + '</section>' +
    '<section class="shelf-section"><h3>' + E(T("合法阅读入口", "Lawful reading entrances")) + '</h3><div class="detail-links">' +
    (links.join("") || '<p class="small">' + E(T("暂无合法在线全文；仅提供书目与馆藏来源。", "No lawful full text online; bibliographic source only.")) + '</p>') + '</div></section>' +
    (musicIds.length || arts.length || ext.length ?
      '<section class="shelf-section"><h3>' + E(T("关联音乐与文章", "Related music & articles")) + '</h3><div class="detail-links">' +
      musicIds.map(audioBtn).join("") + arts.map(audioBtn).join("") +
      ext.map(o => '<a target="_blank" rel="noopener noreferrer" href="' + E(o.source_url) + '">' + E(o.title) + ' · ' + E(o.label) + ' ↗</a>').join("") +
      '</div></section>' : '') +
    matrixBlock([bt(b), b.title_original, b.author, bd(b)].join(" ")) +
    audioGuideBlock(b) + '</div>';
};
window.shelfAlbumPage = function (id) {
  const a = (SH().albums || []).find(x => x.id === id);
  if (!a) return '<div class="emptybox">' + E(T("未找到该唱片", "Album not found")) + '</div>';
  const links = [];
  if (uOK(a.listen_url)) links.push('<a class="action" target="_blank" rel="noopener noreferrer" href="' + E(a.listen_url) + '">' + E(T("合法收听入口", "Lawful listening entrance")) + ' ↗</a>');
  if (uOK(a.source_url) && a.source_url !== a.listen_url) links.push('<a class="outline" target="_blank" rel="noopener noreferrer" href="' + E(a.source_url) + '">' + E(T("官方 / 档案来源", "Official / archive source")) + ' ↗</a>');
  const arts = a.related_article_ids || [];
  const musicIds = (a.linked_recording_ids || []).filter(x => get(x));
  return '<div class="shelf-detail"><button class="outline" data-page="recordshelf">← ' + E(T("返回唱片架", "Back to Record Shelf")) + '</button>' +
    '<div class="shelf-detail-head">' + cover(a, "album") + '<div><div class="eyebrow">RECORD SHELF · ' + E(a.id) + '</div>' +
    '<h1>' + E(at(a)) + '</h1>' + (a.title_original && at(a) !== a.title_original ? '<p class="small">' + E(a.title_original) + '</p>' : '') +
    '<div class="meta">' + (LAB.album_cat[a.recording_context_class] ? '<span class="badge">' + E(L(LAB.album_cat[a.recording_context_class])) + '</span>' : '') +
    (a.track_count ? '<span>' + E(a.track_count) + ' ' + E(T("首曲目", "tracks")) + '</span>' : '') + '</div></div></div>' +
    '<section class="shelf-section"><h3>' + E(T("历史背景", "Historical background")) + '</h3><p>' + E(ad(a) || T("暂无经核实的背景说明。", "No verified background note yet.")) + '</p></section>' +
    '<section class="shelf-section"><h3>' + E(T("发行信息", "Release details")) + '</h3><dl class="shelf-dl">' +
    dl(T("演唱者 / 团体", "Artist"), a.artist) + dl(T("发行日期", "Release date"), a.release_date || a.year) +
    dl(T("录制时间", "Recording date"), a.recording_date) + dl(T("唱片公司", "Label"), a.label) +
    dl(T("目录编号", "Catalog number"), a.catalog_number) + dl(T("国家 / 地区", "Country"), a.country) +
    dl(T("录制监狱", "Prison"), a.prison) + dl(T("所属项目", "Project"), a.project) + '</dl>' +
    ((a.editions || []).length ? '<div class="shelf-chips">' + a.editions.map(e => '<span class="shelf-edition">' +
      E([e.format, e.year, e.label, e.catalog_number].filter(Boolean).join(" · ")) + '</span>').join("") + '</div>' : '') + '</section>' +
    ((a.tracks || []).length ? '<section class="shelf-section"><h3>' + E(T("已有曲目", "Tracklist")) + '</h3><div class="tracklist">' +
      a.tracks.map((t, i) => '<div class="track-row"><span class="small">' + (i + 1) + '.</span><strong>' +
        E(t.title_zh && lang === "zh" ? t.title_zh : (t.title_en || t.title_original || "")) + '</strong>' +
        '<span class="small">' + E([t.artist, t.duration].filter(Boolean).join(" · ")) + '</span></div>').join("") + '</div></section>' : '') +
    '<section class="shelf-section"><h3>' + E(T("合法收听入口", "Lawful listening entrances")) + '</h3><div class="detail-links">' +
    (links.join("") || '<p class="small">' + E(T("暂无已核验的合法收听入口。", "No verified lawful listening entrance yet.")) + '</p>') + '</div></section>' +
    (musicIds.length || arts.length ?
      '<section class="shelf-section"><h3>' + E(T("关联音乐与文章", "Related music & articles")) + '</h3><div class="detail-links">' +
      musicIds.map(audioBtn).join("") + arts.map(audioBtn).join("") + '</div></section>' : '') +
    matrixBlock([at(a), a.title_original, a.artist, a.project, a.prison, ad(a)].join(" ")) +
    audioGuideBlock(a) + '</div>';
};
window.shelfMatrixFooter = function () {
  return '<div class="matrix-strip"><span>' + E(T("狱望矩阵", "YUWANG MATRIX")) + '</span>' +
    '<a href="https://prison-art.cn/" target="_blank" rel="noopener noreferrer">狱望 Prison Art ↗</a>' +
    '<a href="https://map.prison-art.cn/" target="_blank" rel="noopener noreferrer">玩转监狱 ↗</a>' +
    '<a href="https://hear.prison-art.cn/" target="_blank" rel="noopener noreferrer">听见监狱 ↗</a></div>';
};
window.shelfInitHandlers = function () {
  document.addEventListener("click", e => {
    const nav = e.target.closest("[data-shelf-nav]");
    if (nav) { e.preventDefault(); go(nav.dataset.shelfNav); return; }
    const sBtn = e.target.closest("[data-shelf-search]");
    if (sBtn) {
      const inp = document.getElementById("shelf-search");
      if (inp) { state[sBtn.dataset.shelfSearch].q = inp.value; render(); }
      return;
    }
    const reset = e.target.closest("[data-shelf-reset]");
    if (reset) { const k = reset.dataset.shelfReset; state[k] = { q: "", cat: "all", status: "all" }; render(); return; }
    const cat = e.target.closest("[data-shelf-cat]");
    if (cat) { state[cat.dataset.shelfValue].cat = cat.dataset.shelfCat; render(); return; }
    const st = e.target.closest("[data-shelf-status]");
    if (st) { state.book.status = st.dataset.shelfStatus; render(); return; }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.id === "shelf-search") {
      const kind = document.getElementById("shelf-do-search")?.dataset.shelfSearch;
      if (kind) { state[kind].q = e.target.value; render(); }
    }
  });
};
})();
