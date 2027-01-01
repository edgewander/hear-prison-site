/* Bookshelf & Record Shelf — real edition covers, vintage typographic fallback, bilingual discovery.
   Covers are displayed only with a verified edition, source and copyright basis; no AI-generated covers. */
(() => {
const SH = () => window.SHELF_DATA || { books: [], albums: [], relations: [], matrix: [], audit: {} };
const state = {
  book: { q: "", cat: "all", status: "all", sort: "editorial" },
  album: { q: "", cat: "all", sort: "editorial" },
};
// Curatorial grouping: explicit curated fields first, deterministic fallback for future additions.
const CUR = () => SH().curation || { book_groups: [], album_groups: [] };
const groupList = kind => (kind === "book" ? CUR().book_groups : CUR().album_groups) || [];
const groupLabel = (key, kind) => {
  const g = (groupList(kind) || []).find(x => x.key === key);
  return g ? [g.zh, g.en] : [key, key];
};
const inferGroup = (r, kind) => {
  const txt = [r.title_original, r.title_en, r.title_zh, r.author, r.artist, r.project, r.background_zh, r.background_en, r.country].join(" ").toLowerCase();
  if (kind === "book") {
    if (/古拉格|гулаг|苏联|俄罗斯|俄国|西伯利亚|каторг|soviet|russia/.test(txt)) return "ussr_russia";
    if (/集中营|大屠杀|kz|konzentrationslager|holocaust|camp|sachsenhausen/.test(txt)) return "nazi_holocaust";
    if (/美国|美国监狱|united states|u\.s\.|angola|folsom/.test(txt)) return "united_states";
    if (/英国|爱尔兰|british|ireland|irish/.test(txt)) return "britain_ireland";
    if (/法国|france|franç|french/.test(txt)) return "france";
    if (/比较|comparative|全球|global/.test(txt)) return "global_comparative";
    return "other_regions";
  }
  if (/说唱|嘻哈|rap|hip.?hop/.test(txt)) return "rap_hiphop";
  if (/finding rhythms|inmate sessions|cell\(r\)|collectif fleury|prison music education|监狱音乐教育|囚犯原创/.test(txt)) return "prison_projects";
  if (/blues|布鲁斯|灵魂乐|soul/.test(txt)) return "blues_soul";
  if (/johnny cash|乡村音乐|country music/.test(txt)) return "country";
  if (/work ?song|劳动号子|field recording|历史录音|lomax|parchman farm/.test(txt)) return "worksongs_history";
  if (/spiritual|gospel|灵歌|宗教|worship/.test(txt)) return "spirituals_gospel";
  if (/classic|古典|choir|合唱|art music/.test(txt)) return "classical_art";
  if (/rock|摇滚|pop|流行/.test(txt)) return "rock_pop";
  if (/马拉维|malawi|zomba|世界音乐|world music|african/.test(txt)) return "world_music";
  if (/民谣|folk|ballad|歌谣|囚歌/.test(txt)) return "folk_prison";
  return "other";
};
const groupOf = (r, kind) => r.curatorial_group || inferGroup(r, kind);
const orderOf = (r, kind) => Number(r.curatorial_order) || (kind === "book" ? (r.editorial_rank || 999) : (r.editorial_rank || 999));
const LAB = {
  book_cat: { core: ["核心书目", "Core"], historical_song_collection: ["历史歌集", "Historical song collections"], related: ["延伸阅读", "Related reading"] },
  album_cat: { in_prison_or_field_recording: ["狱内 / 田野录制", "In-prison & field"], in_prison_live_recording: ["狱内现场演出", "In-prison live"], prison_music_education: ["监狱音乐教育", "Prison music education"], prison_theme_or_unverified: ["监狱主题 / 待核", "Prison theme / unverified"] },
  acq: { complete_original: ["完整原著", "Complete original"], toc_and_preface: ["目录与序言", "TOC & preface"], professional_review: ["专业书评", "Professional review"], bibliographic_only: ["仅有书目信息", "Bibliographic only"] },
  sort: { editorial: ["编辑精选", "Editor's picks"], name: ["按名称", "By title"], year_desc: ["年代：新→旧", "Year: newest"], year_asc: ["年代：旧→新", "Year: oldest"] },
};
const L = (pair) => lang === "zh" ? pair[0] : pair[1];
const bt = b => (lang === "zh" ? (b.title_zh || b.title_original || b.title_en) : (b.title_en || b.title_original || b.title_zh)) || b.id;
const at = a => (lang === "zh" ? (a.title_zh || a.title_original || a.title_en) : (a.title_en || a.title_original || a.title_zh)) || a.id;
const bd = b => (lang === "zh" ? (b.background_zh || b.background_en) : (b.background_en || b.background_zh)) || "";
const ad = a => (lang === "zh" ? (a.background_zh || a.background_en) : (a.background_en || a.background_zh)) || "";
const uOK = u => { try { return new URL(u).protocol === "https:"; } catch { return false; } };
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const T = (a, b) => lang === "zh" ? a : b;
const titleOf = (r, kind) => kind === "book" ? bt(r) : at(r);
const subOf = (r, kind) => (kind === "book" ? [r.author, r.year] : [r.artist, r.year || r.release_date]).filter(Boolean).join(" · ");

// Deterministic vintage palette + layout for records without an authorised cover.
const toneOf = r => {
  let h = 0;
  for (let i = 0; i < r.id.length; i++) h = (h * 31 + r.id.charCodeAt(i)) >>> 0;
  return h % 10;
};
// Only records with an actual produced audio guide / podcast get the headphone mark.
const hasPodcast = r => Boolean(r.audio_guide_audio_zh || r.audio_guide_audio_en || r.podcast_url || r.audio_guide_status === "produced");
const HEADPHONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M21 14h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2z"/></svg>';
const badgePodcast = r => hasPodcast(r)
  ? '<span class="shelf-headphone" title="' + E(T("已有音频导读 / 播客", "Audio guide / podcast available")) + '" aria-label="' + E(T("已有音频导读 / 播客", "Audio guide / podcast available")) + '">' + HEADPHONE + '</span>'
  : '';

const cover = (r, kind, large) => {
  const c = r.cover || {};
  const label = titleOf(r, kind);
  const sub = subOf(r, kind);
  if (c.status === "real" && c.small && c.large) {
    const src = large ? c.large : c.small;
    const srcset = E(c.small) + " " + (c.small_w || 240) + "w, " + E(c.large) + " " + (c.large_w || 480) + "w";
    const sizes = large ? "(max-width:600px) 220px, 260px" : "(max-width:600px) 46vw, (max-width:900px) 30vw, 220px";
    return '<div class="shelf-cover-frame ' + kind + '"><picture><source type="image/webp" srcset="' + srcset + '" sizes="' + sizes + '">' +
      '<img class="shelf-cover-img" src="' + E(src) + '" srcset="' + srcset + '" sizes="' + sizes + '" ' +
      'width="' + (large ? (c.large_w || 480) : (c.small_w || 240)) + '" height="' + (large ? (c.large_h || 480) : (c.small_h || 240)) + '" ' +
      'loading="' + (large ? "eager" : "lazy") + '" decoding="async" alt="' + E(label) + ' · ' + E(T("封面", "cover")) + '"></picture>' + badgePodcast(r) + '</div>';
  }
  const mark = kind === "book" ? "▤" : "◎";
  return '<div class="shelf-cover ' + kind + ' tone-' + toneOf(r) + '"><span class="shelf-cover-mark">' + mark + '</span>' +
    '<b>' + E(label.length > 56 ? label.slice(0, 56) + "…" : label) + '</b>' +
    '<small>' + E(sub.length > 46 ? sub.slice(0, 46) + "…" : sub) + '</small>' +
    badgePodcast(r) + '</div>';
};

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
const coverRightsBlock = r => {
  const c = r.cover || {};
  if (c.status !== "real") return '<section class="shelf-section"><h3>' + E(T("封面说明", "Cover note")) + '</h3>' +
    '<p class="small">' + E(T("暂未取得可核验的封面展示依据，使用复古文字封面；不使用 AI 虚构封面。", "No verifiable cover display basis was found; a vintage typographic cover is used instead. No AI-generated covers.")) + '</p></section>';
  return '<section class="shelf-section"><h3>' + E(T("封面版本与版权依据", "Cover edition & rights basis")) + '</h3><dl class="shelf-dl">' +
    dl(T("对应版本", "Edition"), c.edition) +
    dl(T("版权归属", "Rights holder"), c.rights_holder) +
    dl(T("展示依据", "Display basis"), c.basis_label) +
    '</dl>' +
    (c.basis_note ? '<p class="small">' + E(c.basis_note) + '</p>' : '') +
    (uOK(c.source_url) ? '<div class="detail-links"><a class="outline" target="_blank" rel="noopener noreferrer" href="' + E(c.source_url) + '">' + E(T("封面来源页", "Cover source page")) + ' ↗</a></div>' : '') +
    '</section>';
};
const dl = (label, value) => value ? '<dt>' + E(label) + '</dt><dd>' + E(value) + '</dd>' : '';

// Compact list cards: cover, title, creator, year only. Full details live on the detail page.
const shelfCard = (r, kind) => {
  const href = "#" + (kind === "book" ? "bookshelf" : "recordshelf") + "/" + encodeURIComponent(r.id);
  const yr = r.year || r.release_date || "";
  const meta = [kind === "book" ? r.author : r.artist, yr].filter(Boolean).join(" · ");
  return '<article class="shelf-card"><a class="shelf-card-link" href="' + href + '" data-shelf-nav="' + E(href) + '">' +
    cover(r, kind, false) + '<div class="shelf-card-body"><h3>' + E(titleOf(r, kind)) + '</h3>' +
    (meta ? '<p class="small">' + E(meta) + '</p>' : '') + '</div></a></article>';
};
const featured = (kind) => {
  const all = (kind === "book" ? SH().books : SH().albums).slice()
    .sort((a, b) => orderOf(a, kind) - orderOf(b, kind));
  const out = [], used = new Set();
  // One representative per curated group in curatorial order, then fill if needed.
  for (const g of groupList(kind)) {
    if (out.length >= 5) break;
    const hit = all.find(r => groupOf(r, kind) === g.key);
    if (hit) { out.push(hit); used.add(hit.id); }
  }
  for (const r of all) {
    if (out.length >= 5) break;
    if (!used.has(r.id)) { out.push(r); used.add(r.id); }
  }
  return out;
};
window.shelfHomeBlocks = function () {
  const bk = featured("book"), al = featured("album");
  const block = (kind, title, items, more) =>
    '<section class="section side-block shelf-preview"><div class="heading"><h2>' + E(title) + '</h2>' +
    '<button class="plain" data-page="' + more + '">' + E(T("更多", "More")) + ' →</button></div>' +
    '<div class="shelf-preview-list">' + items.map(r => {
      const href = "#" + (kind === "book" ? "bookshelf" : "recordshelf") + "/" + encodeURIComponent(r.id);
      const c = r.cover || {};
      const thumb = c.status === "real"
        ? '<span class="side-thumb"><img src="' + E(c.small) + '" width="' + (c.small_w || 240) + '" height="' + (c.small_h || 240) + '" loading="lazy" decoding="async" alt=""></span>'
        : '<span class="side-icon">' + (kind === "book" ? "▤" : "◎") + '</span>';
      return '<div class="side-item">' + thumb +
        '<div><strong><a href="' + href + '" data-shelf-nav="' + E(href) + '">' + E(titleOf(r, kind)) + '</a></strong>' +
        '<p class="small">' + E(subOf(r, kind)) + '</p></div>' +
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
const sortChips = (kind, active) =>
  '<div class="filterrow"><span class="filterlabel">' + E(T("排序", "Sort")) + '</span><div class="chips">' +
  Object.entries(LAB.sort).map(([v, t]) => '<button class="pill ' + (active === v ? "active" : "") + '" aria-pressed="' + (active === v) + '" data-shelf-sort="' + E(v) + '" data-shelf-value="' + E(kind) + '">' + E(L(t)) + '</button>').join("") + '</div></div>';
const sortRows = (rows, kind, sort) => {
  const out = rows.slice();
  if (sort === "name") return out.sort((a, b) => titleOf(a, kind).localeCompare(titleOf(b, kind), lang === "zh" ? "zh-Hans-CN" : "en"));
  if (sort === "year_desc" || sort === "year_asc") {
    const yr = r => { const v = parseInt(String(r.year || r.release_date || "").slice(0, 4), 10); return Number.isFinite(v) ? v : null; };
    return out.sort((a, b) => {
      const x = yr(a), y = yr(b);
      if (x === null && y === null) return (a.editorial_rank || 0) - (b.editorial_rank || 0);
      if (x === null) return 1;
      if (y === null) return -1;
      return sort === "year_desc" ? y - x : x - y;
    });
  }
  return out.sort((a, b) => orderOf(a, kind) - orderOf(b, kind));
};
const groupSections = (rows, kind, sort) => {
  const groups = groupList(kind).filter(g => rows.some(r => groupOf(r, kind) === g.key));
  const extras = [...new Set(rows.map(r => groupOf(r, kind)).filter(k => !groups.some(g => g.key === k)))];
  const ordered = [...groups, ...extras.map(k => ({ key: k, zh: groupLabel(k, kind)[0], en: groupLabel(k, kind)[1] }))];
  return ordered.map(g => {
    const items = sortRows(rows.filter(r => groupOf(r, kind) === g.key), kind, sort);
    const label = E(L(groupLabel(g.key, kind)));
    return '<section class="shelf-group" data-curation-group="' + E(g.key) + '">' +
      '<div class="shelf-group-head"><h2>' + label + '</h2><span class="shelf-group-rule" aria-hidden="true"></span></div>' +
      '<div class="shelf-grid">' + items.map(r => shelfCard(r, kind)).join("") + '</div></section>';
  }).join("");
};
window.shelfListPage = function (kind) {
  const sh = SH(), isBook = kind === "book", s = state[kind];
  const all = isBook ? sh.books : sh.albums;
  const present = new Set(all.map(r => groupOf(r, kind)));
  const cats = [["all", T("全部", "All")], ...groupList(kind)
    .filter(g => present.has(g.key))
    .map(g => [g.key, L([g.zh, g.en])])];
  const q = (s.q || "").trim().toLowerCase();
  const rows = all.filter(r => {
    if (s.cat !== "all" && groupOf(r, kind) !== s.cat) return false;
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
      ? T("按真实出版版本展示封面与书目信息；无法取得合法展示依据者采用复古文字封面。", "Covers shown for verified editions; records without a display basis use vintage typographic covers.")
      : T("按真实发行版本展示 1:1 唱片封面与发行信息；无法取得合法展示依据者采用复古文字封面。", "1:1 covers shown for verified releases; records without a display basis use vintage typographic covers.")) + '</p>' +
    searchBar(kind, s.q) +
    '<div class="filterbox">' + chips(cats, s.cat, "data-shelf-cat", kind) + statusRow + sortChips(kind, s.sort) +
    '<button class="reset" data-shelf-reset="' + kind + '">' + E(T("清除全部筛选", "Reset filters")) + '</button></div>' +
    (rows.length ? groupSections(rows, kind, s.sort) : '<div class="emptybox">' + E(T("没有匹配项", "No results")) + '</div>') +
    '<p class="small section">' + E(T("封面仅用于对应版本的识别、介绍与评论；具体版本与权利依据见详情页。", "Covers identify, introduce and review specific editions; edition and rights basis appear on each detail page.")) + '</p>';
};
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
    '<div class="shelf-detail-head">' + cover(b, "book", true) + '<div><div class="eyebrow">BOOKSHELF · ' + E(b.id) + '</div>' +
    '<h1>' + E(bt(b)) + '</h1>' + (b.title_original && bt(b) !== b.title_original ? '<p class="small">' + E(b.title_original) + '</p>' : '') +
    '<div class="meta"><span class="badge">' + E(b.acquisition_status_zh || T("书目信息", "Bibliography")) + '</span>' +
    '<span>' + E(L(groupLabel(groupOf(b, "book"), "book"))) + '</span>' + '</div></div></div>' +
    coverRightsBlock(b) +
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
  const relMusic = (SH().relations || []).filter(r => r.from === "album" && r.from_id === id && r.to === "music").map(r => r.to_id);
  const musicIds = [...new Set([...(a.linked_recording_ids || []), ...relMusic])].filter(x => get(x));
  return '<div class="shelf-detail"><button class="outline" data-page="recordshelf">← ' + E(T("返回唱片架", "Back to Record Shelf")) + '</button>' +
    '<div class="shelf-detail-head">' + cover(a, "album", true) + '<div><div class="eyebrow">RECORD SHELF · ' + E(a.id) + '</div>' +
    '<h1>' + E(at(a)) + '</h1>' + (a.title_original && at(a) !== a.title_original ? '<p class="small">' + E(a.title_original) + '</p>' : '') +
    '<div class="meta">' + '<span class="badge">' + E(L(groupLabel(groupOf(a, "album"), "album"))) + '</span>' +
    (a.track_count ? '<span>' + E(a.track_count) + ' ' + E(T("首曲目", "tracks")) + '</span>' : '') + '</div></div></div>' +
    coverRightsBlock(a) +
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
    if (reset) { const k = reset.dataset.shelfReset; state[k] = { q: "", cat: "all", status: "all", sort: "editorial" }; render(); return; }
    const cat = e.target.closest("[data-shelf-cat]");
    if (cat) { state[cat.dataset.shelfValue].cat = cat.dataset.shelfCat; render(); return; }
    const st = e.target.closest("[data-shelf-status]");
    if (st) { state.book.status = st.dataset.shelfStatus; render(); return; }
    const so = e.target.closest("[data-shelf-sort]");
    if (so) { state[so.dataset.shelfValue].sort = so.dataset.shelfSort; render(); return; }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.id === "shelf-search") {
      const kind = document.getElementById("shelf-do-search")?.dataset.shelfSearch;
      if (kind) { state[kind].q = e.target.value; render(); }
    }
  });
};
})();
