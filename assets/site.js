const WEEK_FILES = Array.from({length:14}, (_,i) => `content/weeks/${String(i+1).padStart(2,'0')}.md`);
const GUEST_FILES = ['ohishi','alesha','seetha','albert','ishizaki','usuba'].map(id => `content/guests/${id}.md`);
const storeKey = 'reitaku-engineering-language';
let language = (() => { try { return localStorage.getItem(storeKey) || 'en'; } catch { return 'en'; } })();
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');
menuButton?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
function markCurrentPage() {
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.site-nav a').forEach(a => {
    if (a.getAttribute('href') === current) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}
markCurrentPage();
const languageButton = document.createElement('button');
languageButton.className = 'language-toggle';
languageButton.type = 'button';
nav.append(languageButton);
let originalTitle = document.title;
function translateStatic() {
  document.documentElement.lang = language;
  document.querySelectorAll('[data-ja]').forEach(el => {
    if (!el.dataset.en) el.dataset.en = el.innerHTML;
    el.innerHTML = language === 'ja' ? el.dataset.ja : el.dataset.en;
  });
  document.title = language === 'ja' ? originalTitle.replace('Home','ホーム').replace('Agenda','授業予定').replace('Guest speakers','ゲスト講師').replace('Reaction papers','リアクションペーパー').replace('Group project','グループ課題').replace('Resources','資料') : originalTitle;
  languageButton.textContent = language === 'ja' ? 'EN' : 'JP';
  languageButton.setAttribute('aria-label', language === 'ja' ? 'Switch to English' : '日本語に切り替える');
}
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function parseContent(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error('Missing Markdown front matter');
  const meta = {};
  match[1].split(/\r?\n/).forEach(line => {
    const idx = line.indexOf(':');
    if (idx > -1) meta[line.slice(0,idx).trim()] = line.slice(idx+1).trim();
  });
  const sections = {};
  match[2].split(/^## /m).slice(1).forEach(block => {
    const idx = block.indexOf('\n');
    sections[block.slice(0,idx).trim()] = block.slice(idx+1).trim();
  });
  return {...meta, sections};
}
async function getFiles(files) {
  return Promise.all(files.map(async file => {
    const response = await fetch(file, {cache:'no-cache'});
    if (!response.ok) throw new Error(`${file} (${response.status})`);
    return parseContent(await response.text());
  }));
}
const localized = (item,field) => item[language === 'ja' ? `${field}_ja` : field] || item[field] || '';
function dateLabel(value, options={month:'short',day:'numeric',year:'numeric'}) {
  return new Intl.DateTimeFormat(language === 'ja' ? 'ja-JP' : 'en-US', {...options,timeZone:'Asia/Tokyo'}).format(new Date(`${value}T00:00:00+09:00`));
}
function inlineMarkdown(value) {
  return escapeHtml(value).replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_,name,url) => `<a href="${url}" target="_blank" rel="noopener">${name} ↗</a>`).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
}
function sectionHtml(value) {
  if (!value) return '';
  return value.split('\n').filter(Boolean).map(line => line.startsWith('- ') ? `<p class="resource-item">${inlineMarkdown(line.slice(2))}</p>` : `<p>${inlineMarkdown(line)}</p>`).join('');
}
const QUESTIONS_URL = 'https://script.google.com/macros/s/AKfycbz7kuUplBbrLkwNnpCSfE_fH3Ua1PL3rd3Ml84l4-oc13gfjQmDaCY1OF4AkGNyiwEF/exec?lecture=engineer';
const COMPUTER_SCIENCE_MAP_TERMS = [
  ['Computational complexity','計算複雑性',22.2,10.5],
  ['NP-complete','NP完全',18,16],
  ['BQP','BQP（量子計算の複雑性クラス）',17,23],
  ['P','P（多項式時間）',17,27],
  ['Information theory','情報理論',37.7,12],
  ['Coding theory','符号理論',39,20],
  ['Cryptography','暗号理論',49.3,10.5],
  ['Monitor','モニター',57,13],
  ['GPU','GPU（画像処理装置）',54,19],
  ['SSD','SSD（半導体記憶装置）',60,17],
  ['Hardware','ハードウェア',69,15],
  ['RAM','RAM（主記憶装置）',60,22],
  ['CPU','CPU（中央処理装置）',55,25],
  ['Motherboard','マザーボード',60,28],
  ['Data structures','データ構造',68,25],
  ['Scheduling','スケジューリング',81,11.6],
  ['Scheduler','スケジューラ',79,19],
  ['Multiprocessing','マルチプロセッシング',79,25],
  ['Computer architecture','コンピュータ・アーキテクチャ',97.7,11.6],
  ['Central processing unit','中央処理装置',87,17],
  ['Control unit','制御装置',87,19],
  ['Arithmetic logic unit','算術論理装置',87,22],
  ['Memory unit','記憶装置',87,25],
  ['Theoretical computer science','理論計算機科学',50.6,26],
  ['Computability theory','計算可能性理論',39.6,29.5],
  ['Turing machine','チューリングマシン',57.7,30.4],
  ['Computer engineering','コンピュータ工学',90.3,28],
  ['Algorithms','アルゴリズム',15.4,35.5],
  ['Logic','論理学',22.5,33],
  ['Graph theory','グラフ理論',23.2,45],
  ['Computational geometry','計算幾何学',30,45],
  ['Automata theory','オートマトン理論',37,45.5],
  ['Quantum computation','量子計算',45,45],
  ['And more','その他',54,45],
  ['Formal methods','形式手法',64,37],
  ['Parallel programming','並列プログラミング',60,44],
  ['Software and programming languages','ソフトウェアとプログラミング言語',93.2,32.3],
  ['Web apps','ウェブアプリ',92,35],
  ['Browser','ブラウザー',90,37],
  ['Applications (software)','アプリケーションソフト',89,39],
  ['BIOS','BIOS（基本入出力システム）',85,42],
  ['Silicon','シリコン',83,44],
  ['Compilers','コンパイラ',90.5,41],
  ['Software engineering','ソフトウェア工学',74.8,47.3],
  ['Operating systems','オペレーティングシステム',85,47.5],
  ['Networking','ネットワーク',93,47],
  ['Data management','データ管理',90,44],
  ['Analysis of algorithms','アルゴリズム解析',9,54],
  ['Algorithmic complexity','アルゴリズムの計算量',16,54],
  ['Machine learning','機械学習',16,58.5],
  ['Optimisation','最適化',29.3,56.5],
  ['Boolean satisfiability','ブール充足可能性問題',47,56.1],
  ['Supercomputing','スーパーコンピューティング',60,58.3],
  ['Computer graphics','コンピュータグラフィックス',73,61],
  ['Performance','性能',89,55],
  ['Artificial intelligence','人工知能',32,69],
  ['Robotics','ロボット工学',40,70],
  ['Computer vision','コンピュータビジョン',15,72],
  ['Find the humans','人を探そう',15,75],
  ['Image processing','画像処理',16.4,96],
  ['Natural language processing','自然言語処理',36,84.1],
  ['Chatbots','チャットボット',26,87],
  ['Knowledge representation','知識表現',43,96],
  ['Applications','応用分野',58,77.5],
  ['Telepresence','テレプレゼンス',49,84],
  ['Virtual reality','仮想現実',73,79],
  ['Augmented reality','拡張現実',66,83],
  ['Human-computer interaction','ヒューマン・コンピュータ・インタラクション',78,84],
  ['Simulation','シミュレーション',85.5,79.7],
  ['Computational science','計算科学',90,63],
  ['Hacking','ハッキング',90,65],
  ['Internet of things','モノのインターネット',87,96],
  ['Big data','ビッグデータ',89,80]
];
function computerScienceMapTermsHtml() {
  return COMPUTER_SCIENCE_MAP_TERMS.map(([english,japanese,x,y]) => `<button class="map-term" style="--x:${x}%;--y:${y}%" data-map-term="${english}" data-map-ja="${japanese}"><span>${english}</span><span lang="ja">${japanese}</span></button>`).join('');
}
function weekOneMaterialsHtml() {
  const ja = language === 'ja';
  return `<section class="week-one-materials" aria-labelledby="week-one-materials-title">
    <div class="week-one-topline"><div><p class="section-label">${ja ? '第1回 · イントロダクション' : 'WEEK 01 · INTRODUCTION'}</p><h3 id="week-one-materials-title">${ja ? 'エンジニアを考える' : 'What engineers do'}</h3></div>
      <a class="question-cta" href="${QUESTIONS_URL}" target="_blank" rel="noopener"><span>${ja ? '質問がありますか？' : 'Have a question?'}</span><strong>${ja ? '授業への質問を送る' : 'Ask a question about this class'} <b aria-hidden="true">↗</b></strong><small>${ja ? '質問フォームを新しいタブで開く' : 'Open the student question form'}</small></a>
    </div>
    <div class="week-one-material-grid">
      <section class="week-one-slide-panel" aria-label="${ja ? '第1回のプレゼンテーション' : 'Week 1 presentations'}">
        <div class="map-tabs presentation-tabs" id="week-one-presentation-tabs" role="tablist" aria-label="${ja ? 'プレゼンテーションを選ぶ' : 'Choose a presentation'}"><button id="presentation-tab-course" type="button" role="tab" aria-selected="true" aria-controls="presentation-panel-course" tabindex="0">Koshee's story</button><button id="presentation-tab-yoh" type="button" role="tab" aria-selected="false" aria-controls="presentation-panel-yoh" tabindex="-1">Yoh's Journey</button></div>
        <div class="presentation-tab-panel" id="presentation-panel-course" role="tabpanel" aria-labelledby="presentation-tab-course"><div class="material-heading presentation-panel-heading"><p>${ja ? '麗澤流エンジニア 第1回 · 57枚' : 'Reitaku Engineering · 57 slides'}</p><a href="viewer.html">${ja ? 'PDFビューアを開く →' : 'Open PDF viewer →'}</a></div>
          <div class="week-one-slideshow" data-slideshow data-slide-dir="assets/week01/slides-2026" data-slide-total="57" data-slide-label="${ja ? '授業イントロ' : 'Course introduction'}" role="group" aria-label="${ja ? '授業イントロのスライド' : 'Course introduction slides'}" tabindex="0"><div class="slide-stage"><img data-slide-image src="assets/week01/slides-2026/slide-01.jpg" alt="${ja ? '授業イントロ 1 / 57' : 'Course introduction 1 of 57'}"></div><div class="slide-toolbar"><button type="button" data-slide-step="-1" aria-label="${ja ? '前のスライド' : 'Previous slide'}">←</button><output data-slide-count aria-live="polite">1 / 57</output><button type="button" data-slide-step="1" aria-label="${ja ? '次のスライド' : 'Next slide'}">→</button></div></div>
        </div>
        <div class="presentation-tab-panel" id="presentation-panel-yoh" role="tabpanel" aria-labelledby="presentation-tab-yoh" hidden><div class="material-heading presentation-panel-heading"><p>${ja ? 'Yohのエンジニア・ストーリー · 10枚' : 'Yoh’s engineering story · 10 slides'}</p><a href="viewer.html?deck=yoh">${ja ? 'PDFビューアを開く →' : 'Open PDF viewer →'}</a></div>
          <div class="week-one-slideshow" data-slideshow data-slide-dir="assets/week01/slides" data-slide-total="10" data-slide-label="${ja ? 'Yohのプレゼン' : 'Yoh’s presentation'}" role="group" aria-label="${ja ? 'Yohのプレゼンテーション' : 'Yoh’s presentation slides'}" tabindex="0"><div class="slide-stage"><img data-slide-image src="assets/week01/slides/slide-01.jpg" alt="${ja ? 'Yohのプレゼン 1 / 10' : 'Yoh’s presentation 1 of 10'}"><a class="slide-atlas-link" data-atlas-link href="https://yohman.github.io/26-2-Global-Engineer/atlas.html" target="_blank" rel="noopener"><span>${ja ? 'Yohのエンジニアとしての歩み' : 'Yoh’s engineering story'}</span><strong>Atlas Journey ↗</strong></a></div><div class="slide-toolbar"><button type="button" data-slide-step="-1" aria-label="${ja ? '前のスライド' : 'Previous slide'}">←</button><output data-slide-count aria-live="polite">1 / 10</output><button type="button" data-slide-step="1" aria-label="${ja ? '次のスライド' : 'Next slide'}">→</button></div></div>
        </div>
      </section>
      <section class="engineer-map-panel" aria-label="${ja ? '第1回のマップ' : 'Week 1 maps'}">
        <div class="map-tabs" id="week-one-map-tabs" role="tablist" aria-label="${ja ? '地図を選ぶ' : 'Choose a map'}"><button id="map-tab-engineering" type="button" role="tab" aria-selected="true" aria-controls="map-panel-engineering" tabindex="0">${ja ? '工学マップ' : 'Engineering'}</button><button id="map-tab-computer-science" type="button" role="tab" aria-selected="false" aria-controls="map-panel-computer-science" tabindex="-1">${ja ? 'コンピュータサイエンス' : 'Computer Science'}</button></div>
        <div class="map-tab-panel" id="map-panel-engineering" role="tabpanel" aria-labelledby="map-tab-engineering">
        <div class="engineer-map-viewer" id="engineer-map-viewer" style="--map-ratio:2183 / 1643;--map-width-at-height:132.87vh;--map-height-at-width:75.27vw" tabindex="0" role="application" aria-label="${ja ? 'Engineer Map。クリックして全画面表示。全画面ではドラッグとスクロールで地図を操作できます。' : 'Engineer Map. Click to open fullscreen; then drag and scroll to explore.'}" data-map-viewer>
          <div class="map-canvas"><img class="engineer-map-image" src="assets/week01/engineer-map.png" alt="A map showing the fields and connections within engineering" draggable="false"><div class="map-hotspots" aria-label="${ja ? '日本語訳のある分野名' : 'Engineering fields with Japanese translations'}">
            <button class="map-term" style="--x:14%;--y:5%" data-map-term="Civil engineering" data-map-ja="土木工学"><span>Civil engineering</span><span lang="ja">土木工学</span></button>
            <button class="map-term" style="--x:30%;--y:8%" data-map-term="Geological engineering" data-map-ja="地質工学"><span>Geological engineering</span><span lang="ja">地質工学</span></button>
            <button class="map-term" style="--x:50%;--y:13%" data-map-term="Fluid mechanics" data-map-ja="流体力学"><span>Fluid mechanics</span><span lang="ja">流体力学</span></button>
            <button class="map-term" style="--x:78%;--y:4%" data-map-term="Satellites" data-map-ja="人工衛星"><span>Satellites</span><span lang="ja">人工衛星</span></button>
            <button class="map-term" style="--x:85%;--y:10%" data-map-term="Aerodynamics" data-map-ja="空気力学"><span>Aerodynamics</span><span lang="ja">空気力学</span></button>
            <button class="map-term" style="--x:90%;--y:2.2%" data-map-term="Aerospace engineering" data-map-ja="航空宇宙工学"><span>Aerospace engineering</span><span lang="ja">航空宇宙工学</span></button>
            <button class="map-term" style="--x:65.8%;--y:15%" data-map-term="Marine engineering" data-map-ja="海洋工学"><span>Marine engineering</span><span lang="ja">海洋工学</span></button>
            <button class="map-term" style="--x:73%;--y:15%" data-map-term="Naval engineering" data-map-ja="造船工学"><span>Naval engineering</span><span lang="ja">造船工学</span></button>
            <button class="map-term" style="--x:9.8%;--y:29%" data-map-term="Structural engineering" data-map-ja="構造工学"><span>Structural engineering</span><span lang="ja">構造工学</span></button>
            <button class="map-term" style="--x:22.2%;--y:36%" data-map-term="Architectural engineering" data-map-ja="建築工学"><span>Architectural engineering</span><span lang="ja">建築工学</span></button>
            <button class="map-term" style="--x:30.2%;--y:36%" data-map-term="Agricultural engineering" data-map-ja="農業工学"><span>Agricultural engineering</span><span lang="ja">農業工学</span></button>
            <button class="map-term" style="--x:73.1%;--y:34%" data-map-term="Materials engineering" data-map-ja="材料工学"><span>Materials engineering</span><span lang="ja">材料工学</span></button>
            <button class="map-term" style="--x:89.6%;--y:34%" data-map-term="Audio engineering" data-map-ja="音響工学"><span>Audio engineering</span><span lang="ja">音響工学</span></button>
            <button class="map-term" style="--x:27.7%;--y:53%" data-map-term="Environmental engineering" data-map-ja="環境工学"><span>Environmental engineering</span><span lang="ja">環境工学</span></button>
            <button class="map-term" style="--x:14.8%;--y:50%" data-map-term="Nuclear engineering" data-map-ja="原子力工学"><span>Nuclear engineering</span><span lang="ja">原子力工学</span></button>
            <button class="map-term" style="--x:54.8%;--y:47%" data-map-term="Manufacturing engineering" data-map-ja="生産工学"><span>Manufacturing engineering</span><span lang="ja">生産工学</span></button>
            <button class="map-term" style="--x:76%;--y:53%" data-map-term="Automotive engineering" data-map-ja="自動車工学"><span>Automotive engineering</span><span lang="ja">自動車工学</span></button>
            <button class="map-term" style="--x:62.5%;--y:58%" data-map-term="Robotics and mechatronics" data-map-ja="ロボット工学・メカトロニクス"><span>Robotics and mechatronics</span><span lang="ja">ロボット工学・メカトロニクス</span></button>
            <button class="map-term" style="--x:49.5%;--y:61%" data-map-term="Industrial engineering" data-map-ja="産業工学"><span>Industrial engineering</span><span lang="ja">産業工学</span></button>
            <button class="map-term" style="--x:67.5%;--y:53%" data-map-term="Mechanical engineering" data-map-ja="機械工学"><span>Mechanical engineering</span><span lang="ja">機械工学</span></button>
            <button class="map-term" style="--x:95.1%;--y:52.8%" data-map-term="Electrical engineering" data-map-ja="電気工学"><span>Electrical engineering</span><span lang="ja">電気工学</span></button>
            <button class="map-term" style="--x:14.4%;--y:63%" data-map-term="Power and energy systems" data-map-ja="電力・エネルギーシステム"><span>Power and energy systems</span><span lang="ja">電力・エネルギーシステム</span></button>
            <button class="map-term" style="--x:12.9%;--y:82%" data-map-term="Chemical engineering" data-map-ja="化学工学"><span>Chemical engineering</span><span lang="ja">化学工学</span></button>
            <button class="map-term" style="--x:46.9%;--y:80%" data-map-term="Biomedical engineering" data-map-ja="生体医工学"><span>Biomedical engineering</span><span lang="ja">生体医工学</span></button>
            <button class="map-term" style="--x:79.2%;--y:76%" data-map-term="Photonics" data-map-ja="フォトニクス・光工学"><span>Photonics</span><span lang="ja">フォトニクス・光工学</span></button>
            <button class="map-term" style="--x:92.3%;--y:83%" data-map-term="Computer engineering" data-map-ja="コンピュータ工学"><span>Computer engineering</span><span lang="ja">コンピュータ工学</span></button>
            <button class="map-term" style="--x:82.5%;--y:90%" data-map-term="Software engineering" data-map-ja="ソフトウェア工学"><span>Software engineering</span><span lang="ja">ソフトウェア工学</span></button>
            <button class="map-term" style="--x:80%;--y:92%" data-map-term="Network engineering" data-map-ja="ネットワーク工学"><span>Network engineering</span><span lang="ja">ネットワーク工学</span></button>
            <button class="map-term" style="--x:89.3%;--y:91%" data-map-term="Data engineering" data-map-ja="データ工学"><span>Data engineering</span><span lang="ja">データ工学</span></button>
            <button class="map-term" style="--x:52%;--y:95%" data-map-term="Bio-engineering" data-map-ja="生物工学"><span>Bio-engineering</span><span lang="ja">生物工学</span></button>
          </div></div>
          <p class="map-viewer-instruction">${ja ? '丸印にカーソルを合わせると日本語訳' : 'Hover a marker for the Japanese translation'}</p><span class="map-open-cue" aria-hidden="true">${ja ? 'クリックして全画面 ↗' : 'Click to open fullscreen ↗'}</span><div class="map-viewer-toolbar" aria-label="${ja ? '地図の操作' : 'Map controls'}"><button type="button" data-map-action="out" aria-label="${ja ? '縮小' : 'Zoom out'}">−</button><output data-map-zoom aria-live="polite">100%</output><button type="button" data-map-action="in" aria-label="${ja ? '拡大' : 'Zoom in'}">+</button><button type="button" data-map-action="reset">${ja ? 'リセット' : 'Reset'}</button><button type="button" data-map-action="fullscreen" aria-pressed="false">${ja ? '全画面' : 'Fullscreen'}</button></div>
        </div><p class="map-viewer-hint">${ja ? 'クリックして全画面表示 · 全画面では丸印にカーソルを合わせると日本語訳' : 'Click the map for fullscreen · In fullscreen, hover a marker for its Japanese translation'}</p><p class="map-original-link"><a href="assets/week01/engineer-map.png" target="_blank" rel="noopener">${ja ? 'Engineer Mapの原寸画像 ↗' : 'Open the original Engineer Map ↗'}</a></p>
        </div>
        <div class="map-tab-panel" id="map-panel-computer-science" role="tabpanel" aria-labelledby="map-tab-computer-science" hidden>
          <div class="engineer-map-viewer" id="computer-science-map-viewer" style="--map-ratio:3840 / 2704;--map-width-at-height:142.01vh;--map-height-at-width:70.42vw" tabindex="0" role="application" aria-label="${ja ? 'コンピュータサイエンスの地図。クリックして全画面表示。全画面ではドラッグとスクロールで操作できます。' : 'Map of Computer Science. Click to open fullscreen; then drag and scroll to explore.'}" data-map-viewer>
            <div class="map-canvas"><img class="engineer-map-image" src="assets/week01/computer-science-map.png" alt="Map of Computer Science by Dominic Walliman" draggable="false"><div class="map-hotspots" aria-label="${ja ? 'コンピュータサイエンスの用語と日本語訳' : 'Computer science terms with Japanese translations'}">${computerScienceMapTermsHtml()}</div></div>
            <p class="map-viewer-instruction">${ja ? '丸印にカーソルを合わせると日本語訳' : 'Hover a marker for the Japanese translation'}</p><span class="map-open-cue" aria-hidden="true">${ja ? 'クリックして全画面 ↗' : 'Click to open fullscreen ↗'}</span><div class="map-viewer-toolbar" aria-label="${ja ? '地図の操作' : 'Map controls'}"><button type="button" data-map-action="out" aria-label="${ja ? '縮小' : 'Zoom out'}">−</button><output data-map-zoom aria-live="polite">100%</output><button type="button" data-map-action="in" aria-label="${ja ? '拡大' : 'Zoom in'}">+</button><button type="button" data-map-action="reset">${ja ? 'リセット' : 'Reset'}</button><button type="button" data-map-action="fullscreen" aria-pressed="false">${ja ? '全画面' : 'Fullscreen'}</button></div>
          </div><p class="map-viewer-hint">${ja ? 'クリックして全画面表示 · 全画面では丸印にカーソルを合わせると日本語訳' : 'Click the map for fullscreen · In fullscreen, hover a marker for its Japanese translation'}</p><p class="map-original-link"><a href="assets/week01/computer-science-map.png" target="_blank" rel="noopener">${ja ? 'Computer Science Mapの原寸画像 ↗' : 'Open the original Computer Science map ↗'}</a> · Dominic Walliman, 2017</p>
        </div>
      </section>
    </div>
  </section>`;
}
function initEngineerMapViewers() {
  document.querySelectorAll('[data-map-viewer]:not([data-ready])').forEach(viewer => {
    viewer.dataset.ready = 'true';
    viewer.querySelectorAll('[data-map-term]').forEach(term => term.setAttribute('aria-label', `${term.dataset.mapTerm}: ${term.dataset.mapJa}`));
    const image = viewer.querySelector('.engineer-map-image');
    const canvas = viewer.querySelector('.map-canvas');
    const output = viewer.querySelector('[data-map-zoom]');
    const state = {scale:1, x:0, y:0, pointer:null, startX:0, startY:0, originX:0, originY:0};
    const isFullscreen = () => document.fullscreenElement === viewer || viewer.classList.contains('is-fullscreen-fallback');
    const paint = () => {
      canvas.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) scale(${state.scale})`;
      output.value = `${Math.round(state.scale * 100)}%`;
      output.textContent = output.value;
    };
    const zoomAt = (factor, px = viewer.clientWidth / 2, py = viewer.clientHeight / 2) => {
      const previous = state.scale;
      state.scale = Math.max(1, Math.min(8, previous * factor));
      const ratio = state.scale / previous;
      state.x = px - viewer.clientWidth / 2 - (px - viewer.clientWidth / 2 - state.x) * ratio;
      state.y = py - viewer.clientHeight / 2 - (py - viewer.clientHeight / 2 - state.y) * ratio;
      if (state.scale === 1) { state.x = 0; state.y = 0; }
      paint();
    };
    viewer.querySelectorAll('[data-map-action]').forEach(button => button.addEventListener('click', () => {
      if (button.dataset.mapAction === 'in') zoomAt(1.2);
      else if (button.dataset.mapAction === 'out') zoomAt(1 / 1.2);
      else { state.scale = 1; state.x = 0; state.y = 0; paint(); }
    }));
    viewer.addEventListener('wheel', event => {
      if (!isFullscreen()) return;
      event.preventDefault();
      const rect = viewer.getBoundingClientRect();
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewer.clientHeight : 1);
      const factor = Math.exp(-Math.max(-160, Math.min(160, pixels)) * .001);
      zoomAt(factor, event.clientX - rect.left, event.clientY - rect.top);
    }, {passive:false});
    viewer.addEventListener('pointerdown', event => {
      if (!isFullscreen()) return;
      if (event.target.closest('.map-viewer-toolbar, .map-term')) return;
      state.pointer = event.pointerId; state.startX = event.clientX; state.startY = event.clientY; state.originX = state.x; state.originY = state.y;
      viewer.setPointerCapture(event.pointerId); viewer.classList.add('is-dragging');
    });
    viewer.addEventListener('pointermove', event => {
      if (state.pointer !== event.pointerId) return;
      state.x = state.originX + event.clientX - state.startX; state.y = state.originY + event.clientY - state.startY; paint();
    });
    const stopDrag = event => { if (state.pointer !== event.pointerId) return; state.pointer = null; viewer.classList.remove('is-dragging'); };
    viewer.addEventListener('pointerup', stopDrag); viewer.addEventListener('pointercancel', stopDrag);
    viewer.addEventListener('keydown', event => {
      if (!isFullscreen()) {
        if (event.target === viewer && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); openFullscreen(); }
        return;
      }
      if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomAt(1.25); }
      else if (event.key === '-') { event.preventDefault(); zoomAt(1 / 1.25); }
      else if (event.key === '0') { event.preventDefault(); state.scale = 1; state.x = 0; state.y = 0; paint(); }
    });
    const fullscreenButton = viewer.querySelector('[data-map-action="fullscreen"]');
    const setFullscreenState = () => {
      const active = isFullscreen();
      fullscreenButton.setAttribute('aria-pressed', String(active));
      fullscreenButton.textContent = active ? (language === 'ja' ? '全画面を終了' : 'Exit fullscreen') : (language === 'ja' ? '全画面' : 'Fullscreen');
      if (!active) { state.scale = 1; state.x = 0; state.y = 0; paint(); }
    };
    const openFullscreen = async () => {
      if (viewer.requestFullscreen) {
        try { await viewer.requestFullscreen(); }
        catch { viewer.classList.add('is-fullscreen-fallback'); document.body.classList.add('map-fullscreen-open'); }
      } else { viewer.classList.add('is-fullscreen-fallback'); document.body.classList.add('map-fullscreen-open'); }
      setFullscreenState();
    };
    viewer.addEventListener('click', event => {
      if (!isFullscreen() && event.target.closest('.map-canvas')) openFullscreen();
    });
    fullscreenButton.addEventListener('click', async () => {
      if (isFullscreen()) {
        if (document.fullscreenElement) await document.exitFullscreen();
        else { viewer.classList.remove('is-fullscreen-fallback'); document.body.classList.remove('map-fullscreen-open'); }
      } else await openFullscreen();
      setFullscreenState();
    });
    viewer.addEventListener('keydown', event => {
      if (event.key === 'Escape' && viewer.classList.contains('is-fullscreen-fallback')) {
        viewer.classList.remove('is-fullscreen-fallback');
        document.body.classList.remove('map-fullscreen-open');
        setFullscreenState();
      }
    });
    document.addEventListener('fullscreenchange', setFullscreenState);
    paint();
  });
  document.querySelectorAll('[data-slideshow]:not([data-ready])').forEach(slideshow => {
    slideshow.dataset.ready = 'true';
    const image = slideshow.querySelector('[data-slide-image]');
    const count = slideshow.querySelector('[data-slide-count]');
    const buttons = [...slideshow.querySelectorAll('[data-slide-step]')];
    const total = Number(slideshow.dataset.slideTotal);
    const directory = slideshow.dataset.slideDir;
    const atlasLink = slideshow.querySelector('[data-atlas-link]');
    let current = 1;
    const show = page => {
      current = Math.max(1, Math.min(total, page));
      image.src = `${directory}/slide-${String(current).padStart(2,'0')}.jpg`;
      image.alt = `${slideshow.dataset.slideLabel} ${current} / ${total}`;
      count.value = `${current} / ${total}`; count.textContent = count.value;
      buttons[0].disabled = current === 1; buttons[1].disabled = current === total;
      if (atlasLink) atlasLink.hidden = current !== 1;
    };
    buttons.forEach(button => button.addEventListener('click', () => show(current + Number(button.dataset.slideStep))));
    slideshow.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
      else if (event.key === 'Home') { event.preventDefault(); show(1); }
      else if (event.key === 'End') { event.preventDefault(); show(total); }
    });
    show(current);
  });
}
function initWeekOneTabs(tablistId) {
  const tabs = [...document.querySelectorAll(`#${tablistId} [role="tab"]`)];
  if (!tabs.length) return;
  const activate = index => tabs.forEach((tab, i) => {
    const selected = i === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  });
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activate(next);
      tabs[next].focus();
    });
  });
}
let weeks = [], guests = [];
const agendaOpenState = new Map();
function weekTwoFilmHtml(summary) {
  return `<div class="week-two-feature"><div class="week-two-video"><iframe src="https://www.youtube-nocookie.com/embed/an7R_mK09Rg" title="The Pen and the Voice · ${language === 'ja' ? '予告編' : 'preview'}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><p class="week-two-video-caption"><strong>The Pen and the Voice · ${language === 'ja' ? '予告編' : 'Preview'}</strong><a href="https://www.youtube.com/watch?v=an7R_mK09Rg" target="_blank" rel="noopener">${language === 'ja' ? 'YouTubeで見る ↗' : 'Watch on YouTube ↗'}</a></p><p class="week-two-summary">${escapeHtml(summary)}</p></div>`;
}
function weekTwoFilmLinksHtml() {
  const ja = language === 'ja';
  const links = [
    {href: 'https://www.youtube.com/watch?v=H2yp74qe0gc', label: ja ? '「いのちの未来」PV' : 'Future of Life pavilion video'},
    {href: 'https://reitaku-lab.github.io/mirai/', label: ja ? '「私たちの未来」' : 'Mirai project'},
    {href: 'https://reitaku-lab.github.io/mirai/gallery/', label: ja ? '石黒浩 写真ギャラリー' : 'Ishiguro photo gallery'}
  ];
  return `<nav class="week-two-film-links" aria-label="${ja ? '映画の関連リンク' : 'Film-related links'}"><p class="section-label">${ja ? '関連リンク' : 'Related links'}</p><div>${links.map(link => `<a href="${link.href}" target="_blank" rel="noopener">${link.label} ↗</a>`).join('')}</div></nav>`;
}
function weekTwoFilmDiscussionHtml(week, summary) {
  const ja = language === 'ja';
  const discussion = week.sections[ja ? 'Discussion JP' : 'Discussion'];
  return `<section class="week-two-part" aria-labelledby="week-two-film-title"><div class="agenda-section-heading"><p class="section-label">${ja ? '映画と討論' : 'FILM & DISCUSSION'}</p><h3 id="week-two-film-title">${ja ? '映画鑑賞とグループ討論' : 'Film and group discussion'}</h3></div>${weekTwoFilmHtml(summary)}${weekTwoFilmLinksHtml()}${discussion ? `<div class="week-two-discussion"><h4>${ja ? 'グループ討論' : 'Group discussion'}</h4>${sectionHtml(discussion)}</div>` : ''}</section>`;
}
function weekTwoReportHtml() {
  const ja = language === 'ja';
  return `<section class="week-two-report" aria-labelledby="week-two-report-title"><a href="assets/week02/engineer-voices-week1-report.html" target="_blank" rel="noopener"><div><p class="section-label">${ja ? '導入 · 第1回レポート' : 'OPENING · WEEK 01 REPORTS'}</p><h3 id="week-two-report-title">${ja ? '95人のエンジニア像' : '95 Views of Engineering'}</h3><p>${ja ? '第1回レポートから見える、学生のエンジニア像を探ります。' : 'Explore how students described their future as engineers in the first report.'}</p><strong>${ja ? '分析ページを開く ↗' : 'Explore the report ↗'}</strong></div><span aria-hidden="true">95</span></a></section>`;
}
function weekFourReportsHtml() {
  const ja = language === 'ja';
  const reports = [
    {week: '02', count: '92', title: ja ? '92人の50年後' : '92 Visions of Life 50 Years From Now', description: ja ? '第2回レポートの全体分析' : 'Analysis of the second student report', href: 'assets/week04/week02-92-futures-report.html'},
    {week: '03', count: '72', title: ja ? '72人が人に残したいもの' : 'What 72 Students Want to Leave to Humans', description: ja ? '第3回レポートの全体分析' : 'Analysis of the third student report', href: 'assets/week04/week03-72-human-report.html'}
  ];
  return `<section class="week-four-reports" aria-labelledby="week-four-reports-title"><div class="agenda-section-heading"><p class="section-label">${ja ? '第4回 · 授業のはじめに' : 'WEEK 04 · START HERE'}</p><h3 id="week-four-reports-title">${ja ? 'これまでのレポート' : 'Student report analyses'}</h3></div><div class="week-four-report-grid">${reports.map(report => `<a class="week-four-report" href="${report.href}" target="_blank" rel="noopener"><span class="section-label">${ja ? '第' + Number(report.week) + '回レポート' : 'WEEK ' + report.week + ' REPORT'}</span><strong>${report.title}</strong><span class="week-four-report-description">${report.description}</span><span class="week-four-report-action">${ja ? '分析ページを開く' : 'Explore the report'} ↗</span></a>`).join('')}</div></section>`;
}
function weekFourMaterialsHtml() {
  const ja = language === 'ja';
  const materials = [
    {type: ja ? '講義スライド · 37枚' : 'PRESENTATION · 37 SLIDES', title: ja ? '爆速プロトタイプ構築術' : 'Rapid Prototyping with Google AI Studio', description: ja ? 'Google AI StudioでVibe Codingを始めるためのプレゼンテーション。' : 'Presentation on building a working prototype with Google AI Studio.', href: 'viewer.html?deck=studio', image: 'assets/week02/ai-studio-cover.jpg', action: ja ? 'スライドを開く →' : 'Open slides →'},
    {type: ja ? '参考教材 · 241ページ' : 'REFERENCE TEXT · 241 PAGES', title: ja ? 'Vibe Codingからはじめるアプリ開発の教科書' : 'Vibe Coding: App Development Textbook', description: ja ? 'AIで作る試作品から、人が使えるアプリへ。' : 'From a first AI-assisted prototype to an app people can use.', href: 'viewer.html?deck=vibe', image: 'assets/week02/vibe-coding-cover.jpg', action: ja ? '教科書を開く →' : 'Open textbook →'}
  ];
  return `<section class="vibe-materials" aria-labelledby="week-four-materials-title"><div class="agenda-section-heading"><p class="section-label">${ja ? '第4回 · 講義資料' : 'WEEK 04 · MATERIALS'}</p><h3 id="week-four-materials-title">Vibe Coding</h3></div><div class="vibe-materials-grid">${materials.map(material => `<article class="vibe-material"><div class="vibe-material-cover"><img src="${material.image}" alt="" loading="lazy"></div><div class="vibe-material-body"><p class="section-label">${material.type}</p><h4>${material.title}</h4><p>${material.description}</p><a href="${material.href}">${material.action}</a></div></article>`).join('')}</div></section>`;
}
function weekFiveGalleryHtml() {
  const ja = language === 'ja';
  return `<a class="week-five-gallery" href="week04-gallery.html"><img src="assets/week04/gallery-cover.jpg?v=20261029114643" alt="" loading="lazy"><span><span class="section-label">${ja ? '第4回のアプリ制作' : 'WEEK 04 · APP PROTOTYPES'}</span><strong>${ja ? '学生の試作品を見る' : 'Explore student prototypes'}</strong><span class="week-five-gallery-description">${ja ? '制作したアプリの画面と、提出されたリンクを一覧で見られます。' : 'Browse app previews and the prototype links students submitted.'}</span><span class="week-five-gallery-action">${ja ? 'ギャラリーを開く' : 'Open the gallery'} →</span></span></a>`;
}
function coffeeSignupHtml(week) {
  if (!week.coffee_signup_url) return '';
  return `
    <aside class="agenda-coffee" lang="ja" aria-labelledby="coffee-signup-title">
      <span class="agenda-coffee-icon" aria-hidden="true">☕︎</span>
      <h3 id="coffee-signup-title">石崎さんとコーヒー</h3>
      <p class="agenda-coffee-time"><time datetime="${escapeHtml(week.date)}">11月26日（木）</time>・5限<br>Yohの研究室（407号室）</p>
      <p>授業のあと、石崎さんとコーヒーを飲みながら話しませんか。</p>
      <p><strong>定員は学生10名。</strong>すでにYohに参加希望を伝えた方も含め、参加希望者は全員お申し込みください。定員を超えた場合は、先週希望を伝えた方の枠を確保し、残りの枠は抽選で決めます。</p>
      <a class="agenda-coffee-action" href="coffee.html">参加を申し込む <span aria-hidden="true">→</span></a>
      <p class="agenda-coffee-note">麗澤大学のGoogleアカウントが必要です。回答は学生同士には公開されません。</p>
    </aside>`;
}
function guestReportsHtml(week) {
  const ja = language === 'ja';
  const reports = [
    {week: '05', title: ja ? '72人の紙とペン' : '72 Reflections on Paper and Pen', description: ja ? 'アリーシャさんの講義への感想と質問' : 'Feedback and questions from Alesha’s guest session', href: 'assets/week07/week05-72-paper-and-pen-report.html?v=20261119'},
    {week: '06', title: ja ? '64人のお金じゃない成功' : '64 Reflections on Success Beyond Money', description: ja ? 'シータラム博士の講義への感想と質問' : 'Feedback and questions from Seetha Ram’s guest session', href: 'assets/week07/week06-64-success-beyond-money-report.html?v=20261119'}
  ].filter(report => !week || Number(report.week) === Number(week));
  return `<section class="week-four-reports" aria-labelledby="guest-reports-${week || 'all'}-title"><div class="agenda-section-heading"><p class="section-label">${ja ? 'ゲスト講義の振り返り' : 'GUEST SESSION FEEDBACK'}</p><h3 id="guest-reports-${week || 'all'}-title">${ja ? 'みんなの感想と質問' : 'Student reflections and questions'}</h3></div><div${week ? '' : ' class="week-four-report-grid"'}>${reports.map(report => `<a class="week-four-report" href="${report.href}" target="_blank" rel="noopener noreferrer"><span class="section-label">${ja ? '第' + Number(report.week) + '回レポート' : 'WEEK ' + report.week + ' REPORT'}</span><strong>${report.title}</strong><span class="week-four-report-description">${report.description}</span><span class="week-four-report-action">${ja ? 'フィードバックを読む' : 'Read the feedback'} ↗</span></a>`).join('')}</div></section>`;
}
function weekDocumentHtml(week, previewQuery = '') {
  const documents = {
    3: {deck: 'oishi', cover: 'assets/week03/oishi-2026-10-13-cover.jpg', pages: 69, title: {en: 'Technology for Survival and Better Living', ja: '生存のための技術、よりよく生きるための技術'}, description: {en: 'Koshi Ohishi’s presentation on AI, medicine, health, and well-being.', ja: '大石晃嗣先生によるAI・医療・健康・ウェルビーイングの講義資料。'}},
    7: {deck: 'sdgs', cover: 'assets/week07/sdgs-prototyping-cover.jpg', pages: 27, title: {en: 'Rapid Prototyping 2: Build with the SDGs', ja: '爆速プロトタイプ構築術2 — SDGsからテーマを決めて、1つ作る'}, description: {en: 'Choose an SDG, define one person’s problem, and build and test a working prototype with AI.', ja: 'SDGsの目標から、ひとりの困りごとへ。テーマ選びからAIとの試作、触ってもらうところまでの講義スライド。'}, label: {en: 'MAIN PRESENTATION', ja: 'メイン講義資料'}},
    11: {deck: 'group-work', cover: 'assets/week11/slides/slide-01.jpg', pages: 31, title: {en: 'From individual prototypes to a shared project', ja: 'ひとりの試作を、チームの未来へ。'}, description: {en: 'Review the prototypes, find your group, and see how the next three group-work sessions fit together.', ja: '作品を振り返り、グループと最初に話す問いを確認し、これから3回の進め方を見ていきます。'}, label: {en: 'SLIDES BY KOSHEE', ja: '講義スライド制作：Koshee'}}
  };
  const document = documents[Number(week)];
  if (!document) return '';
  const ja = language === 'ja';
  const href = `viewer.html?deck=${document.deck}${previewQuery}`;
  const title = document.title[language];
  return `<section class="agenda-document-card" aria-label="${ja ? '授業資料' : 'Course material'}"><a class="agenda-document-cover" href="${href}" aria-label="${escapeHtml(title)}"><img src="${document.cover}" alt="" loading="lazy"></a><div><p class="section-label">${document.label?.[language] || (ja ? '大石先生のプレゼンテーション' : 'OISHI’S PRESENTATION')} · ${document.pages} ${ja ? (Number(week) === 2 ? 'ページ' : '枚') : (Number(week) === 2 ? 'pages' : 'slides')}</p><h3>${escapeHtml(title)}</h3><p>${escapeHtml(document.description[language])}</p><a class="agenda-document-open" href="${href}">${ja ? 'PDFビューアで開く →' : 'Open in PDF viewer →'}</a></div></section>`;
}
function weekElevenMaterialsHtml(planning) {
  const ja = language === 'ja';
  const previewQuery = planning ? '?p' : '';
  const resources = [
    {
      path: 'prototype-catalogue.html',
      title: ja ? '90のプロトタイプ図鑑' : 'Catalogue of 90 prototypes',
      description: ja ? 'SDGsをテーマにした試作品の画面と、提出カードの分析を見られます。' : 'Browse the SDG prototypes and explore the analysis of the submitted prototype cards.'
    },
    {
      path: 'groups.html',
      title: ja ? 'グループ分け案（18グループ）' : '18 proposed groups',
      description: ja ? '作品番号で自分のグループを探し、メンバーの作品と最初に話す問いを確認しましょう。' : 'Find your group by prototype number and see the question you’ll discuss first.'
    }
  ];
  const localPreview = planning && ['localhost', '127.0.0.1'].includes(location.hostname);
  return `${weekDocumentHtml(11, planning ? '&p' : '')}
    <section class="week-four-reports" aria-label="${ja ? 'グループワーク資料' : 'Group work materials'}">
      <div class="week-four-report-grid">${resources.map(resource => `
        <a class="week-four-report" href="assets/week11/${resource.path}${previewQuery}" target="_blank" rel="noopener">
          <strong>${resource.title}</strong>
          <span class="week-four-report-description">${resource.description}</span>
          <span class="week-four-report-action">${ja ? '開く' : 'Open'} ↗</span>
        </a>`).join('')}</div>
      ${localPreview ? `<div class="detail-block"><h3>${ja ? '教員用の原本' : 'Instructor original'}</h3>
        <p><a href="admin/week11/group-work-original.pptx">${ja ? '講義スライド' : 'Lecture slides'} (.pptx)</a></p></div>` : ''}
    </section>`;
}
function renderHome() {
  const target = document.querySelector('#next-class'); if (!target) return;
  const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const next = weeks.find(w => w.date >= today) || weeks.at(-1);
  if (!next) return;
  const title = localized(next,'title');
  target.innerHTML = `<div><p class="kicker">${language === 'ja' ? '第' + next.week + '回 · ' : 'Week ' + next.week + ' · '}${escapeHtml(dateLabel(next.date))}</p><h2>${escapeHtml(title)}</h2><p>${escapeHtml(localized(next,'overview') || (language === 'ja' ? '詳細は後日案内します。' : 'Details forthcoming.'))}</p></div><a class="button button-light" href="agenda.html${workshopWeeks.includes(next.week) ? '?week=' : '#week-'}${escapeHtml(next.week)}">${language === 'ja' ? '授業予定を開く' : 'Open this week'}</a>`;
}
let agendaReleaseTimer;
const agendaSectionTitles = {
  Plan: {en: 'Class agenda', ja: '授業の流れ'},
  Activity: {en: 'Activity: choose → discuss → build → try', ja: '実習：選ぶ → 話す → 作る → 見せる'},
  Submission: {en: 'Submit your prototype card', ja: '提出：プロトタイプ・カード'},
  Discussion: {en: 'Group discussion', ja: 'グループ討論'},
  Outcome: {en: 'What to finish in class', ja: '授業内の成果物'},
  Format: {en: 'Presentation formats', ja: '発表形式'},
  Preparation: {en: 'Before next class', ja: '次回までに'},
  'After class': {en: 'After class', ja: '授業後'},
  Reaction: {en: 'Reflection', ja: '振り返り'},
  Materials: {en: 'Materials', ja: '資料'},
  Resources: {en: 'Background resource', ja: '参考資料'}
};
function agendaDetailsHtml(week) {
  return Object.entries(agendaSectionTitles).map(([key, title]) => {
    if (Number(week.week) === 2 && key === 'Discussion') return '';
    const section = week.sections[language === 'ja' && key !== 'Resources' ? `${key} JP` : key];
    if (!section) return '';
    const timeline = key === 'Plan' && Number(week.week) === 11;
    const content = ['Plan', 'Presentation'].includes(key)
      ? `<ol class="agenda-steps${timeline ? ' agenda-steps--timeline' : ''}"${timeline ? ' role="list"' : ''}>${section.split('\n').filter(Boolean).map(step => `<li>${inlineMarkdown(step.replace(/^- /, ''))}</li>`).join('')}</ol>`
      : sectionHtml(section);
    return `<div class="detail-block"><h3>${title[language]}</h3>${content}</div>`;
  }).join('');
}
// Weeks 12–14 use the same two-column reading order in the agenda and direct links.
const workshopTabs = new Map();
const workshopWeeks = ['12', '13', '14'];
function workshopNav(current, planning) {
  const ja = language === 'ja';
  const labels = ja ? ['つくる', '試し合う', '発表する'] : ['Build', 'Test', 'Pitch'];
  return `<nav class="workshop-nav" aria-label="${ja ? 'グループ課題' : 'Group project'}">
    <a href="agenda.html${planning ? '?p' : ''}">← ${ja ? '授業予定' : 'Agenda'}</a>
    ${workshopWeeks.map((id,i) => `<a href="agenda.html?week=${id}${planning ? '&amp;p' : ''}" ${current === id ? 'aria-current="page"' : ''}><b>${id}</b> ${labels[i]}</a>`).join('')}
  </nav>`;
}

function workshopReports(ja) {
  const reports = [
    ['08', '82人の地図に載らないもの', 'What maps leave out · 82 voices', 'このアプリが見落としているのは誰？', 'Who does our app overlook?'],
    ['09', '78人の「もしも」の想像力', 'Imagining “what if” · 78 voices', '止まったら誰が一番困る？', 'Who is most affected if it stops working?'],
    ['10', '81人の選べる道', 'Paths we can choose · 81 voices', '一か所だけ変えるなら、どこ？', 'Which single change would help most?']
  ];
  return `<h4>${ja ? 'レポート分析' : 'Guest lecture reports'}</h4>
    <div class="report-links">${reports.map(([id,title,en,question,prompt]) =>
      `<a href="assets/week12/report-${id}.html" target="_blank" rel="noopener noreferrer">
        <span>${id}</span><div><strong>${ja ? title : en}</strong><small>${ja ? question : prompt}</small></div><i aria-hidden="true">↗</i>
      </a>`).join('')}</div>`;
}

function workshopGroups(week, ja) {
  const islands = week === '13';
  const groups = islands ? [[1,5,9,13,17],[2,6,10,14,18],[3,7,11,15],[4,8,12,16]]
    : [[1,9,4,11,2,15,7,17,13],[10,3,12,5,14,8,16,6,18]];
  return `<h4>${islands ? (ja ? '島分け案' : 'Proposed islands') : (ja ? '発表順の案' : 'Proposed pitch order')}</h4>
    <div class="workshop-groups ${islands ? 'islands' : 'rounds'}">
    ${groups.map((row,i) => `<div>
      <strong>${islands ? (ja ? '島 ' : 'Island ') + (i+1) : (ja ? ['前半','後半'] : ['First half','Second half'])[i]}</strong>
      <ol>${row.map(id => `<li>G${String(id).padStart(2,'0')}</li>`).join('')}</ol>
    </div>`).join('')}</div>
    <a class="workshop-sheet" href="viewer.html?deck=week${week}&amp;page=14">
      ${islands ? (ja ? 'フィードバックカード' : 'Feedback card') : (ja ? '聞き手メモシート' : 'Audience note sheet')} <span aria-hidden="true">→</span>
    </a>`;
}

function workshopGuide(week, ja) {
  if (week === '12') return '';
  const islands = week === '13';
  const steps = islands
    ? (ja ? ['紹介','操作','感想','交代'] : ['Introduce','Try','Respond','Switch'])
    : (ja ? ['困りごと','2036年','デモ','愛と変化','締め'] : ['Problem','2036','Demo','Inclusion','Next step']);
  const times = islands ? (ja ? ['2分','3分','4〜6分','1分'] : ['2 min','3 min','4–6 min','1 min']) : ['0:00','0:30','1:00','2:15','→ 3:00'];
  const title = islands ? (ja ? '1グループの持ち時間' : 'Time per team') : (ja ? '3分ピッチの構成例' : 'A three-minute pitch');
  const note = islands
    ? (ja ? '島1・2は10分、島3・4は感想を2分延ばして12分。「いいね」「もっと」「もしも」「愛のチェック」の4つの視点で伝えます。' : 'Islands 1–2 take 10 minutes. Islands 3–4 take 12, with two extra minutes for feedback. Use “I like”, “I wish”, “What if” and “Who might be left out?”')
    : (ja ? '第13回の声を受けて何を変えたか、誰を取りこぼさないための工夫かを伝え、次の一歩で締めます。' : 'Explain what you changed after peer feedback and who that helps. Close with one next step.');
  return `<div class="workshop-guide"><h4>${title}</h4>
    <ol>${steps.map((step,i) => `<li><b>${times[i]}</b>${step}</li>`).join('')}</ol><p>${note}</p></div>`;
}

function workshopHtml(w) {
  const ja = language === 'ja';
  const week = w.week;
  const id = 'workshop-' + week;
  const slides = week === '12' ? 18 : 14;
  const rows = key => w.sections[key + (ja ? ' JP' : '')].split('\n').filter(Boolean)
    .map(line => line.replace(/^- /, '').split(' | ').map(escapeHtml));
  const plan = rows('Plan');
  const prep = rows('Preparation');
  const index = Number(week) - 12;
  const prepLabel = (ja ? ['1月7日までに','1月14日までに','個人レポート'] : ['Before Jan 7','Before Jan 14','Individual report'])[index];
  const prepTitle = (ja ? ['見せ合いの準備','3分ピッチの準備','エンジニアとしての未来をデザインする']
    : ['Ready for peer testing','Ready for the pitch','Designing your future as an engineer'])[index];
  const selected = workshopTabs.get(week) || 0;
  const labels = [ja ? '授業中' : 'In class', prepLabel];
  const panels = [
    `<div class="workshop-layout">
      <div class="workshop-materials">
        <div class="workshop-sources">
        <a class="workshop-deck" href="viewer.html?deck=week${week}">
          <img src="assets/week${week}/slides/slide-01.jpg" width="1920" height="1080" alt="">
          <span><strong>${ja ? '講義スライドを開く' : 'Open lecture slides'}</strong><small>Koshee · ${slides}${ja ? '枚' : ' slides'}</small><i aria-hidden="true">→</i></span>
        </a>
        ${week === '13' ? `<a class="workshop-sheet workshop-map" href="assets/week13/classroom.html" target="_blank" rel="noopener">
          <span><strong>${ja ? '教室マップ・ペア発表' : 'Classroom map & pair practice'}</strong>
          <small>${ja ? '座席と発表相手を確認　5分 × 4ターン' : 'Find your seat and partners · 4 × 5 min'}</small></span>
          <i aria-hidden="true">↗</i>
        </a>` : ''}
        </div>
        ${week === '12' ? workshopReports(ja) : workshopGroups(week, ja)}
      </div>
      <div class="workshop-plan">
        <div class="workshop-plan-head"><h3>${ja ? '授業の流れ' : 'Class agenda'}</h3><small>${ja ? '100分の目安' : 'Suggested · 100 min'}</small></div>
        <ol class="workshop-timeline">${plan.map(([time,title,detail]) => `<li>
          <time datetime="${time}">${time}</time>
          <div><h4>${title}</h4><p>${detail}</p></div>
        </li>`).join('')}</ol>
        <div class="workshop-end">16:40 <span>${ja ? '終了' : 'End'}</span></div>
        ${workshopGuide(week,ja)}
      </div>
    </div>`,
    `<div class="workshop-prep">
      <div><h3>${prepTitle}</h3><a href="viewer.html?deck=week${week}&amp;page=${week === '12' ? 17 : 11}">${ja ? '関連スライドを見る' : 'View the related slide'} →</a></div>
      <ol>${prep.map(([title,detail]) => `<li><h4>${title}</h4><p>${detail}</p></li>`).join('')}</ol>
    </div>`
  ];
  return `<div class="workshop" data-workshop="${week}">
    <div role="tablist" aria-label="${escapeHtml(localized(w,'title'))}">${labels.map((label,i) => `<button type="button" role="tab" id="${id}-tab-${i}" aria-selected="${selected === i}" aria-controls="${id}-panel-${i}" tabindex="${selected === i ? 0 : -1}">${label}</button>`).join('')}</div>
    ${panels.map((panel,i) => `<div role="tabpanel" id="${id}-panel-${i}" aria-labelledby="${id}-tab-${i}" ${selected === i ? '' : 'hidden'}>${panel}</div>`).join('')}
  </div>`;
}

function initWorkshopTabs(workshop) {
  const tabs = [...workshop.querySelectorAll('[role="tab"]')];
  function select(index) {
    workshopTabs.set(workshop.dataset.workshop, index);
    tabs.forEach((tab,i) => {
      tab.tabIndex = index === i ? 0 : -1;
      tab.setAttribute('aria-selected', String(index === i));
      document.getElementById(tab.getAttribute('aria-controls')).hidden = index !== i;
    });
    tabs[index].focus({preventScroll:true});
  }
  tabs.forEach((tab,i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      select(e.key === 'Home' ? 0 : e.key === 'End' ? 1 : 1-i);
    });
  });
}

function renderAgenda() {
  clearTimeout(agendaReleaseTimer);
  const target = document.querySelector('#agenda-list'); if (!target) return;
  const parameters = new URLSearchParams(location.search);
  const planning = parameters.has('p') || parameters.has('planning');
  const now = Date.now();
  const nextRelease = Math.min(...weeks.map(week => Date.parse(week.release_at)).filter(release => release > now));
  if (!planning && Number.isFinite(nextRelease)) {
    agendaReleaseTimer = setTimeout(renderAgenda, Math.min(nextRelease - now, 2147483647));
  }
  const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const linkedWeek = location.hash.match(/^#week-(\d+)$/)?.[1];
  const ja = language === 'ja';
  const weekIndex = `<nav class="agenda-week-index" aria-label="${ja ? '各週へ移動' : 'Jump to a week'}">${weeks.map(w => `<a href="#week-${escapeHtml(w.week)}" data-week="${escapeHtml(w.week)}" aria-label="${ja ? '第' + String(w.week).padStart(2,'0') + '回' : 'Week ' + String(w.week).padStart(2,'0')} · ${escapeHtml(dateLabel(w.date))}"><span>${ja ? '第' : 'WEEK '}${String(w.week).padStart(2,'0')}${ja ? '回' : ''}</span><strong>${escapeHtml(dateLabel(w.date,{month:'short',day:'numeric'}))}</strong></a>`).join('')}</nav>`;
  const focusWeek = workshopWeeks.includes(parameters.get('week')) ? parameters.get('week') : null;
  target.closest('main').classList.toggle('workshop-focus', !!focusWeek);
  const visibleWeeks = focusWeek ? weeks.filter(w => w.week === focusWeek) : weeks;
  target.innerHTML = (focusWeek ? workshopNav(focusWeek, planning) : weekIndex) + visibleWeeks.map(w => {
    const locked = !planning && Date.parse(w.release_at) > now;
    const guest = guests.find(g => g.id === w.guest_id);
    const speaker = guest ? `<a href="guests.html#${escapeHtml(guest.id)}">${language === 'ja' ? 'ゲスト：' : 'Guest: '}${escapeHtml(localized(guest,'name'))} ↗</a>` : '';
    const guestPhoto = guest?.image ? `<a class="agenda-guest-photo" href="guests.html#${escapeHtml(guest.id)}" aria-label="${escapeHtml(localized(guest,'name'))}"><img src="content/guests/${encodeURIComponent(guest.image)}" alt="" loading="lazy"></a>` : '';
    const summary = localized(w,'overview') || (language === 'ja' ? '詳細は後日案内します。' : 'Details forthcoming.');
    const isOpen = !locked && (!!focusWeek || (agendaOpenState.get(w.week) ?? (Number(w.week) === 1 || planning || w.date <= today || String(w.week) === linkedWeek)));
    const weekLabel = `${ja ? '第' : 'Week '}${String(w.week).padStart(2,'0')}${ja ? '回' : ''}`;
    const toggleLabel = isOpen ? (ja ? '閉じる' : 'Collapse') : (ja ? '開く' : 'Expand');
    const bodyId = `week-${escapeHtml(w.week)}-body`;
    const releaseTime = locked ? new Intl.DateTimeFormat(ja ? 'ja-JP' : 'en-GB', {
      timeZone: 'Asia/Tokyo', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).format(new Date(w.release_at)) : '';
    const toggle = focusWeek && !locked ? '' : locked
      ? `<time class="agenda-release" datetime="${escapeHtml(w.release_at)}">${ja ? `${releaseTime} 公開` : `Opens ${releaseTime} JST`}</time>`
      : `<button class="agenda-toggle" type="button" data-week="${escapeHtml(w.week)}" aria-controls="${bodyId}" aria-expanded="${isOpen}" aria-label="${toggleLabel} ${weekLabel}"><span class="agenda-toggle-label">${toggleLabel}</span><span class="agenda-toggle-symbol" aria-hidden="true">${isOpen ? '−' : '+'}</span></button>`;
    const heading = `<article class="agenda-week" id="week-${escapeHtml(w.week)}"><div class="agenda-week-heading"><div class="agenda-week-number"><span class="week-number">${String(w.week).padStart(2,'0')}</span><p class="week-date">${escapeHtml(dateLabel(w.date,{month:'short',day:'numeric'}))}</p></div><div class="agenda-week-title"><p>${ja ? '木曜日 · 4限' : 'Thursday · Period 4'} · ${escapeHtml(dateLabel(w.date))}</p><h2>${escapeHtml(localized(w,'title'))}</h2></div>${toggle}</div>`;
    if (locked) return `${heading}</article>`;
    const week = Number(w.week);
    if (workshopWeeks.includes(w.week)) {
      return `${heading}<div class="agenda-week-body" id="${bodyId}" ${isOpen ? '' : 'hidden'}>${workshopHtml(w)}</div></article>`;
    }
    const details = agendaDetailsHtml(w);
    const lecture = week === 11
      ? `<div class="agenda-content agenda-content--timeline">${details}<a class="agenda-submission-link" href="week11-submission.html">${ja ? 'UNIPA個人提出の案内' : 'Individual UNIPA submission'} <span aria-hidden="true">→</span></a><p class="agenda-instructor">${ja ? '担当：Yoh　資料制作：Koshee' : 'Led by Yoh · Materials by Koshee'}</p></div>`
      : `<div class="agenda-content"><p class="agenda-overview">${escapeHtml(summary)}</p>${details}</div>`;
    const coffeeSignup = coffeeSignupHtml(w);
    const lectureContent = coffeeSignup
      ? `<div class="agenda-lecture-layout">${coffeeSignup}${lecture}</div>`
      : lecture;
    const materials = week === 2 ? weekTwoReportHtml() + weekTwoFilmDiscussionHtml(w, summary)
      : week === 4 ? weekFourReportsHtml() + weekFourMaterialsHtml()
      : week === 5 ? guestReportsHtml(5) + weekFiveGalleryHtml()
      : week === 6 ? guestReportsHtml(6)
      : week === 7 ? guestReportsHtml() + weekDocumentHtml(w.week)
      : week === 11 ? weekElevenMaterialsHtml(planning)
      : weekDocumentHtml(w.week);
    const bodyContent = week === 11 ? lectureContent + materials : materials + (week === 2 ? '' : lectureContent);
    return `${heading}<div class="agenda-week-body" id="${bodyId}" ${isOpen ? '' : 'hidden'}>${speaker ? `<div class="agenda-speaker">${guestPhoto}<p class="speaker-line">${speaker}</p></div>` : ''}${bodyContent}${week === 1 ? weekOneMaterialsHtml() : ''}${week === 2 && details ? `<div class="agenda-content">${details}</div>` : ''}</div></article>`;
  }).join('');
  function setWeekOpen(week, open) {
    const button = target.querySelector(`.agenda-toggle[data-week="${week}"]`);
    if (!button) return;
    target.querySelector(`#week-${week}-body`).hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', `${open ? (ja ? '閉じる' : 'Collapse') : (ja ? '開く' : 'Expand')} ${ja ? '第' + String(week).padStart(2,'0') + '回' : 'Week ' + String(week).padStart(2,'0')}`);
    button.querySelector('.agenda-toggle-label').textContent = open ? (ja ? '閉じる' : 'Collapse') : (ja ? '開く' : 'Expand');
    button.querySelector('.agenda-toggle-symbol').textContent = open ? '−' : '+';
    agendaOpenState.set(week, open);
  }
  target.querySelectorAll('.agenda-toggle').forEach(button => button.addEventListener('click', () => setWeekOpen(button.dataset.week, button.getAttribute('aria-expanded') !== 'true')));
  target.querySelectorAll('.agenda-week-index a').forEach(link => link.addEventListener('click', () => setWeekOpen(link.dataset.week, true)));
  target.querySelectorAll('[data-workshop]').forEach(initWorkshopTabs);
  initEngineerMapViewers();
  initWeekOneTabs('week-one-presentation-tabs');
  initWeekOneTabs('week-one-map-tabs');
}
function renderGuests() {
  const target = document.querySelector('#guest-list'); if (!target) return;
  document.querySelector('#guest-index').innerHTML = guests.map(g => `<a href="#${escapeHtml(g.id)}"><span class="guest-index-week">${language === 'ja' ? '第' : 'WEEK '}${String(g.week).padStart(2,'0')}${language === 'ja' ? '回' : ''}</span>${escapeHtml(localized(g,'name'))}</a>`).join('');
  target.innerHTML = guests.map(g => {
    const connectedWeek = weeks.find(w => w.week === g.week);
    const photo = g.image ? `<img class="guest-photo" src="content/guests/${encodeURIComponent(g.image)}" alt="${escapeHtml(localized(g,'name'))}" loading="lazy">` : '<div class="guest-photo guest-placeholder" aria-hidden="true">RE</div>';
    return `<article class="guest" id="${escapeHtml(g.id)}"><div><p class="eyebrow">${language === 'ja' ? 'ゲスト講師 · 第' : 'Guest speaker · Week '}${String(g.week).padStart(2,'0')}${language === 'ja' ? '回' : ''} · ${escapeHtml(dateLabel(connectedWeek.date))}</p><h2>${escapeHtml(localized(g,'name'))}</h2>${photo}</div><div><p class="guest-role">${escapeHtml(localized(g,'role'))}</p><div class="guest-bio"><h3>${language === 'ja' ? '略歴' : 'Bio'}</h3>${sectionHtml(g.sections[language === 'ja' ? 'Bio JP' : 'Bio'])}</div>${g.sections['Background resource'] ? `<div class="detail-block"><h3>${language === 'ja' ? '背景資料' : 'Background resource'}</h3>${sectionHtml(g.sections['Background resource'])}</div>` : ''}<p><a class="text-link" href="agenda.html#week-${escapeHtml(g.week)}">${language === 'ja' ? '授業予定を見る →' : 'See this class in the agenda →'}</a></p></div></article>`;
  }).join('');
}
function render() { translateStatic(); renderHome(); renderAgenda(); renderGuests(); }
languageButton.addEventListener('click', () => {
  language = language === 'en' ? 'ja' : 'en';
  try { localStorage.setItem(storeKey,language); } catch {}
  render();
});
render();
Promise.all([getFiles(WEEK_FILES),getFiles(GUEST_FILES)]).then(([loadedWeeks,loadedGuests]) => {
  weeks = loadedWeeks; guests = loadedGuests; render();
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}).catch(error => {
  for (const id of ['agenda-list','guest-list','next-class']) {
    const target = document.getElementById(id);
    if (target) target.textContent = `${language === 'ja' ? '内容を読み込めませんでした' : 'Could not load course content'}: ${error.message}`;
  }
});

// The in-app preview can retain the first document on a full-page navigation.
// Load course pages within the same document so its links work there as well.
async function openCoursePage(url, addHistory = true) {
  // Match initial-load ?p routing during in-document navigation and history restores.
  if (url.searchParams.has('p') && /\/(?:index\.html)?$/.test(url.pathname)) {
    url = new URL(url);
    url.pathname = url.pathname.replace(/(?:index\.html)?$/, 'agenda.html');
    if (!addHistory) history.replaceState(null, '', url);
  }
  const response = await fetch(url.pathname, {cache:'no-cache'});
  if (!response.ok) throw new Error(`Page could not be loaded (${response.status})`);
  const next = new DOMParser().parseFromString(await response.text(), 'text/html');
  const nextMain = next.querySelector('main');
  if (!nextMain) throw new Error('Page content missing');
  document.querySelector('main').replaceWith(document.importNode(nextMain, true));
  document.body.dataset.page = next.body.dataset.page;
  originalTitle = next.title;
  if (addHistory) history.pushState(null, '', url);
  markCurrentPage();
  nav.classList.remove('open');
  menuButton?.setAttribute('aria-expanded','false');
  render();
  if (url.hash) document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView();
  else window.scrollTo(0,0);
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || !/\/(index|agenda|guests|reactions|project|resources)\.html$/.test(url.pathname)) return;
  if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
  event.preventDefault();
  openCoursePage(url).catch(() => { location.href = url.href; });
});
window.addEventListener('popstate', () => {
  openCoursePage(new URL(location.href), false).catch(() => location.reload());
});
