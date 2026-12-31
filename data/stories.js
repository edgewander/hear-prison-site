// Adapted from the user's existing manuscripts for private editorial review.
// No lyrics, third-party illustrations or audio files are included.
(()=>{const db=window.SEED;
const story=(id,zh,en,descZh,descEn,countries,decade,cats,related,bodyZh,bodyEn,sources,original)=>({id,type:"article",title_zh:zh,title_en:en,description_zh:descZh,description_en:descEn,country_ids:countries,decade,category_ids:cats,related_ids:related,body_zh:bodyZh,body_en:bodyEn,story_sources:sources,original_manuscript:original,rights_status:"metadata",source_url:sources[0].url,editorial_status:"private_draft"});
db.entities.push(
story("story-work-songs","坎坎伐檀","The Rhythm of the Axe","从《诗经》到1966年的美国德州监狱，劳动的节奏为何会成为歌？","From the Book of Songs to a Texas prison in 1966: what turns the rhythm of labor into song?",["US","CN"],1960,["work","sound"],["e-ellis-film","r-early-1939","e-1939"],[
"1966年3月，皮特·西格、妻子托希、儿子丹尼尔与民俗学者布鲁斯·杰克逊来到得克萨斯州亨茨维尔的埃利斯监狱。他们记录的不是舞台表演，而是黑人囚犯在繁重劳动中唱出的号子。工具的起落、领唱和应和共同组成了声音。",
"这种声响很容易让人想到《诗经·伐檀》：坎坎伐檀兮，置之河之干兮。古诗中伐木的声音、河畔的景象，以及劳动者对不劳而获者的质问，与两千多年后的美国监狱劳动歌曲形成一种遥远的呼应。这是文化比较，而非两种传统存在直接传承的证据。",
"号子是一种音乐，也是一种劳动技术。结伴劳动时，声音可以让不同人的动作协调起来，也让疲惫与不满有了表达的途径。在强制劳动的环境下，同一个节奏却也可能服务于监工的纪律。音乐的美并不能消除劳动中的不自由。",
"西格一家意识到这种形式正在消失。随着机械化和监狱种族隔离制度的变化，传统劳动号子逐渐退出日常劳动。如今，影片保留下来的不只是歌声，更是一段肉身劳动、制度与音乐之间的关系。"
],[
"In March 1966, Pete Seeger, his wife Toshi, their son Daniel and folklorist Bruce Jackson visited the Ellis prison farm near Huntsville, Texas. Their film documents African American prisoners' work songs rather than a staged concert. The movements of tools, calls and responses formed a single soundscape.",
"The sound recalls an ancient Chinese poem, Cutting Sandalwood, in the Book of Songs. Its axe strokes by a river, and its questions about those who benefit without laboring, resonate with prison work songs from a vastly different time and place. This is a comparison, not evidence of a direct historical connection.",
"A work song is both music and a way of coordinating labor. It can express exhaustion and frustration, but in a coercive setting its rhythm can also enforce discipline. The beauty of the music cannot erase the absence of freedom.",
"The Seegers recognized that the tradition was disappearing. Mechanization and changes to segregation in prisons soon transformed the conditions in which these songs had flourished. Their film preserves a relationship between bodily labor, institutions and music."
],[{label:"Folkstreams · 1966纪录片",url:"https://www.folkstreams.net/films/afro-american-work-songs-in-a-texas-prison"},{label:"Bruce Jackson on Pete Seeger",url:"https://www.folkstreams.net/contexts/bruce-jackson-on-pete-seeger"}],"坎坎伐檀——从60年前的美国黑人民歌中追怀诗经"),
story("story-lomax","记录世界的人","The Man Who Recorded the World","艾伦·罗马克斯从美国监狱农场走向世界，追寻那些容易被遗忘的声音。","Alan Lomax journeyed from American prison farms to a world of voices at risk of being forgotten.",["US"],1930,["work","sound","blues"],["e-lomax","e-1939","r-early-1939"],[
"1933年，十八岁的艾伦·罗马克斯跟随父亲约翰进入美国南部，开始为国会图书馆采集民歌。监狱农场是他们的重要目的地：那里有商业唱片很少注意到的歌手与传统。父子在路易斯安那州安哥拉监狱记录了后来广为人知的音乐家 Lead Belly。",
"罗马克斯的工作并没有局限于美国。他在加勒比地区和欧洲采集民间音乐，以录音、影像和研究保存各种文化的声音。1977年，他成为旅行者号金唱片项目的音乐顾问，让不同地方的传统音乐成为人类向宇宙发出的问候的一部分。",
"需要区分的是，1939年南方录音之旅由约翰和鲁比·罗马克斯完成，并非艾伦亲自采集所有这些录音。帕奇曼监狱的砍伐号子就是其中一项可重新查阅的收藏。",
"声音档案并非不会说话的标本。每段录音曾有一个演唱者、一处地点、一个生活环境。今天的声音保存也必须面对采录关系、文化权益以及表演者的权利。"
],[
"In 1933, eighteen-year-old Alan Lomax joined his father John in the American South to collect folk music for the Library of Congress. Prison farms were important destinations, home to singers and traditions rarely represented on commercial records. At Louisiana's Angola penitentiary, the Lomaxes recorded Huddie Ledbetter, later widely known as Lead Belly.",
"Lomax's work extended beyond the United States. His recordings and research took him through the Caribbean and Europe. In 1977 he served as a music consultant to the Voyager Golden Record, helping different musical traditions become part of humanity's greeting to the cosmos.",
"The 1939 Southern States expedition was undertaken by John and Ruby Lomax, not Alan. A work-song recording from Parchman is one of its surviving archival items.",
"A sound archive preserves more than an object. Every recording had a performer, a place and a lived context. Preserving voices also brings questions of cultural equity, recording relationships and performers' rights."
],[{label:"Association for Cultural Equity · About Alan",url:"https://www.culturalequity.org/alan-lomax/about-alan"},{label:"Library of Congress · Lomax Collection",url:"https://www.loc.gov/collections/lomax/about-this-collection/"},{label:"1939 Recording Expedition",url:"https://www.loc.gov/collections/john-and-ruby-lomax/articles-and-essays/the-1939-recording-expedition/"}],"记录世界的人——音乐人类学家艾伦·洛马科斯"),
story("story-bbking","布鲁斯之王走进监狱","B.B. King Behind the Walls","1970年，B.B. King 在芝加哥库克县监狱举办了后来成为经典唱片的演出。","In 1970, B.B. King performed at Chicago's Cook County Jail; the recording became a celebrated live album.",["US"],1970,["blues"],["e-bbking","e-cook-album"],[
"1970年9月10日，布鲁斯音乐家 B.B. King 来到芝加哥库克县监狱。这里的听众没有机会像普通乐迷一样自由地来到音乐厅。音乐家则带着乐队和录音设备，将这次演出留在唱片中。",
"演出次年发行的《Live in Cook County Jail》成为他重要的现场专辑。唱片真正独特的地方不仅在于录音地点，也在于现场听众与音乐家之间的关系。开场的现场环境和听众反应，使这场布鲁斯音乐会与普通录音室作品有所不同。",
"这并不是一次孤立的公益演出。此后，King仍然关注监狱里的音乐演出和改革。与囚犯自己创作的劳动号子不同，这是一位监狱外的音乐家走进去，为无法走出高墙的人演奏。两种音乐都属于监狱声音文化的一部分。"
],[
"On September 10, 1970, blues musician B.B. King performed at Chicago's Cook County Jail. His audience could not simply leave the jail and travel to a concert hall. King and his band brought music to them, and the performance was recorded.",
"The following year's Live in Cook County Jail became one of his important live records. Its distinctive quality lies not only in the venue but in the relationship between the musicians and their listeners. The atmosphere and audience reactions distinguish the performance from a studio album.",
"This was not an isolated prison concert. King continued to take an interest in prison performance and reform. Unlike work songs created by prisoners themselves, this was a musician from outside the walls playing for people unable to leave them. Both belong in a history of prison sound."
],[{label:"Interference Archive · Live in Cook County Jail",url:"https://catalog.interferencearchive.org/index.php/Detail/objects/IA.ITM.002451"},{label:"uDiscover Music · Live in Cook County Jail",url:"https://www.udiscovermusic.com/stories/rediscover-live-in-cook-county-jail/"}],"B.B.KING"),
story("story-gio","黑土与寒冰","Black Earth and Ice","从科雷马到沃尔库塔，Gio Pika以当代说唱重新触碰古拉格的历史记忆。","From Kolyma to Vorkuta, Gio Pika's contemporary rap revisits the memory of the Gulag.",["RU"],2010,["rap","political"],["e-gio","r-gio-vorkuta","e-russia"],[
"俄罗斯说唱音乐人 Gio Pika 的创作与古拉格历史、劳改营生活以及犯罪亚文化密切相关。他的作品不是历史录音，而是当代音乐对过去的回望。科雷马与沃尔库塔不仅是歌词的地名，也是苏联强制劳动历史中的重要地点。",
"《沃尔库塔劳改营纪事》（Хроника Воркутлаг）收录于《Синие камни》。它将关于劳改营的历史叙述纳入现代说唱形式，让年轻的听众通过另一种声音媒介接触这段历史。",
"在这样的作品中，历史记录与艺术叙事必须分开。歌曲可以唤起对陌生地点和时代的兴趣，但不能代替档案或独立的历史研究。由于俄语俚语和历史语境复杂，本篇小样保留俄文曲名，不附未经授权或未经母语审校的完整歌词及译文。"
],[
"Russian-language rapper Gio Pika's work engages with the history of the Gulag, life in labor camps and criminal subculture. These are contemporary musical reflections, not historical recordings. Kolyma and Vorkuta evoke significant places in the history of Soviet forced labor.",
"Chronicle of Vorkutlag (Хроника Воркутлаг), included on Синие камни, brings a narrative of the labor camp into a modern rap setting. It offers younger listeners another way to encounter this past.",
"Artistic narrative and historical evidence need to remain distinct. A song can open a path toward unfamiliar places and periods, but it does not replace archival research. This sample retains the Russian track title and does not provide complete lyrics or an unverified translation."
],[{label:"发行方提供的曲目页面 · Хроника Воркутлаг",url:"https://www.youtube.com/watch?v=CHOznaCXZZ0"}],"黑土与寒冰：俄罗斯监狱说唱 Gio Pika 的古拉格囚徒之歌")
);
db.entities.push(
{id:"e-ellis-film",type:"project",title_zh:"1966年德州监狱劳动号子纪录片",title_en:"Afro-American Work Songs in a Texas Prison",country_ids:["US"],category_ids:["work","sound"],decade:1960,description_zh:"西格一家和布鲁斯·杰克逊在埃利斯监狱拍摄的纪录片。官方档案入口。",description_en:"A 1966 documentary by the Seegers and Bruce Jackson at Ellis prison farm.",source_url:"https://www.folkstreams.net/films/afro-american-work-songs-in-a-texas-prison",related_ids:["story-work-songs"],rights_status:"external"},
{id:"e-bbking",type:"person",title_zh:"B.B. King",title_en:"B.B. King",country_ids:["US"],category_ids:["blues"],decade:1970,description_zh:"布鲁斯音乐家；库克县监狱现场演出。",description_en:"Blues musician known in prison-music history for his Cook County Jail concert.",source_url:"https://www.udiscovermusic.com/stories/rediscover-live-in-cook-county-jail/",related_ids:["story-bbking","e-cook-album"],rights_status:"metadata"},
{id:"e-cook-album",type:"release",title_zh:"Live in Cook County Jail",title_en:"Live in Cook County Jail",country_ids:["US"],category_ids:["blues"],decade:1970,description_zh:"1970年9月10日录制，1971年发行。唱片馆藏记录。",description_en:"Recorded September 10, 1970; released in 1971. Archival album record.",source_url:"https://catalog.interferencearchive.org/index.php/Detail/objects/IA.ITM.002451",related_ids:["story-bbking","e-bbking"],rights_status:"metadata"},
{id:"e-gio",type:"person",title_zh:"Gio Pika（Гио Пика）",title_en:"Gio Pika (Гио Пика)",country_ids:["RU"],category_ids:["rap"],decade:2010,description_zh:"当代俄语说唱音乐人，关联古拉格历史的作品。",description_en:"Contemporary Russian-language rapper whose works engage with Gulag history.",source_url:"https://www.youtube.com/watch?v=CHOznaCXZZ0",related_ids:["story-gio","r-gio-vorkuta"],rights_status:"metadata"}
);
db.works.push({id:"w-gio-vorkuta",title_original:"Хроника Воркутлаг",title_zh:"沃尔库塔劳改营纪事",title_en:"Chronicle of Vorkutlag",language:"ru",composition_date:null,category_ids:["rap"],relation_to_prison:"当代说唱与古拉格历史",sources:["https://www.youtube.com/watch?v=CHOznaCXZZ0"]});
db.recordings.push({id:"r-gio-vorkuta",work_id:"w-gio-vorkuta",performers:["Гио Пика"],recording_date:null,release_date:"2017",country_ids:["RU"],category_ids:["rap"],prison_ids:[],release_ids:[],source_ids:["src-gio-vorkuta"],title_zh:"Хроника Воркутлаг",title_en:"Хроника Воркутлаг",description_zh:"发行方提供的曲目页面标注2017年发行，录音年代待核；仅外链，不在本站播放。",description_en:"Distributor metadata lists a 2017 release; recording date unverified. External link only.",type:"recording",decade:2010,editorial_status:"pending",rights_status:"external",source_url:"https://www.youtube.com/watch?v=CHOznaCXZZ0",related_ids:["story-gio","e-gio"]});
db.sources.push({id:"src-gio-vorkuta",recording_id:"r-gio-vorkuta",provider:"YouTube · ZVONKO digital",url:"https://www.youtube.com/watch?v=CHOznaCXZZ0",rights_holder:null,rights_evidence_url:"https://www.youtube.com/watch?v=CHOznaCXZZ0",rights_status:"pending",territory:[],expiry:null,allowed_use:["external_link"],verified_at:"2026-12-31"});
const early=db.recordings.find(r=>r.id==="r-early-1939");early.recording_date="1939-05-23";early.description_zh="1939年5月23日，帕奇曼监狱第10营地；国会图书馆记载演唱者不详，为砍伐号子。全球播放许可待确认。";early.description_en="May 23, 1939, Parchman Camp #10. LOC identifies unnamed performers and an axe-cutting song. Worldwide rights pending.";early.related_ids.push("story-work-songs","story-lomax");
db.entities.find(r=>r.id==="e-lomax").related_ids.push("story-lomax");
db.entities.find(r=>r.id==="e-1939").source_url="https://www.loc.gov/collections/john-and-ruby-lomax/";
})();
