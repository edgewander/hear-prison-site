"use strict";
const $=s=>document.querySelector(s), seed=window.SEED, read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let db=structuredClone(seed), v08=window.V08_EMBEDS||{entries:[],platformLevel:{},libraries:[]}, lang=read("hp-language","zh"), favorites=new Set(read("hp-favs",[])), imported=read("hp-import",[]), region=read("hp-region","global"), page="listen", shelfDetailId="", selected={country:new Set(),decade:new Set(),category:new Set(),theme:new Set(),kind:new Set()}, archiveType="all", articleKind="story", articleTheme="all", libraryFocus=null, query="", renderCap=20, current=null, discoveryCurrent=null, playback=null;
const v08ByIframe=Object.fromEntries((v08.entries||[]).map(e=>[e.iframe_url,e]));
// V0.10 source-level gate: reject only the audited official outchain embeds, not the recordings or other providers.
const v10Blocked=window.V10_BLOCKED_EMBEDS||{entries:[]};
const blockedByIframe=Object.fromEntries((v10Blocked.entries||[]).map(e=>[e.iframe_url,e]));
const blockedByTrack=new Set((v10Blocked.entries||[]).map(e=>String(e.track_id)));
const embedBlockReason=(e,r)=>{if(!e)return null;let b=blockedByIframe[e.iframe_url];if(b)return b.reason;
 if(String(e.provider||"").toLowerCase()==="netease"&&r&&blockedByTrack.has(String(r.netease_track_id||""))&&String(e.iframe_url||"").includes("music.163.com/outchain/player"))return "outchain_player_rejects_vip_or_unavailable_track";
 return null};
// V0.10 album -> independent track-level resources from the existing official collection index.
let albumIdx=window.V10_ALBUM_TRACKS||{albums:[],catalog:[],by_recording:{}};
function ensureAlbumTracks(cb){if(window.V10_ALBUM_TRACKS){cb();return}let sc=document.createElement("script");sc.src="data/v10-album-tracks.js";sc.onload=()=>{albumIdx=window.V10_ALBUM_TRACKS||albumIdx;cb()};sc.onerror=cb;document.head.appendChild(sc)}
const trackStateLabel=t=>{let e=embedSources(t)[0];if(playableSources(t).length)return tr("自主完整播放已验证","Native full playback verified");
 if(e?.verification?.full_playback_verified)return tr("官方嵌入完整播放已验证","Official full playback verified");
 if(e?.verification?.single_track_playback_verified)return tr("启动播放已验证","Started playback verified");
 if(t.playback_classification==="external_link_only")return tr("仅外链（不可站内播放）","External link only (not playable on-site)");
 return tr("待验证","Pending verification")};
const albumContextOf=r=>{if(!r)return {entries:[],ids:[],status:"awaiting_official_track_metadata",reason:null};
 let keys=albumIdx.by_recording?.[r.id]||[],entries=[],seen=new Set();
 for(const k of keys){let a=(albumIdx.albums||[]).find(x=>x.album_key===k),c=(albumIdx.catalog||[]).find(x=>x.catalog_key===k);
  for(const x of [a,c])if(x&&!seen.has(x)){seen.add(x);entries.push(x)}}
 let embeds=embedSources(r),sourceUrls=[r.source_url,...embeds.map(e=>e.source_url),...embeds.map(e=>e.iframe_url)].filter(Boolean);
 for(const c of (albumIdx.catalog||[])){if(seen.has(c))continue;
  if((c.source_url&&sourceUrls.includes(c.source_url))||(c.iframe_url&&sourceUrls.includes(c.iframe_url))){seen.add(c);entries.push(c)}}
 let ids=[],s=new Set([r.id]);for(const x of entries)for(const id of (x.recording_ids||x.linked_recording_ids||[]))if(!s.has(id)&&get(id)){s.add(id);ids.push(id)}
 let status=ids.length?"linked_track_level_resources":"awaiting_official_track_metadata";
 let reason=entries.find(x=>x.reason)?.reason||(ids.length?null:tr("官方曲目级参数尚未取得；不猜测曲目 ID、不下载受保护音源。","Official track-level parameters not yet available; no guessed IDs, no protected audio download."));
 return {entries,ids,status,reason}};
function albumTrackDialog(id){let r=get(id);if(!r)return;if(!window.V10_ALBUM_TRACKS){ensureAlbumTracks(()=>albumTrackDialog(id));return}let old=$("#album-track-dialog");if(old)old.remove();
 let ctx=albumContextOf(r),d=document.createElement("dialog");d.id="album-track-dialog";
 let items=ctx.ids.map(get).filter(Boolean);
 let head='<button class="close" aria-label="Close">×</button><div class="meta">'+esc(tr("专辑 → 独立曲目级资源","Album → independent track-level resources"))+'</div><h2>'+esc(title(r))+'</h2><p class="small">'+esc(items.length?tr("已转化 "+items.length+" 首独立曲目级资源；播放状态逐首区分，不重复计数。","Converted "+items.length+" independent track-level resources; playback status is per-track and non-overlapping."):tr("官方曲目参数待补，不猜测曲目 ID","Official track-level parameters pending; no guessed track IDs"))+'</p>';
 let list=items.length?'<div class="tracklist">'+items.map(t=>{let ok=inSitePlayable(t),ref=preferredListen(t)||embedSources(t)[0]?.source_url;
  return '<div class="track-row"><button class="outline row-play" data-album-play="'+esc(t.id)+'" aria-label="'+tr("播放","Play")+'" '+(ok?'':'disabled')+'>▶</button><button class="track-title" data-detail="'+esc(t.id)+'"><strong>'+esc(title(t))+'</strong><span><span class="verify-badge">'+esc(trackStateLabel(t))+'</span> · '+esc((t.performers||[]).join(" · "))+'</span></button>'+(ref?'<a class="outline" target="_blank" rel="noopener noreferrer" href="'+esc(ref)+'">'+tr("原平台","Source")+'</a>':'')+'</div>'}).join('')+'</div>':'<p class="small">'+esc(ctx.reason||"")+'</p>';
 d.innerHTML=head+list+'<div class="detail-links"><button class="plain" data-album-details="'+esc(r.id)+'">'+tr("查看专辑资料","Album details")+'</button></div>';
 document.body.append(d);d.showModal();d.querySelector(".close").onclick=()=>d.close();d.addEventListener("click",e=>{if(e.target===d)d.close()});d.addEventListener("click",e=>{let p=e.target.closest("[data-album-play]"),q=e.target.closest("[data-album-details]");if(p){d.remove();startPlayback(p.dataset.albumPlay)}if(q){d.remove();detail(q.dataset.albumDetails)}})}
const v08Virtual=(v08.entries||[]).filter(e=>!db.recordings.some(r=>r.id===e.record_id)&&!db.entities.some(r=>r.id===e.record_id)).map(e=>({id:e.record_id,type:"official_embed",title_zh:e.title_zh,title_en:e.title_en,performers:e.artist?[e.artist]:[],country_ids:e.country_ids,decade:e.decade,category_ids:e.category_ids,rights_status:"external",source_url:e.source_url,official_embeds:[e],description_zh:"",description_en:""}));
// V0.8 UI: six primary content classes with fixed icons and distinct action entries.
const KINDS=[
 {key:"single",zh:"音乐单曲",en:"Music tracks",shortZh:"单曲",shortEn:"Track",icon:"note",actZh:"播放音乐",actEn:"Play music"},
 {key:"album",zh:"音乐专辑",en:"Albums",shortZh:"专辑",shortEn:"Album",icon:"disc",actZh:"查看曲目",actEn:"View tracks"},
 {key:"article",zh:"文章与故事",en:"Articles & stories",shortZh:"文章",shortEn:"Story",icon:"book",actZh:"阅读文章",actEn:"Read article"},
 {key:"sound",zh:"声音档案",en:"Sound archives",shortZh:"声音",shortEn:"Sound",icon:"wave",actZh:"收听档案",actEn:"Listen archive"},
 {key:"people",zh:"人物与乐队",en:"People & bands",shortZh:"人物",shortEn:"Person",icon:"person",actZh:"了解人物",actEn:"About person"},
 {key:"project",zh:"音乐项目",en:"Music projects",shortZh:"项目",shortEn:"Project",icon:"mic",actZh:"了解项目",actEn:"About project"}
];
const KIND_BY=Object.fromEntries(KINDS.map(k=>[k.key,k]));
const ICON_PATHS={
 note:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
 disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.6"/><path d="M12 3a9 9 0 0 1 9 9"/>',
 book:'<path d="M2 5h6a4 4 0 0 1 4 4v10a3 3 0 0 0-3-3H2z"/><path d="M22 5h-6a4 4 0 0 0-4 4v10a3 3 0 0 1 3-3h7z"/>',
 wave:'<path d="M2 12h2M6 8v8M10 4v16M14 7v10M18 9v6M22 12h-2"/>',
 person:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>'
};
const iconSvg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICON_PATHS[k]||ICON_PATHS.mic)+'</svg>';
// Only formally published bilingual stories belong to the article class; unfinished research archives stay in sound archives.
const publishedArticle=r=>(r.body_zh||[]).length>0&&(r.body_en||[]).length>0;
const kindOf=r=>!r?"project":publishedArticle(r)?"article":r.subtype==="sound_archive"?"sound":r.type==="recording"?"single":(r.type==="release"||(r.official_embeds||[]).some(e=>e.kind==="album"))?"album":r.type==="person"?"people":r.type==="article"?"sound":"project";
const kindLabel=k=>{let x=KIND_BY[k]||KIND_BY.project;return lang==="zh"?x.zh:x.en};
const kindShort=k=>{let x=KIND_BY[k]||KIND_BY.project;return lang==="zh"?x.shortZh:x.shortEn};
const kindAct=k=>{let x=KIND_BY[k]||KIND_BY.project;return lang==="zh"?x.actZh:x.actEn};
const THEMES=[
 {key:"labor",zh:"劳动与号子",en:"Labor & work songs",test:r=>(r.category_ids||[]).includes("work")},
 {key:"tradition",zh:"传统与民谣",en:"Tradition & folk",test:r=>(r.category_ids||[]).includes("folk")},
 {key:"memory",zh:"政治与历史记忆",en:"Politics & memory",test:r=>(r.category_ids||[]).includes("political")},
 {key:"soundscape",zh:"声音与档案",en:"Sound & archive",test:r=>r.subtype==="sound_archive"||(r.category_ids||[]).includes("sound")},
 {key:"creation",zh:"创作与舞台",en:"Creation & performance",test:r=>["blues","rock","rap"].some(c=>(r.category_ids||[]).includes(c))},
 {key:"community",zh:"社群与教育",en:"Community & education",test:r=>r.subtype==="education"||(r.category_ids||[]).includes("project")}
];
const themesOf=r=>THEMES.filter(t=>t.test(r)).map(t=>t.key);
const themeName=k=>{let t=THEMES.find(x=>x.key===k);return t?(lang==="zh"?t.zh:t.en):k};
const ARTICLE_KINDS=[
 {key:"all",zh:"全部文章",en:"All articles"},
 {key:"story",zh:"深度故事",en:"Long-form stories",test:r=>!!(r.body_zh||r.body_en)},
 {key:"history",zh:"人物与历史",en:"People & history",test:r=>(r.category_ids||[]).some(c=>["political","work"].includes(c))},
 {key:"music",zh:"音乐与场所",en:"Music & places",test:r=>(r.category_ids||[]).some(c=>["blues","rock","rap","folk"].includes(c))},
 {key:"feature",zh:"档案专题",en:"Archive features",test:r=>true}
];
const tr=(a,b)=>lang==="zh"?a:b, esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])), title=r=>r["title_"+lang]||r.title_original||r.id, desc=r=>r["description_"+lang]||"", records=()=>[...db.recordings,...db.entities,...v08Virtual,...imported], get=id=>records().find(r=>r.id===id), country=id=>db.countries.find(c=>c[0]===id), cat=id=>db.categories.find(c=>c[0]===id), cname=id=>country(id)?.[lang==="zh"?1:2]||id, catname=id=>cat(id)?.[lang==="zh"?1:2]||id;
const eligible=r=>playableSources(r).length>0; // single gate shared by pool and player
const externalEligible=r=>r.type==="recording"&&r.editorial_status!=="rejected"&&urlOK(preferredListen(r));
// V0.6 source region is chosen manually by the user, never inferred from language.
const CN_SOURCE_HOSTS=new Set(["music.163.com","y.qq.com"]);
const regionOf=u=>{try{return CN_SOURCE_HOSTS.has(new URL(u).hostname.replace(/^www\./,""))?"cn":"global"}catch{return "global"}};
const externalSources=r=>{let out=[],seen=new Set(),add=(u,role)=>{if(urlOK(u)&&!seen.has(u)){seen.add(u);out.push({url:u,role,region:regionOf(u)})}};
 if(!r)return out;if(r.listen_url)add(r.listen_url,r.source_role==="archive_only"?"archive_only":"external_listen");
 (r.source_ids||[]).forEach(id=>{let s=db.sources.find(x=>x.id===id);if(s&&(s.allowed_use||[]).includes("external_link"))add(s.url,"external_listen")});
 if(urlOK(r.source_url))add(r.source_url,"archive_only");
 return out.sort((a,b)=>Number(a.region!==region)-Number(b.region!==region));};
const preferredListen=r=>externalSources(r).find(s=>s.role==="external_listen")?.url||null;
// Unified source management: native_verified / official_embed_candidate / external_link / archive_only.
const embedSources=r=>{let out=[],seen=new Set();for(let e of (r?.official_embeds||[])){if(urlOK(e.iframe_url)&&!seen.has(e.iframe_url)&&!embedBlockReason(e,r)){seen.add(e.iframe_url);let meta=v08ByIframe[e.iframe_url]||{};out.push({...e,...meta,region:e.region||meta.region||"global"})}}return out.sort((a,b)=>Number(a.region!==region)-Number(b.region!==region))};
const sourceClasses=r=>{let ext=externalSources(r);return {native_verified:playableSources(r),official_embed_candidate:embedSources(r),external_link:ext.filter(s=>s.role==="external_listen"),archive_only:ext.filter(s=>s.role==="archive_only")}};
const clsOf=r=>{let s=sourceClasses(r);return s.native_verified.length?"native":s.official_embed_candidate.length?"official":s.external_link.length?"external":s.archive_only.length?"archive":"none"};
const clsLabel=k=>({native:tr("站内授权播放","On-site licensed"),official:tr("官方嵌入播放","Official embed"),external:tr("外链收听","External link"),archive:tr("仅档案","Archive only")}[k]||"");
const verifyBadge=e=>{let v=e?.verification||{};if(v.full_playback_verified)return tr("完整播放已验证","Full playback verified");if(v.single_track_playback_verified)return tr("单曲播放已验证","Single-track verified");if(v.platform_level_real_user_playback_verified)return tr("平台级播放已验证","Platform playback verified");return tr("完整播放未逐首核验","Full playback unverified")};
const discoverCandidates=list=>list.filter(r=>["native","official","external"].includes(clsOf(r))&&r.playback_classification!=="external_link_only").sort((a,b)=>{let o={native:0,official:1,external:2};return o[clsOf(a)]-o[clsOf(b)]||Number(!!embedSources(b)[0]?.verification?.platform_level_real_user_playback_verified)-Number(!!embedSources(a)[0]?.verification?.platform_level_real_user_playback_verified)});
const stageOf=r=>{let s=sourceClasses(r);return s.native_verified.length?{kind:"native",src:s.native_verified[0],cls:"native"}:s.official_embed_candidate.length?{kind:"official",embed:s.official_embed_candidate[0],cls:"official"}:{kind:"external",url:preferredListen(r),cls:"external"}};
// V0.9 playback interaction: one active source at a time, official embeds mounted only on demand.
const inSitePlayable=r=>["native","official"].includes(clsOf(r));
const playQueue=()=>{let p=records().filter(r=>inSitePlayable(r)&&match(r));return p.length?p.map(r=>r.id):records().filter(inSitePlayable).map(r=>r.id)};
function haltSources(){if(window.HPEngine)window.HPEngine.stop()}
function mountUnifiedEmbed(){if(window.HPEngine&&window.HPEngine.state.id)window.HPEngine.toggle()}
function startPlayback(id){return window.HPEngine?window.HPEngine.play(id,{queue:playQueue()}):false}
// V1.0 WP03: accent/punctuation-insensitive search across titles, people, aliases,
// albums, prisons, countries, regions, institutions and article/book titles.
const normText = s => String(s || "").toLowerCase()
  .replace(/ß/g, "ss").replace(/ø/g, "o").replace(/ł/g, "l").replace(/đ/g, "d")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9\u4e00-\u9fff\u0400-\u04ff]+/g, " ")
  .replace(/\s+/g, " ").trim();
const searchTokens = () => normText(query).split(" ").filter(Boolean);
const searchFields = r => {
  const out = [r.title_zh, r.title_en, r.title_original, r.description_zh, r.description_en,
    r.id, r.source_url, r.release_date, r.recording_date, r.identifier, r.isbn,
    r.catalog_number, r.publisher, r.label, r.project, r.prison, r.author, r.artist];
  for (const k of ["performers", "aliases", "aka", "alt_names", "creator", "composer", "keywords", "subjects"])
    if (Array.isArray(r[k])) out.push(...r[k]);
  for (const id of (r.country_ids || [])) { const c = country(id); if (c) out.push(c[1], c[2], c[0]); }
  for (const id of (r.category_ids || [])) { const c = cat(id); if (c) out.push(c[1], c[2], c[0]); }
  for (const id of (r.prison_ids || [])) { const e = db.entities.find(x => x.id === id); if (e) out.push(e.title_zh, e.title_en); }
  for (const id of (r.performer_ids || [])) { const e = db.entities.find(x => x.id === id); if (e) out.push(e.title_zh, e.title_en); }
  for (const id of (r.release_ids || [])) { const e = db.entities.find(x => x.id === id); if (e) out.push(e.title_zh, e.title_en); }
  for (const e of (r.official_embeds || [])) out.push(e.title_zh, e.title_en, e.artist, e.provider);
  for (const b of (r.body_zh || [])) out.push(b);
  for (const b of (r.body_en || [])) out.push(b);
  const sh = window.SHELF_DATA || {};
  for (const b of (sh.books || [])) if ((b.related_music_ids || []).includes(r.id)) out.push(b.title_zh, b.title_en, b.title_original, b.author);
  for (const a of (sh.albums || [])) if ((a.linked_recording_ids || []).includes(r.id)) out.push(a.title_zh, a.title_en, a.title_original, a.artist, a.prison, a.label);
  return normText(out.filter(Boolean).join(" "));
};
const searchMatch = r => {
  const toks = searchTokens();
  if (!toks.length) return true;
  const hay = searchFields(r);
  return toks.every(t => hay.includes(t));
};
const shelfSearchMatch = r => {
  const toks = searchTokens();
  if (!toks.length) return true;
  const hay = normText([r.title_zh, r.title_en, r.title_original, r.author, r.artist, r.publisher,
    r.label, r.prison, r.project, r.country, r.description_zh, r.description_en,
    r.background_zh, r.background_en, r.identifier, r.isbn, r.catalog_number].filter(Boolean).join(" "));
  return toks.every(t => hay.includes(t));
};
const match=r=>(!selected.country.size||(r.country_ids||[]).some(c=>selected.country.has(c)))&&(!selected.decade.size||selected.decade.has(String(r.decade)))&&(!selected.category.size||(r.category_ids||[]).some(c=>selected.category.has(c)))&&(!selected.theme.size||themesOf(r).some(t=>selected.theme.has(t)))&&(!selected.kind.size||selected.kind.has(kindOf(r)));
const status=r=>({pending:tr("版权待核","Rights pending"),external:tr("官方外链","Official link"),metadata:tr("档案资料","Archive"),research:tr("研究入口","Research"),approved:tr("已审核","Approved")}[r.rights_status]||tr("待审核","Pending"));
const typ=r=>({recording:tr("录音","Recording"),person:tr("人物","Person"),article:tr("档案专题","Archive feature"),prison:tr("地点","Place"),project:tr("音乐项目","Music project"),release:tr("唱片","Album"),research:tr("研究方向","Research track")}[r.type]||r.type);
const urlOK=u=>{try{return new URL(u).protocol==="https:"}catch{return false}};
// Single source of truth for on-site playback: recording AND source must both be
// approved, worldwide stream permitted, non-expired, technically verified and
// backed by an actual rights evidence URL. Research imports never satisfy this.
const audioOK=u=>urlOK(u)||/^audio\/[A-Za-z0-9._-]+\.mp3$/.test(String(u||""));
const sourcePlayable=s=>!!(s&&s.rights_status==="approved"&&s.rights_holder&&urlOK(s.rights_evidence_url)&&(s.allowed_use||[]).includes("stream")&&(s.territory||[]).includes("worldwide")&&audioOK(s.audio_url)&&s.technical_verified===true&&(!s.expiry||Date.parse(s.expiry)>Date.now()));
const playableSources=r=>r&&(r.type==="recording"||r.subtype==="sound_archive")&&r.editorial_status==="approved"&&r.rights_status==="approved"?(r.source_ids||[]).map(id=>db.sources.find(s=>s.id===id)).filter(sourcePlayable):[];
function heart(r){return '<button class="heart" data-fav="'+esc(r.id)+'" aria-label="'+tr("收藏","Favorite")+'" aria-pressed="'+favorites.has(r.id)+'">'+(favorites.has(r.id)?"♥":"♡")+'</button>'}
function card(r){let k=kindOf(r),K=KIND_BY[k],direct=inSitePlayable(r),acts=(k==="single"&&direct)?'data-action="card-play" data-id="'+esc(r.id)+'"':(k==="sound"&&direct)?'data-action="card-listen" data-id="'+esc(r.id)+'"':(k==="album")?'data-action="card-tracks" data-id="'+esc(r.id)+'"':'data-detail="'+esc(r.id)+'"',label=k==="single"&&!direct?(lang==="zh"?"查看档案":"Open record"):kindAct(k),icon='<span class="kind-icon" title="'+esc(kindLabel(k))+'">'+iconSvg(K.icon)+'<em>'+esc(kindShort(k))+'</em></span>';return '<article class="card" data-kind="'+k+'"><div class="record-art">'+icon+'<b>'+esc(r.decade||"♫")+'</b><span>'+esc((r.country_ids||[]).map(cname).join(" · "))+'</span></div><div class="cardbody"><div class="meta"><span class="badge">'+esc(kindLabel(k))+'</span><span>'+esc((r.country_ids||[]).map(cname).join(" · "))+(r.decade?' · '+esc(r.decade)+'s':'')+((r.performers||[]).length?' · '+esc((r.performers||[]).join(" · ")):'')+'</span></div><h3><button class="plain card-title" data-detail="'+esc(r.id)+'">'+esc(title(r))+'</button></h3><p>'+esc(desc(r))+'</p><div class="actions"><button class="action" '+acts+'>'+esc(label)+'</button>'+(acts.startsWith("data-detail")?'':'<button class="plain" data-detail="'+esc(r.id)+'">'+tr("资料","Details")+'</button>')+heart(r)+'</div></div></article>'}
function empty(t){return '<div class="emptybox">'+esc(t)+'</div>'}
function filters(){let row=(label,key,items)=>'<div class="filterrow"><span class="filterlabel">'+label+'</span><div class="chips">'+items.map(([v,t])=>'<button class="pill '+(selected[key].has(v)?"active":"")+'" aria-pressed="'+selected[key].has(v)+'" data-filter="'+key+'" data-value="'+esc(v)+'">'+esc(t)+'</button>').join("")+'</div></div>';return '<div class="filterbox">'+row(tr("国家 / 地区","Countries"),"country",db.countries.map(c=>[c[0],c[lang==="zh"?1:2]]))+row(tr("年代","Decades"),"decade",[...Array.from({length:13},(_,i)=>[String(1900+i*10),String(1900+i*10)+"s"]),["null",tr("年代未定","Undated")]])+row(tr("曲风","Genres"),"category",db.categories.filter(c=>!["project","sound"].includes(c[0])).map(c=>[c[0],c[lang==="zh"?1:2]]))+row(tr("资源类型","Resource type"),"kind",KINDS.map(k=>[k.key,lang==="zh"?k.zh:k.en]))+row(tr("文化主题","Cultural themes"),"theme",THEMES.map(t=>[t.key,lang==="zh"?t.zh:t.en]))+'<button class="reset" id="reset">'+tr("清除全部筛选","Reset filters")+'</button></div>'}
function playerView(pool){
 let st=window.HPEngine?window.HPEngine.state:{id:null,kind:null,status:"idle"};
 let r=st.id&&get(st.id), has=!!r, kind=st.kind||"none";
 let active=st.status==="playing"||st.status==="embed_ready"||st.status==="loading";
 let info=!has?tr("常驻播放器待命 · 从曲目列表或卡片选择合法音源","Persistent player ready · choose a licensed source from the list"):
  kind==="native"?(st.src?.rights_holder?tr("授权来源：","Licensed source: ")+st.src.rights_holder+(st.src.license_candidate?" · "+st.src.license_candidate:""):tr("已核验开放许可来源","Verified open-license source")):
  kind==="official"?esc([st.embed?.artist,st.embed?.provider,st.embed?.attribution].filter(Boolean).join(" · ")):
  tr("仅原平台外链，非站内播放","External link only · not on-site playback");
 let badge='<span class="verify-badge player-state-badge"></span>';
 let surface=!has?esc(tr("不预加载音频；点击播放时按需载入。","No audio preloaded; loaded on demand when you press play.")):
  kind==="native"?esc(tr("站内授权音频 · 支持播放/暂停、进度调整、上一首、下一首与连续播放","On-site licensed audio · play/pause, seek, previous/next and continuous playback")):
  kind==="official"?esc(tr("第三方官方嵌入：由常驻播放器按需载入，保留平台控件，不支持自动续播","Third-party official embed: loaded on demand in the persistent player; official controls preserved, no auto-continue")):
  (preferredListen(r)?'<a class="action" target="_blank" rel="noopener noreferrer" href="'+esc(preferredListen(r))+'">'+tr("前往原平台收听","Listen at source")+'</a>':'');
 let idx=window.HPEngine?.state.index??0, qlen=window.HPEngine?.state.queue.length??0;
 return '<div class="player" data-play-id="'+esc(r?.id||"")+'" data-play-kind="'+esc(kind)+'"><div class="vinyl"></div><div><h3>'+esc(r?title(r):tr("站内常驻播放器","Persistent player"))+' '+badge+'</h3><p class="small">'+info+'</p><p class="small">'+surface+'</p></div><div class="player-controls">'+(r?heart(r):'')+
  '<button class="primary" data-dock="toggle" aria-label="'+tr("播放 / 暂停","Play / pause")+'" '+(!has||kind==="external"?"disabled":"")+'>'+(active&&kind==="native"?"❚❚":"▶")+'</button>'+
  '<button data-dock="prev" aria-label="'+tr("上一首","Previous")+'" '+(!has||idx<=0?"disabled":"")+'>⏮</button>'+
  '<button data-dock="next" aria-label="'+tr("下一首","Next")+'" '+(!has||idx>=qlen-1?"disabled":"")+'>⏭</button>'+
  '<button data-page="archive" aria-label="'+tr("打开档案","Open archive")+'">▤</button></div></div>';
}
function discovery(list){
let pool=discoverCandidates(libraryFocus?list.filter(r=>libraryFocus.ids.includes(r.id)):list);
let r=pool.find(x=>x.id===discoveryCurrent)||pool.find(x=>clsOf(x)==="official"&&embedSources(x)[0]?.verification?.platform_level_real_user_playback_verified)||pool[0];discoveryCurrent=r?.id||null;
if(!r)return '<section class="section"><h2>'+tr("发现音乐","Discover music")+'</h2>'+empty(tr("当前筛选暂无收听入口。","No listening links for these filters."))+'</section>';
let st=stageOf(r),i=pool.findIndex(x=>x.id===r.id),native=pool.filter(x=>clsOf(x)==="native").length,official=pool.filter(x=>clsOf(x)==="official").length;
let surface="";
if(st.kind==="native"){
 let s=st.src;
 surface='<div class="stage-surface"><p class="small">'+tr("站内授权音频由上方常驻播放器按需载入并播放；支持完整进度与连续播放。","On-site licensed audio is loaded on demand in the persistent player above; full progress and continuous playback supported.")+'</p><p class="small stage-hint">'+tr("完整播放已验证 · 站内授权音频","Full playback verified · on-site licensed audio")+'</p><div class="detail-links"><button class="action" data-action="track-play" data-id="'+esc(r.id)+'">'+tr("在常驻播放器播放","Play in persistent player")+'</button></div></div>';
}else if(st.kind==="official"){
 let e=st.embed;
 surface=(window.HPEngine&&window.HPEngine.state.id===r.id)?'<div class="stage-surface"><p class="small">'+tr("正在常驻播放器播放","Playing in the persistent player")+'</p><p class="small stage-hint">'+esc(verifyBadge(e))+' · '+tr("请在官方控件中启动播放；平台限制与逐曲证据仍适用","Start playback in official controls; platform limits and per-track evidence still apply")+'</p><div class="detail-links"><a target="_blank" rel="noopener noreferrer" href="'+esc(e.source_url||"")+'">'+tr("在原平台打开（加载失败时）","Open on original platform (fallback)")+'</a></div></div>':'<div class="stage-surface"><p class="small">'+esc([e.artist,e.provider,e.attribution].filter(Boolean).join(" · "))+'</p><p class="small stage-hint">'+esc(verifyBadge(e))+' · '+tr("第三方播放器按需载入，保留官方控件与署名；单曲/完整播放以逐首证据为准","Third-party player loads on demand; official controls and attribution preserved; per-track/full playback requires item evidence")+'</p><div class="detail-links"><button class="action" data-action="track-play" data-id="'+esc(r.id)+'">'+tr("按需载入官方播放器","Load official player on demand")+'</button><a target="_blank" rel="noopener noreferrer" href="'+esc(e.source_url||"")+'">'+tr("在原平台打开","Open on original platform")+'</a></div></div>';
}else{
 surface='<div class="stage-surface"><p class="small">'+tr("该条目仅有原平台外链，非站内播放","External link only · not on-site playback")+'</p><a class="action" target="_blank" rel="noopener noreferrer" href="'+esc(st.url)+'">'+tr("前往收听","Listen at source")+'</a></div>';
}
let activeFilters=[...selected.country].map(cname).concat([...selected.decade].map(d=>d==="null"?tr("年代未定","Undated"):d+"s"),[...selected.category].map(catname),[...selected.kind].map(kindLabel),[...selected.theme].map(themeName)).filter(Boolean);
return '<section class="section discovery"><div class="heading"><h2>'+tr("发现音乐","Discover music")+'</h2><span class="small">'+esc(tr("编辑精选 · 合法来源","Editorial selection · licensed sources"))+'</span></div>'+(libraryFocus?'<p class="small discovery-filters">'+tr("音乐专题：","Music feature: ")+esc(libraryFocus.name)+' <button class="plain" data-action="lib-clear">'+tr("返回全部曲目","Show all tracks")+'</button></p>':'')+(activeFilters.length?'<p class="small discovery-filters">'+tr("联动筛选：","Linked filters: ")+esc(activeFilters.join(" · "))+' <button class="plain" id="discover-reset">'+tr("清除","Clear")+'</button></p>':'')+'<div class="discovery-feature"><div class="vinyl"></div><div><div class="badges"><span class="source-badge '+st.cls+'">'+esc(clsLabel(st.cls))+'</span>'+(st.kind==="official"?'<span class="verify-badge">'+esc(verifyBadge(st.embed))+'</span>':st.kind==="native"?'<span class="verify-badge">'+tr("完整播放已验证","Full playback verified")+'</span>':'')+'</div><h3>'+esc(title(r))+'</h3><p>'+esc((r.performers||[]).join(" · "))+' · '+esc((r.country_ids||[]).map(cname).join(" · "))+' · '+esc(r.decade||"")+' · '+esc((r.category_ids||[]).map(catname).join(" · "))+'</p></div><div class="discovery-actions"><button class="outline" data-action="discover-prev" aria-label="'+tr("上一首","Previous")+'">⏮</button><button class="primary" data-action="discover-play" aria-label="'+tr("播放","Play")+'">▶</button><button class="outline" data-action="discover-next" aria-label="'+tr("下一首","Next")+'">⏭</button>'+heart(r)+'<button class="plain" data-detail="'+esc(r.id)+'">'+tr("资料","Details")+'</button><span class="small">'+(i+1)+' / '+pool.length+'</span></div></div>'+surface+'<div class="tracklist">'+pool.slice(0,renderCap).map(x=>{let c=clsOf(x),sx=stageOf(x),ev=sx.kind==="official"?verifyBadge(sx.embed):sx.kind==="native"?tr("完整播放已验证","Full playback verified"):"",ref=sx.url||sx.embed?.source_url,ok=inSitePlayable(x),sel=(x.id===r.id||(window.HPEngine&&window.HPEngine.state.id===x.id));return '<div class="track-row"><button class="outline row-play" data-action="track-play" data-id="'+esc(x.id)+'" aria-label="'+tr("播放","Play")+'" title="'+esc(ok?tr("直接播放","Play now"):tr("仅原平台外链，非站内播放","External link only · not on-site playback"))+'" '+(ok?'':'disabled')+'>▶</button><button class="track-title '+(sel?"selected":"")+'" data-detail="'+esc(x.id)+'"><strong>'+esc(title(x))+'</strong><span><span class="source-badge '+c+'">'+esc(clsLabel(c))+'</span>'+(ev?' <span class="verify-badge">'+esc(ev)+'</span>':'')+' '+esc((x.performers||[]).join(" · ")||x.country_ids.map(cname).join(" · "))+' · '+esc(x.decade||"")+' · '+esc((x.category_ids||[]).map(catname).join(" · "))+'</span></button><button class="plain" data-detail="'+esc(x.id)+'">'+tr("资料","Details")+'</button>'+heart(x)+(ref?'<a class="outline" target="_blank" rel="noopener noreferrer" href="'+esc(ref)+'">'+tr("原平台","Source")+'</a>':'')+'</div>'}).join("")+'</div>'+(pool.length>renderCap?'<div class="more-rows"><button class="outline" data-action="more-rows">'+tr("加载更多","Load more")+' ('+(pool.length-renderCap)+')</button></div>':'')+'<p class="small">'+tr("资料入口（非站内播放）：","Reference playlists (external, not on-site playback): ")+'<a target="_blank" rel="noopener noreferrer" href="https://music.163.com/playlist?id=531975632">网易云 / NetEase</a> · <a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/playlist?list=PLqoHl7xP1X-6WG2EVOqdIrQ3yufGbbDcb">YouTube</a></p></section>';
}
// V1.0 音乐项目：全球代表性的监狱音乐创作项目与机构展示（仅使用已有核实资料）
const PROJECT_SHOWCASE=[
 ["e-2d6c6a8057e993160221",["findingrhythms","sounds-of-conviction","echoes-from-our-time"],"hp-a-sounds-of-conviction",true],
 ["e-zomba",["zombaprisonproject","i-have-no-everything","i-will-not-stop-singing"],"hp-a-v08-bandcamp-album-1598632885",true],
 ["e-jailtime",["jailtimerecords","jail time vol"],"",true],
 ["e-singsing-voices",["singsing","sing sing voices"],"",true],
 ["e-323c067d9679bacada40",["irenetaylortrust","music-in-prisons","ghost-songs"],"",true],
 ["e-fe9bf3f1b89cc2d6fa1e",["musikkifengsel","blues-i-fengsel"],"",true],
 ["e-3518a5565cfd1f34c041",["antrabez"],"",false],
 ["e-e3eb9682a711afac57bc",["elsistema.org.ve"],"",true],
 ["e-bd57ca0ee6827941b9c5",["sps.gov.sg","purple-symphony"],"",true],
 ["e-fe62a4922619eac27348",["oakdalechoir"],"",true],
 ["e-73b4244b0e692d93f521",["changingtunes"],"",true],
 ["e-ca786e5db3f4274b1004",["wiredspace.wits.ac.za"],"",false]
];
const projectMatch=(r,keys)=>keys.some(k=>[r.id,r.source_url,r.listen_url,r.title_zh,r.title_en,r.title_original,(r.performers||[]).join(" ")].join(" ").toLowerCase().includes(k));
const projectCover=id=>{let a=(window.SHELF_DATA?.albums||[]).find(x=>x.id===id);return a&&a.cover&&a.cover.status==="real"?{album:a,cover:a.cover}:null};
function projectDetail(id){
 const cfg=PROJECT_SHOWCASE.find(x=>x[0]===id);if(!cfg)return;
 const p=get(id);if(!p)return;
 const keys=cfg[1], pc=cfg[2]?projectCover(cfg[2]):null;
 const countries=(p.country_ids||[]).map(cname).join(" · ");
 const music=(db.recordings||[]).filter(r=>projectMatch(r,keys)).slice(0,8);
 const albums=(window.SHELF_DATA?.albums||[]).filter(r=>projectMatch(r,keys)).slice(0,8);
 const arts=(db.entities||[]).filter(r=>r.type==="article"&&(projectMatch(r,keys)||(r.related_ids||[]).includes(id))).slice(0,6);
 const link=p.source_url||p.listen_url;
 const sec=(h,body)=>'<h3>'+esc(h)+'</h3>'+(body||'<p class="small">'+esc(tr("暂无已核实关联条目。","No verified related entries yet."))+'</p>');
 const img=pc?'<img class="project-cover" src="'+esc(pc.cover.small)+'" alt="'+esc(tr("已核实发行封面：","Verified release cover: ")+(pc.album.title_en||pc.album.title_zh||pc.album.id))+'" loading="lazy">':'';
 let old=$("#project-dialog");if(old)old.remove();
 const d=document.createElement("dialog");d.id="project-dialog";
 d.innerHTML='<button class="close" aria-label="Close">×</button><div class="meta">'+esc(tr("音乐项目","Music project"))+(countries?' · '+esc(countries):'')+'</div><h2>'+esc(title(p))+'</h2>'+
  img+
  '<p>'+esc(desc(p)||tr("暂无背景介绍。","No background note available."))+'</p>'+
  (pc?'<p class="small">'+esc(tr("配图依据：","Image basis: ")+pc.cover.basis_label+' · '+pc.cover.edition)+'</p>':'')+
  sec(tr("相关音乐","Related music"),music.map(r=>'<button class="plain" data-detail="'+esc(r.id)+'">'+esc(title(r))+'</button>').join(""))+
  sec(tr("相关唱片","Related albums"),albums.map(a=>'<button class="plain" data-shelf-go="recordshelf/'+esc(a.id)+'">'+esc(a.title_zh||a.title_en||a.id)+'</button>').join(""))+
  sec(tr("相关文章","Related articles"),arts.map(a=>'<button class="plain" data-detail="'+esc(a.id)+'">'+esc(title(a))+'</button>').join(""))+
  '<div class="detail-links">'+(link?'<a class="action" target="_blank" rel="noopener noreferrer" href="'+esc(link)+'">'+esc(tr(cfg[3]?"官方网站 / 官方页面":"资料来源页面","Official website / source page"))+'</a>':'')+
  (p.corroborating_sources||[]).filter(u=>urlOK(u)&&u!==link).map(u=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">'+esc(tr("参考资料","Reference"))+'</a>').join("")+'</div>';
 document.body.append(d);d.showModal();d.querySelector(".close").onclick=()=>d.close();d.addEventListener("click",e=>{if(e.target===d)d.close()});
}
function homeFeatures(){
 let stories=db.entities.filter(r=>r.type==="article"&&r.body_zh).slice(0,4);
 let projHtml=PROJECT_SHOWCASE.map(cfg=>{
   let p=get(cfg[0]);if(!p)return "";
   let pc=cfg[2]?projectCover(cfg[2]):null;
   let img=pc?'<img class="project-thumb" src="'+esc(pc.cover.small)+'" alt="" loading="lazy">':'<span class="side-icon">'+iconSvg("disc")+'</span>';
   let country=(p.country_ids||[]).map(cname).join(" · ");
   let d=desc(p), brief=d.length>70?d.slice(0,70)+"…":d;
   return '<div class="side-item project-item"><button class="project-open" data-project="'+esc(p.id)+'">'+img+'<div><strong>'+esc(title(p))+'</strong><p class="small">'+esc(country?country+" · ":"")+esc(brief)+'</p></div></button></div>';
 }).join("");
 let storyHtml=stories.map(r=>'<div class="side-item"><span class="side-icon">'+iconSvg("book")+'</span><div><strong>'+esc(title(r))+'</strong><p class="small">'+esc(desc(r).length>66?desc(r).slice(0,66)+"…":desc(r))+'</p></div><button class="outline" data-detail="'+esc(r.id)+'">'+tr("阅读文章","Read article")+'</button></div>').join("");
 return '<section class="section side-block"><div class="heading"><h2>'+tr("音乐项目","Music Projects")+'</h2><span class="small">'+esc(tr("全球代表性的监狱音乐创作项目与机构","Representative prison music projects and institutions worldwide"))+'</span></div><div class="side-list">'+projHtml+'</div></section>'+(window.shelfHomeBlocks?window.shelfHomeBlocks():'')+'<section class="section side-block"><div class="heading"><h2>'+tr("推荐文章","Recommended reading")+'</h2><button class="plain" data-page="topics">'+tr("全部声音故事","All stories")+'</button></div><div class="side-list">'+storyHtml+'</div></section>'
}
function listen(){let pool=records().filter(r=>inSitePlayable(r)&&match(r)), matches=records().filter(match);return '<div class="heading"><div><div class="eyebrow">THE SOUND ATLAS</div><h1>'+tr("高墙内外，听见世界","A world beyond the walls")+'</h1></div><span class="small">'+tr("声音文化档案","Sound culture archive")+'</span></div><div class="mapbox"><canvas id="map" aria-label="'+tr("世界地图示意","World map schematic")+'"></canvas><div class="compass">✥<div class="small">N</div></div>'+db.countries.map(c=>{let active=selected.country.has(c[0]), exists=records().some(r=>r.country_ids.includes(c[0]));return '<button title="'+esc(cname(c[0]))+'" aria-label="'+esc(cname(c[0]))+'" aria-pressed="'+active+'" data-label="'+esc(cname(c[0]))+'" class="mapmarker '+(active?"active ":"")+(exists?"":"empty")+'" data-filter="country" data-value="'+c[0]+'" style="left:'+((c[3]+180)/360*100)+'%;top:'+((80-c[4])/150*100)+'%"></button>'}).join("")+'<span class="map-caption">'+tr("示意地图 · 实心点已有资料，虚线点待研究","Schematic map · Solid: records, dashed: research gaps")+'</span></div>'+'<div class="regionbar"><span class="small">'+tr("来源地区优先","Preferred source region")+'</span><button class="pill '+(region==="global"?"active":"")+'" data-region="global" aria-pressed="'+(region==="global")+'">'+tr("海外优先","Overseas first")+'</button><button class="pill '+(region==="cn"?"active":"")+'" data-region="cn" aria-pressed="'+(region==="cn")+'">'+tr("国内优先","Mainland first")+'</button><span class="small">'+tr("手动切换 · 不按语言推断 · 备选来源保留","Manual switch · not inferred from language · alternatives kept")+'</span>'+(region==="cn"?'<span class="small">'+tr("国内暂无已核验正版音源，待补；保留海外官方入口","No verified mainland source yet; overseas official entrances kept")+'</span>':'')+'</div>'+'<form class="toolbar home-search" id="home-search-form"><input id="home-search" value="'+esc(query)+'" placeholder="'+tr("搜索音乐人、曲名、唱片、监狱、书籍","Search artists, titles, albums, prisons, books")+'"><button type="submit" class="action">'+tr("搜索","Search")+'</button>'+(query?'<button type="button" class="plain" data-action="clear-search">'+tr("清除搜索","Clear search")+'</button>':'')+'</form>'+playerView(pool)+filters()+'<div class="home-columns"><div class="home-main">'+discovery(matches)+'</div><aside class="home-side">'+homeFeatures()+'</aside></div>'}
const articleMatch=r=>{if(kindOf(r)!=="article")return false;let ak=ARTICLE_KINDS.find(x=>x.key===articleKind);if(ak&&ak.test&&!ak.test(r))return false;if(articleTheme!=="all"&&!themesOf(r).includes(articleTheme))return false;return true};
function articleFilters(){return '<div class="toolbar article-filters"><span class="filterlabel">'+tr("文章分类","Article categories")+'</span>'+ARTICLE_KINDS.map(x=>'<button class="pill '+(articleKind===x.key?"active":"")+'" aria-pressed="'+(articleKind===x.key)+'" data-article-kind="'+x.key+'">'+esc(lang==="zh"?x.zh:x.en)+'</button>').join("")+'<button class="plain" data-action="article-reset">'+tr("清除","Clear")+'</button></div><div class="toolbar article-filters"><span class="filterlabel">'+tr("文化主题","Themes")+'</span>'+THEMES.map(x=>'<button class="pill '+(articleTheme===x.key?"active":"")+'" aria-pressed="'+(articleTheme===x.key)+'" data-article-theme="'+x.key+'">'+esc(lang==="zh"?x.zh:x.en)+'</button>').join("")+'</div>'}
function archive(){
let base=records().filter(r=>match(r)&&searchMatch(r)),shelfHits=searchTokens().length?Object.entries({book:window.SHELF_DATA?.books||[],album:window.SHELF_DATA?.albums||[]}).flatMap(([k,arr])=>arr.filter(shelfSearchMatch).map(x=>({kind:k,id:x.id,x}))):[];
 let grouped=KINDS.map(k=>({k,items:base.filter(r=>kindOf(r)===k.key)}));
 let tabs='<div class="toolbar kind-tabs"><button class="kind-tab '+(archiveType==="all"?"active":"")+'" aria-pressed="'+(archiveType==="all")+'" data-type="all">'+iconSvg("wave")+esc(tr("全部 · 分类浏览","All · grouped"))+' <span class="count">'+base.length+'</span></button>'+KINDS.map(k=>'<button class="kind-tab '+(archiveType===k.key?"active":"")+'" aria-pressed="'+(archiveType===k.key)+'" data-type="'+k.key+'">'+iconSvg(k.icon)+esc(kindLabel(k.key))+' <span class="count">'+grouped.find(g=>g.k.key===k.key).items.length+'</span></button>').join("")+'</div>';
 let content;
 if(archiveType==="all"){
  content=grouped.filter(g=>g.items.length).map(g=>'<section class="section kind-section" data-kind-section="'+g.k.key+'"><div class="heading"><h2><span class="kind-icon inline">'+iconSvg(g.k.icon)+'<em>'+esc(kindShort(g.k.key))+'</em></span>'+esc(kindLabel(g.k.key))+'</h2><button class="plain" data-type="'+g.k.key+'">'+tr("查看全部","View all")+' '+g.items.length+'</button></div><div class="cards">'+g.items.slice(0,3).map(card).join("")+'</div></section>').join("")||empty(tr("没有匹配项","No results"))+'<p class="empty-reset"><button class="action" data-action="clear-all">'+tr("清除搜索与全部筛选","Clear search and all filters")+'</button></p>';
 }else{
  let items=archiveType==="article"?base.filter(articleMatch):base.filter(r=>kindOf(r)===archiveType);
  content=(archiveType==="article"?articleFilters():'')+'<div class="cards">'+(items.length?items.slice(0,renderCap).map(card).join("")+(items.length>renderCap?'<div class="more-rows"><button class="outline" data-action="more-rows">'+tr("加载更多","Load more")+' ('+(items.length-renderCap)+')</button></div>':''):empty(tr("没有匹配项","No results"))+'<p class="empty-reset"><button class="action" data-action="clear-all">'+tr("清除搜索与全部筛选","Clear search and all filters")+'</button></p>')+'</div>';
 }
 return '<div class="heading"><div><div class="eyebrow">SOUND & CULTURE ARCHIVE</div><h1>'+tr("声音文化档案馆","Sound & culture archive")+'</h1></div><span class="small">'+base.length+' '+tr("条资料","records")+'</span></div><p>'+tr("按六类内容分类浏览；完整版权及来源信息见各条目详情。","Browse six content classes; full rights and source information appears in each record's details.")+'</p><div class="toolbar"><input id="search" value="'+esc(query)+'" placeholder="'+tr("搜索歌曲、人物、国家、项目","Search records, people, places…")+'"><button id="do-search" class="action">'+tr("搜索","Search")+'</button><button class="plain" data-action="clear-search">'+tr("清除搜索","Clear search")+'</button></div>'+tabs+filters()+playerView(records().filter(r=>inSitePlayable(r)&&match(r)))+(shelfHits.length?'<section class="section shelf-search-hits"><h2>'+esc(tr("书架与唱片架匹配","Bookshelf & record shelf matches"))+'</h2><div class="detail-links">'+shelfHits.map(h=>'<button class="plain" data-shelf-go="'+esc(h.kind+'shelf/'+h.id)+'">'+esc(h.x.title_zh||h.x.title_en||h.id)+'</button>').join("")+'</div></section>':'')+content
}
function topics(){
 let arr=records().filter(articleMatch);
 return '<div class="heading"><div><div class="eyebrow">SOUND STORIES</div><h1>'+tr("声音故事","Sound Stories")+'</h1></div><span class="small">'+arr.length+' '+tr("篇文章","articles")+'</span></div><p>'+tr("独立文章分类与文化主题浏览。","Independent article categories and cultural themes.")+'</p>'+articleFilters()+(arr.length?arr.map(r=>{let id=r.id;return '<article class="topic" data-kind="article"><div class="meta"><span class="kind-icon inline">'+iconSvg("book")+'<em>'+esc(kindShort("article"))+'</em></span>'+esc(kindLabel("article"))+' · '+esc((r.country_ids||[]).map(cname).join(" / "))+' · '+esc(r.decade?r.decade+"s":"")+' · '+esc(themesOf(r).map(themeName).join(" / "))+'</div><h2>'+esc(title(r))+'</h2><p>'+esc(desc(r))+'</p><div><button class="action" data-detail="'+id+'">'+tr("阅读文章","Read article")+'</button></div></article>'}).join(""):empty(tr("没有匹配项","No results")))
}
function fav(){let arr=records().filter(r=>favorites.has(r.id));return '<div class="heading"><div><div class="eyebrow">MY COLLECTION</div><h1>'+tr("我的收藏","My collection")+'</h1></div><button class="outline" data-action="export-fav">'+tr("导出收藏","Export collection")+'</button></div><p>'+tr("收藏保存在当前浏览器。收藏档案不代表具有点播权。","Saved in this browser. Saving an archive record does not grant on-demand playback.")+'</p><div class="section cards">'+(arr.length?arr.map(card).join(""):empty(tr("还没有收藏。去档案馆发现声音与故事。","No favorites yet. Explore the archive.")))+'</div><button class="outline section" data-page="archive">'+tr("浏览档案","Browse archive")+'</button>'}
const template={schemaVersion:1,records:[{id:"",type:"research",title_zh:"",title_en:"",description_zh:"",description_en:"",country_ids:[],category_ids:[],decade:null,source_url:"",related_ids:[]}]};
function studio(){return '<div class="studio"><h1>'+tr("研究工作台","Research desk")+'</h1><p>'+tr("本地原型：导入研究候选记录、核查来源并导出。不会自动公开或开启播放。","Local prototype: import research candidates, review sources and export. No automatic publication or playback.")+'</p><div class="notice">'+tr("版权与音乐精选双重审核。导入一律为待核，任何外部音源字段均不会启用。","Two independent gates: rights and music curation. Imports remain pending and cannot enable audio.")+'</div><div class="toolbar"><button class="outline" data-action="template">'+tr("下载导入模板","Download template")+'</button><button class="outline" data-action="export-db">'+tr("导出完整数据库","Export database")+'</button><label class="outline">'+tr("选择 JSON 文件","Select JSON file")+'<input type="file" id="importfile" accept=".json,application/json" style="max-width:210px"></label></div><textarea id="importtext" aria-label="JSON" placeholder="'+esc(JSON.stringify(template,null,2))+'"></textarea><div class="toolbar"><button class="action" data-action="import">'+tr("校验并导入","Validate & import")+'</button><span id="importmsg" role="status"></span></div><h2>'+tr("版权与编辑状态","Rights and curation status")+'</h2><div class="scrolltable"><table><thead><tr><th>ID</th><th>'+tr("名称","Title")+'</th><th>'+tr("版权","Rights")+'</th><th>'+tr("精选","Curation")+'</th></tr></thead><tbody>'+records().map(r=>'<tr><td>'+esc(r.id)+'</td><td><button class="plain" data-detail="'+esc(r.id)+'">'+esc(title(r))+'</button></td><td>'+esc(status(r))+'</td><td>'+tr("未进入选曲池","Not in play pool")+'</td></tr>').join("")+'</tbody></table></div><h2 class="section">'+tr("关联数据库结构","Relational database structure")+'</h2><p>works → recordings → sources · entities · reviews</p><p>'+tr("保留原始名称、中英字段、录音与发行年代、地区、来源、权利状态、适用地域、期限及独立编辑审核。","Original names, bilingual metadata, recording/release dates, territories, source evidence, rights and editorial review.")+'</p></div>'}
function sourceBlock(r){let xs=externalSources(r);if(!xs.length)return '';return '<div class="sourcelist"><p class="small">'+tr("原平台收听与档案来源（外链，非站内播放）","External listening and archive sources (not on-site playback)")+' · '+tr("当前优先：","Preferred: ")+tr(region==="cn"?"国内":"海外",region==="cn"?"Mainland":"Overseas")+'</p><div class="detail-links">'+xs.map(s=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(s.url)+'">'+(s.role==="archive_only"?tr("档案资料","Archive"):tr("外链收听","External"))+' · '+esc(s.region==="cn"?"国内":"海外")+' · '+esc((s.url.match(/^https?:\/\/([^/]+)/)||[])[1]||s.url)+'</a>').join('')+'</div></div>'}
function rightsDetails(r){let s=sourceClasses(r),rows=[["rights_status",r.rights_status],["editorial_status",r.editorial_status],["source_role",r.source_role],["source_url",r.source_url],["listen_url",r.listen_url],["source_ids",(r.source_ids||[]).join(", ")],["attribution",r.attribution||s.native_verified[0]?.attribution],["rights_research",r.rights_research?JSON.stringify(r.rights_research):null]].filter(x=>x[1]);return '<details class="rights-details"><summary>'+tr("完整版权与来源信息（研究与审核）","Full rights & source information (research & review)")+'</summary><dl>'+rows.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join("")+'</dl><p class="small">'+tr("自主播放 ","Native verified ")+s.native_verified.length+' · '+tr("官方嵌入 ","Official embeds ")+s.official_embed_candidate.length+' · '+tr("外链 ","External ")+s.external_link.length+' · '+tr("仅档案","Archive only")+' '+s.archive_only.length+'</p></details>'}
function detail(id){let r=get(id);if(!r){if((window.SHELF_DATA?.books||[]).some(b=>b.id===id)){go("bookshelf/"+id);return}if((window.SHELF_DATA?.albums||[]).some(a=>a.id===id)){go("recordshelf/"+id);return}return alert(tr("未找到该资源。","Resource not found."));}let old=$("dialog");if(old)old.remove();let d=document.createElement("dialog");d.innerHTML='<button class="close" aria-label="Close">×</button><div class="meta"><span class="kind-icon inline">'+iconSvg(KIND_BY[kindOf(r)].icon)+'<em>'+esc(kindShort(kindOf(r)))+'</em></span>'+esc(kindLabel(kindOf(r)))+' · '+esc(status(r))+'</div><h2>'+esc(title(r))+'</h2><p>'+esc(desc(r))+'</p><div class="meta">'+esc(r.country_ids.map(cname).join(" · "))+' '+esc(r.decade?r.decade+"s":"")+' '+esc(r.category_ids.map(catname).join(" · "))+'</div>'+((r['body_'+lang]||[]).map(p=>'<p class="story-paragraph">'+esc(p)+'</p>').join(''))+(r.original_manuscript?'<p class="small">'+tr('根据已有稿件整理 · 声音文化档案编辑稿','Adapted from an existing manuscript · sound culture archive edition')+'</p>':'')+'<div class="detail-links">'+(r.story_sources||[]).map(s=>urlOK(s.url)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(s.url)+'">'+esc(s.label)+'</a>':'').join('')+(urlOK(r.source_url)&&!r.story_sources?'<a class="action" target="_blank" rel="noopener noreferrer" href="'+esc(r.source_url)+'">'+tr("查看原始来源 / 合法平台入口","Original source / official platform")+'</a>':'')+(r.related_ids||[]).map(x=>get(x)?'<button data-detail="'+esc(x)+'">'+esc(title(get(x)))+'</button>':'').join("")+((window.SHELF_DATA?.relations||[]).filter(x=>x.from==="album"&&x.to==="music"&&x.to_id===id).map(x=>(window.SHELF_DATA?.albums||[]).find(a=>a.id===x.from_id)).filter(Boolean).slice(0,8).map(a=>'<button class="plain" data-shelf-go="recordshelf/'+esc(a.id)+'">'+esc(a.title_zh||a.title_en||a.id)+' → '+esc(tr("所属唱片","Record shelf"))+'</button>').join(""))+(kindOf(r)==="album"?'<button class="outline" data-album-tracks="'+esc(r.id)+'">'+esc(tr("展开独立曲目","Expand track-level resources"))+'</button>':'')+'</div>'+(playableSources(r).length?'<div class="detail-audio"><audio controls preload="none" src="'+esc(playableSources(r)[0].audio_url)+'"></audio><p class="small">'+esc(playableSources(r)[0].attribution||tr("已核验开放许可来源","Verified open-license source"))+'</p></div>':'')+(sourceClasses(r).official_embed_candidate.length?'<div class="sourcemanager"><p class="small">'+tr("多音源管理：","Multi-source: ")+tr("自主播放","Native verified")+' '+sourceClasses(r).native_verified.length+' · '+tr("官方嵌入候选","Official embeds")+' '+sourceClasses(r).official_embed_candidate.length+' · '+tr("外链","External")+' '+sourceClasses(r).external_link.length+' · '+tr("仅档案","Archive only")+' '+sourceClasses(r).archive_only.length+' · '+tr("当前优先：","Preferred: ")+tr(region==="cn"?"国内":"海外",region==="cn"?"Mainland":"Overseas")+'</p></div>':'')+embedSources(r).map(e=>'<div class="embedbox" data-embed provider="'+esc(e.provider||"")+'" data-status="'+esc(e.verification?.full_playback_verified?"full_playback_verified":e.verification?.single_track_playback_verified?"single_track_playback_verified":e.verification?.platform_level_real_user_playback_verified?"platform_level_playback_verified":e.playback_status||"unverified")+'"><p class="small"><span class="source-badge official">'+esc(tr("官方嵌入","Official embed"))+'</span> <span class="verify-badge">'+esc(verifyBadge(e))+'</span> · '+esc(tr("非站内授权；保留平台控件与署名；按平台条款播放","Not on-site licensed; official controls and attribution preserved; platform terms apply"))+' · '+esc(lang==="zh"?e.title_zh:e.title_en)+'</p>'+(urlOK(e.iframe_url)?'<iframe title="'+esc(lang==="zh"?e.title_zh:e.title_en)+'" src="'+esc(e.iframe_url)+'" style="height:'+Math.max(120,Math.min(472,Number(e.height)||190))+'px;max-width:100%" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>':'<p class="small">'+tr("第三方播放器暂不可用，请通过原平台打开","Third-party player unavailable; open on original platform")+'</p>')+'<div class="detail-links"><a target="_blank" rel="noopener noreferrer" href="'+esc(e.source_url)+'">'+tr("在原平台打开（加载失败时）","Open on original platform (fallback)")+'</a></div></div>').join('')+sourceBlock(r)+rightsDetails(r)+heart(r);document.body.append(d);d.showModal();d.querySelector(".close").onclick=()=>d.close();d.addEventListener("click",e=>{if(e.target===d)d.close()});}
const PAGES=["listen","archive","topics","bookshelf","recordshelf","favorites","studio","rights"];
function applyHash(raw){
 let s=String(raw||"").replace(/^#+/,"").trim();
 try{s=decodeURIComponent(s)}catch(_){}
 const ALIAS={albumshelf:"recordshelf","album-shelf":"recordshelf","record-shelf":"recordshelf",
  "book-shelf":"bookshelf",record:"recordshelf",book:"bookshelf",records:"recordshelf",books:"bookshelf"};
 let p="",id="",itemRoute=false;
 if(s.startsWith("item/")){itemRoute=true;p="listen";id=s.slice(5)}
 else if(s.includes("/")){let i=s.indexOf("/");p=s.slice(0,i);id=s.slice(i+1)}
 else p=s;
 p=ALIAS[p]||p;
 if(!PAGES.includes(p))p="listen";
 if(!itemRoute&&!["bookshelf","recordshelf"].includes(p))id="";
 page=p;shelfDetailId=id;
}
function hashOf(){return page==="listen"&&shelfDetailId?"item/"+shelfDetailId:(shelfDetailId&&["bookshelf","recordshelf"].includes(page)?page+"/"+shelfDetailId:page)}
function closeDialogs(){document.querySelectorAll("dialog[open],#album-track-dialog").forEach(d=>d.remove())}
function go(p){closeDialogs();applyHash(p);renderCap=20;let h="#"+hashOf();if(location.hash!==h)location.hash=h;render();window.scrollTo(0,0)}

// WP13: standalone rights policy and local rights-feedback report generator.
function rightsReport(){
 let v=id=>{let e=document.getElementById(id);return e?e.value.trim():""};
 return JSON.stringify({
  site:"Hear the Prison / 听见监狱",
  category:v("rt-type"),
  resource_id_or_url:v("rt-target"),
  claim_details:v("rt-claim"),
  evidence_url:v("rt-evidence"),
  optional_contact:v("rt-contact"),
  submission_note:"Generated locally in the browser; no email is sent and no data is uploaded. Contact channel to be confirmed by the site owner. / 本地生成，不发送邮件、不上传数据；受理联系方式待项目负责人确认后公布。"
 },null,2);
}
function rightsView(){
 const H=(zh,en)=>'<section class="section rights-section"><h2>'+esc(tr(zh,en))+'</h2>';
 const P=(zh,en)=>'<p>'+esc(tr(zh,en))+'</p>';
 const LI=(zh,en)=>'<li>'+esc(tr(zh,en))+'</li>';
 const nativeCount=db.sources.filter(s=>sourcePlayable(s)).length;
 return '<div class="heading"><div><div class="eyebrow">RIGHTS & SOURCES</div><h1>'+tr("版权政策与权利反馈","Rights policy & feedback")+'</h1></div><span class="small">'+tr("独立 · 双语 · 非商业文化档案","Independent · bilingual · non-commercial archive")+'</span></div>'+
  '<p>'+tr("《听见监狱》是监狱音乐与声音文化的独立、双语、非商业档案。本站不销售音频或图片，不购买版权，不绕过第三方平台的访问控制、地域限制或付费机制；公开可见不等于自由使用，未知信息保持未知。","Hear the Prison is an independent, bilingual, non-commercial archive of prison music and sound culture. We do not sell audio or images, purchase rights, or bypass third-party access controls, territorial limits or paywalls. Public visibility is not permission to reuse; unknown information remains unknown.")+'</p>'+
  H("一、四类音源与播放边界","1. Four source classes and playback boundaries")+
  '<ul>'+
  LI("站内授权音频（native_verified）：仅当来源具备明确授权证据 URL、rights_status=approved、allowed_use 含 stream、territory 为 worldwide、technical_verified=true 且未过期时，才允许自托管并提供完整进度与连续播放。当前已核验 "+nativeCount+" 条来源。","On-site licensed audio (native_verified): self-hosted with full progress and continuous playback only when the source has a rights evidence URL, rights_status=approved, allowed_use includes stream, territory=worldwide, technical_verified=true and no expiry. Currently "+nativeCount+" verified sources.")+
  LI("官方嵌入（official_embed_candidate）：按平台官方嵌入参数载入，保留原平台控件与署名；本站不接管其播放状态，不宣称自动续播，逐首证据与平台级验证严格区分。","Official embeds (official_embed_candidate): loaded with official platform parameters, preserving platform controls and attribution; playback state is not taken over, auto-continuation is not claimed, and per-item evidence is kept separate from platform-level checks.")+
  LI("仅外链（external_link）：仅提供原平台入口，不显示虚假的站内播放按钮。","External links (external_link): original-platform entrance only, with no misleading on-site play button.")+
  LI("仅档案（archive_only）：仅用于书目、馆藏与来源识别，不提供播放。","Archive only (archive_only): used for bibliographic, collection and source identification, not playback.")+
  '</ul></section>'+
  H("二、图片与封面来源原则","2. Image and cover source principles")+
  '<ul>'+
  LI("唱片与书籍封面只用于对应具体发行/出版版本的识别、介绍与评论，保留来源页、版权依据与原始链接。","Covers are used only to identify, introduce and discuss the specific release or edition, with source page, rights basis and original link recorded.")+
  LI("严禁以项目宣传海报、新闻配图、视频缩略图、其他唱片封面、AI 生成图片或自行拼接图片替代正式封面；无法证明真实性或展示依据时宁可使用复古文字封面。","Project posters, news photos, video thumbnails, other releases' covers, AI-generated or composited images are never substituted for an official cover; where authenticity or display basis cannot be shown, a retro typographic placeholder is used instead.")+
  LI("公开可见不等于获得转载授权；不设封面覆盖率硬指标。","Public visibility is not reuse permission; there is no hard cover-coverage target.")+
  '</ul></section>'+
  H("三、重点复核项","3. Items under specific review")+
  '<ul>'+
  LI("SoundCloud 等第三方平台的嵌入须符合其平台条款；平台可加载或验证不等于本站取得录音授权，逐条嵌入与许可对应关系仍需复核。","Embeds on SoundCloud and similar platforms must comply with platform terms; an embeddable or verified player does not grant recording rights, and item-by-item embed/licence correspondence remains under review.")+
  LI("Freesound 预览文件、原始录音与许可须逐条对应（如 CC0 / CC BY 4.0 与署名要求）；只采用已核验条目，并标注创建者、来源与许可。","Freesound preview files, original recordings and licences (e.g. CC0 / CC BY 4.0 and attribution duties) must correspond item by item; only verified items are used, with creator, source and licence credited.")+
  LI("作品作曲许可（如 CC 标注）不等同于录音母带授权；馆藏或机构使用条款不等同于第三方流媒体授权。","Composition-level licences (such as CC notices) do not establish master-recording rights; institutional or collection terms do not establish third-party streaming permission.")+
  '</ul></section>'+
  H("四、权利反馈与纠错流程","4. Rights feedback and correction process")+
  '<p>'+tr("如您认为某项音频、封面、元数据或链接侵犯了您的权利，或发现事实错误，请填写下表生成本地反馈报告。本页不发送邮件、不上传数据、不自动提交；权利人联系邮箱与受理机构须由项目负责人确认后另行公布，本站不虚构联系方式。","If you believe an audio item, cover, metadata field or link infringes your rights, or if you find a factual error, complete the form below to generate a local feedback report. This page sends no email, uploads no data and submits nothing automatically; the contact address and receiving body must be confirmed by the site owner before publication and are not invented here.")+'</p>'+
  '<div class="rights-feedback"><div class="rights-form">'+
  '<label>'+tr("反馈类型","Category")+'<select id="rt-type"><option value="audio">'+tr("音频 / 播放权","Audio / playback rights")+'</option><option value="cover">'+tr("封面 / 图片","Cover / image")+'</option><option value="metadata">'+tr("元数据 / 事实错误","Metadata / factual error")+'</option><option value="link">'+tr("链接 / 失效档案","Link / broken archive")+'</option></select></label>'+
  '<label>'+tr("条目 ID 或链接","Record ID or URL")+'<input id="rt-target" placeholder="hp-a-... / https://..."></label>'+
  '<label>'+tr("权利主张或纠错说明","Claim or correction details")+'<textarea id="rt-claim" rows="4"></textarea></label>'+
  '<label>'+tr("证据链接（可选）","Evidence URL (optional)")+'<input id="rt-evidence" placeholder="https://..."></label>'+
  '<label>'+tr("署名与联系方式（可选，本地生成）","Attribution / contact (optional, local only)")+'<input id="rt-contact"></label>'+
  '<div class="toolbar"><button class="action" data-action="rights-copy">'+tr("复制反馈报告","Copy report")+'</button><button class="outline" data-action="rights-download">'+tr("下载反馈报告","Download report")+'</button><span id="rt-status" class="small" role="status"></span></div>'+
  '</div><div class="rights-preview"><span class="small">'+tr("生成的报告（仅保存在本地）","Generated report (local only)")+'</span><textarea id="rt-output" rows="12" readonly></textarea></div></div>'+
  '<p>'+tr("处理流程：登记反馈 → 核对原始来源与权利证据 → 对争议内容暂停展示或播放 → 记录处置结果 → 复核通过后恢复。自动化链接检测不替代人工版权审核。","Process: log the report → verify original sources and rights evidence → pause display or playback of disputed material → record the disposition → restore only after review. Automated link checks do not replace human rights review.")+'</p></section>';
}
document.addEventListener("input",e=>{if(["rt-type","rt-target","rt-claim","rt-evidence","rt-contact"].includes(e.target.id)){let o=document.getElementById("rt-output");if(o)o.value=rightsReport()}});
document.addEventListener("click",async e=>{let b=e.target.closest("button");if(!b||!b.dataset.action||!b.dataset.action.startsWith("rights-"))return;
 let o=document.getElementById("rt-output"),st=document.getElementById("rt-status");if(!o)return;o.value=rightsReport();
 if(b.dataset.action==="rights-copy"){try{await navigator.clipboard.writeText(o.value);st.textContent=tr("已复制到剪贴板；请通过负责人确认的渠道发送。","Copied; send it through the owner-confirmed channel.")}catch(_){o.select();st.textContent=tr("请手动复制下方报告。","Please copy the report below manually.")}}
 if(b.dataset.action==="rights-download"){let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([o.value],{type:"text/plain;charset=utf-8"}));a.download="hear-prison-rights-feedback.txt";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);st.textContent=tr("已下载报告。","Report downloaded.")}});

function render(){if(window.HPEngine)window.HPEngine.sync();document.documentElement.lang=lang==="zh"?"zh-CN":"en";$("#language").textContent=lang==="zh"?"EN":"中文";let labels={listen:tr("聆听","Listen"),archive:tr("档案馆","Archive"),topics:tr("声音故事","Sound Stories"),bookshelf:tr("书架","Bookshelf"),recordshelf:tr("唱片架","Record Shelf"),favorites:tr("我的收藏","Collection")+" "+favorites.size,studio:tr("研究工作台","Research desk")};document.querySelectorAll("nav button[data-page]").forEach(b=>{b.textContent=labels[b.dataset.page]||b.textContent;b.classList.toggle("active",b.dataset.page===page)});
let view=page==="bookshelf"?(shelfDetailId&&window.shelfBookPage?window.shelfBookPage(shelfDetailId):window.shelfListPage("book")):page==="recordshelf"?(shelfDetailId&&window.shelfAlbumPage?window.shelfAlbumPage(shelfDetailId):window.shelfListPage("album")):({listen,archive,topics,favorites:fav,studio,rights:rightsView}[page]||listen)();
$("#main").innerHTML=view;if(page==="listen"){drawMap();if(shelfDetailId)detail(shelfDetailId)}if(page==="archive")$("#search").addEventListener("keydown",e=>{if(e.key==="Enter"){query=e.target.value;render()}});const form=$("#home-search-form");if(form)form.addEventListener("submit",e=>{e.preventDefault();query=$("#home-search").value.trim();go("archive")});window.hpPlayerChanged=updatePlayerViews;}
function dl(name,obj){let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:"application/json"}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function ingest(){let msg=$("#importmsg");try{let data=JSON.parse($("#importtext").value), incoming=data.records;if(!Array.isArray(incoming)||!incoming.length||incoming.length>500)throw Error(tr("需要 1–500 条 records","Expected 1–500 records"));let ids=new Set(records().map(r=>r.id)), clean=incoming.map(r=>{if(!r||typeof r.id!=="string"||!r.id.trim()||ids.has(r.id)||!["recording","person","article","prison","project","release","research"].includes(r.type)||!r.title_zh&&!r.title_en||!urlOK(r.source_url)||!Array.isArray(r.country_ids)||!r.country_ids.every(x=>country(x))||!Array.isArray(r.category_ids)||!r.category_ids.every(x=>cat(x))||!(r.decade===null||Number.isInteger(r.decade)&&r.decade%10===0&&r.decade>=1800&&r.decade<=2030))throw Error(tr("记录字段、来源、ID 或地区/分类/年代无效","Invalid field, source, ID, country, category or decade")+": "+r?.id);ids.add(r.id);return {id:r.id,type:r.type,title_zh:String(r.title_zh||""),title_en:String(r.title_en||""),description_zh:String(r.description_zh||""),description_en:String(r.description_en||""),country_ids:r.country_ids,category_ids:r.category_ids,decade:r.decade,source_url:r.source_url,related_ids:Array.isArray(r.related_ids)?r.related_ids.filter(x=>typeof x==="string"):[],rights_status:"pending",editorial_status:"pending"}});imported.push(...clean);save("hp-import",imported);render();$("#importmsg").textContent=tr("已导入候选 ","Imported candidates: ")+clean.length}catch(e){msg.textContent=e.message;msg.style.color="#a65235"}}
document.addEventListener("click",e=>{let b=e.target.closest("button");if(!b)return;let d=b.dataset;if(b.id==="language"){lang=lang==="zh"?"en":"zh";save("hp-language",lang);render();return}if(d.region){region=d.region;save("hp-region",region);render();return}if(b.id==="reset"||b.id==="discover-reset"){Object.values(selected).forEach(s=>s.clear());query="";renderCap=20;render();return}if(b.id==="do-search"){query=$("#search").value.trim();renderCap=20;render();return}if(d.page){go(d.page);return}if(d.filter){let s=selected[d.filter];s.has(d.value)?s.delete(d.value):s.add(d.value);renderCap=20;render();return}if(d.type){archiveType=d.type;render();return}if(d.articleKind){articleKind=d.articleKind;render();return}if(d.articleTheme){articleTheme=d.articleTheme;render();return}if(d.action==="article-reset"){articleKind="all";articleTheme="all";render();return}if(d.action==="more-rows"){renderCap+=20;render();return}if(d.action==="clear-search"){query="";renderCap=20;render();return}if(d.action==="clear-all"){Object.values(selected).forEach(s=>s.clear());query="";renderCap=20;render();return}if(d.shelfGo){go(d.shelfGo);return}if(d.project){projectDetail(d.project);return}if(d.action==="lib-clear"){libraryFocus=null;render();return}if(["card-play","card-listen"].includes(d.action)){startPlayback(d.id);return}if(d.action==="card-tracks"){let r=get(d.id);if(!r){detail(d.id);return}discoveryCurrent=r.id;albumTrackDialog(r.id);return}if(d.action==="track-play"){startPlayback(d.id);return}if(["discover-prev","discover-next"].includes(d.action)){let list=discoverCandidates(records().filter(match).filter(r=>!libraryFocus||libraryFocus.ids.includes(r.id)));if(list.length){let i=list.findIndex(r=>r.id===discoveryCurrent);if(i<0)i=0;let next=list[(i+(d.action==="discover-prev"?-1:1)+list.length)%list.length];discoveryCurrent=next.id;current=inSitePlayable(next)?next.id:current;updatePlayerViews()}return}if(d.action==="discover-play"){startPlayback(discoveryCurrent||current);return}if(d.albumTracks){let old=$("dialog");if(old)old.remove();albumTrackDialog(d.albumTracks);return}if(d.detail){detail(d.detail);return}if(d.fav){favorites.has(d.fav)?favorites.delete(d.fav):favorites.add(d.fav);save("hp-favs",[...favorites]);let opened=$("dialog")?.open;render();if(opened)detail(d.fav);return}if(d.action==="template")dl("hear-prison-import-template.json",template);if(d.action==="export-db")dl("hear-prison-database.json",{...db,pending_imports:imported});if(d.action==="export-fav")dl("hear-prison-collection.json",{ids:[...favorites]});if(d.action==="import")ingest();if(d.action==="next"){if(window.HPEngine)window.HPEngine.step(1)}if(d.dock){if(window.HPEngine){if(d.dock==="toggle")window.HPEngine.toggle();else if(d.dock==="prev")window.HPEngine.step(-1);else if(d.dock==="next")window.HPEngine.step(1);else if(d.dock==="close")window.HPEngine.stop()}}if(d.action==="play"){if(window.HPEngine)window.HPEngine.toggle()}});
document.addEventListener("change",async e=>{if(e.target.id==="importfile"&&e.target.files[0])$("#importtext").value=await e.target.files[0].text()});
window.addEventListener("hashchange",()=>{let raw=String(location.hash||"").replace(/^#+/,"")||"listen";if(raw===hashOf())return;closeDialogs();applyHash(raw);render();let canon="#"+hashOf();if(location.hash!==canon)location.hash=canon});window.addEventListener("resize",()=>{if(page==="listen")drawMap()});if(window.shelfInitHandlers)window.shelfInitHandlers();
// Original hand-drafted schematic, not geographic boundary data.
const land=[
[[-168,66],[-153,71],[-135,61],[-126,50],[-124,39],[-114,30],[-106,23],[-97,19],[-86,21],[-83,11],[-77,8],[-82,18],[-90,29],[-81,25],[-80,34],[-65,46],[-58,52],[-76,60],[-91,63],[-100,72],[-124,72],[-144,69]],
[[-81,12],[-72,11],[-60,7],[-50,2],[-35,-6],[-39,-17],[-48,-27],[-53,-35],[-64,-55],[-73,-47],[-75,-30],[-80,-14]],
[[-53,61],[-62,74],[-47,82],[-21,79],[-22,67],[-39,59]],
[[-11,36],[-9,43],[-4,48],[5,53],[10,56],[17,58],[27,70],[36,68],[41,59],[29,48],[39,43],[45,39],[35,33],[26,36],[16,39],[9,44],[1,42]],
[[-17,36],[-5,37],[12,35],[25,32],[34,30],[43,11],[51,11],[43,-3],[39,-19],[28,-34],[18,-35],[11,-24],[7,-6],[-4,5],[-15,15]],
[[29,70],[55,73],[80,75],[101,73],[122,72],[145,69],[171,62],[180,61],[164,52],[150,48],[143,44],[136,35],[129,33],[120,22],[109,19],[103,9],[99,4],[97,17],[83,23],[79,8],[73,8],[66,23],[57,26],[52,17],[45,12],[39,22],[36,33],[45,40],[38,54]],
[[112,-11],[128,-13],[137,-17],[149,-20],[153,-29],[145,-39],[126,-34],[115,-35],[112,-23]],
[[95,5],[104,0],[114,-7],[122,-5],[130,-8],[140,-4],[149,-8],[144,-11],[131,-10],[118,-9],[106,-6]],
[[47,-13],[50,-17],[47,-26],[44,-22]],
[[138,45],[142,40],[140,34],[133,32],[136,37]],[[168,-35],[178,-39],[174,-46],[166,-45]], [[-8,58],[-2,58],[1,51],[-5,50]],
[[-180,-65],[-130,-70],[-80,-68],[-25,-71],[30,-68],[90,-70],[150,-65],[180,-65],[180,-70],[-180,-70]]
];
function drawMap(){let el=$("#map");if(!el)return;let w=el.clientWidth,h=el.clientHeight,dpr=Math.min(devicePixelRatio,2);el.width=w*dpr;el.height=h*dpr;let c=el.getContext("2d");c.scale(dpr,dpr);let x=a=>(a+180)/360*w,y=b=>(80-b)/150*h;c.fillStyle="#dbe4d3";c.fillRect(0,0,w,h);c.lineWidth=.65;c.strokeStyle="#b1c2a8";for(let a=-180;a<=180;a+=30){c.beginPath();c.moveTo(x(a),0);c.lineTo(x(a),h);c.stroke()}for(let b=-60;b<=80;b+=20){c.beginPath();c.moveTo(0,y(b));c.lineTo(w,y(b));c.stroke()}land.forEach((p,i)=>{c.beginPath();p.forEach(([a,b],n)=>n?c.lineTo(x(a),y(b)):c.moveTo(x(a),y(b)));c.closePath();c.fillStyle=["#e2cb9b","#d8b785","#dfd8b8","#ddcba2","#c4cba2","#ded3a6","#d8be8d","#d3c497"][i%8];c.fill();c.strokeStyle="#859071";c.lineWidth=1.1;c.stroke()});c.fillStyle="#82917f";c.font="italic "+Math.max(11,w/95)+"px Georgia";c.textAlign="center";[[-135,1,"PACIFIC"],[-35,22,"ATLANTIC"],[78,-28,"INDIAN OCEAN"],[165,4,"PACIFIC"]].forEach(([a,b,t])=>c.fillText(t,x(a),y(b)));c.strokeStyle="#afb59c";c.strokeRect(6,6,w-12,h-12)}
// V1.0: deterministic initial selection (no meaningless random pick on refresh).
const firstPlayable=()=>records().find(r=>inSitePlayable(r)&&playableSources(r).length)||records().find(inSitePlayable)||null;
current=firstPlayable()?.id||null;discoveryCurrent=null;
window.hpResolve=id=>get(id);window.hpTitle=r=>title(r);window.hpStage=r=>stageOf(r);
if(window.HPEngine)window.HPEngine.boot();
applyHash(location.hash.replace(/^#+/,"")||"listen");if(location.hash!=="#"+hashOf())location.hash="#"+hashOf();render();
function updatePlayerViews(){
 const st=window.HPEngine?.state;
 document.querySelectorAll(".player").forEach(el=>{
  el.dataset.playId=st?.id||"";
  el.dataset.playKind=st?.kind||"none";
  const t=el.querySelector(".player-controls [data-dock='toggle']");
  if(t)t.textContent=st?.kind==="native"&&st?.status==="playing"?"❚❚":"▶";
  const b=el.querySelector(".player-state-badge");
  if(b)b.textContent=(st?.kind==="official"&&st?.embed)?verifyBadge(st.embed):(st?.kind==="native"?tr("完整播放已验证","Full playback verified"):"");
 });
}
