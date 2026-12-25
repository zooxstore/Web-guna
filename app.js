"use strict";

/* ============ UTILS ============ */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const on = (el, ev, fn) => { if(el) el.addEventListener(ev, fn); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtIDR = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');

let _toastT;
function toast(msg, type=''){
  const t = $('#toast');
  if(!t) return;
  t.textContent = msg;
  t.className = 'toast show' + (type ? ' '+type : '');
  clearTimeout(_toastT);
  _toastT = setTimeout(() => { t.className = 'toast'; }, 2200);
}

/* ============ LOADER — PRIORITAS UTAMA ============ */
(function initLoader(){
  const logo = $('#loaderLogo');
  const loader = $('#loader');
  if(!logo || !loader) return;
  const txt = 'ALLTOOLS HUB';
  let delay = 0;
  for(let i = 0; i < txt.length; i++){
    const sp = document.createElement('span');
    if(txt[i] === ' '){
      sp.innerHTML = '&nbsp;';
      sp.style.width = '.4em';
    } else {
      sp.textContent = txt[i];
    }
    sp.style.animationDelay = delay + 'ms';
    logo.appendChild(sp);
    delay += 70;
  }
  const hide = () => {
    loader.classList.add('hide');
    setTimeout(() => { if(loader) loader.style.display = 'none'; }, 600);
  };
  setTimeout(hide, delay + 800);
  setTimeout(hide, 5000);
})();

/* ============ THEME ============ */
(function initTheme(){
  function setTheme(t){
    document.documentElement.setAttribute('data-theme', t);
    ['#themeBtn', '#landThemeBtn'].forEach(s => {
      const b = $(s);
      if(b) b.textContent = t === 'light' ? '☀️' : '🌙';
    });
    try { localStorage.setItem('ah_theme', t); } catch(e) {}
    const sel = $('#settingTheme');
    if(sel) sel.value = t;
  }
  let saved = null;
  try { saved = localStorage.getItem('ah_theme'); } catch(e) {}
  setTheme(saved || 'light');
  ['#themeBtn', '#landThemeBtn'].forEach(s => {
    on($(s), 'click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      setTheme(cur === 'light' ? 'dark' : 'light');
    });
  });
  window.__setTheme = setTheme;
})();

/* ============ VISITOR COUNTER ============ */
(function initVisitor(){
  const KEY = 'ah_visitors', SK = 'ah_session';
  let count = 0;
  try { count = parseInt(localStorage.getItem(KEY)) || 0; } catch(e) {}
  try {
    if(!sessionStorage.getItem(SK)){
      count++;
      localStorage.setItem(KEY, String(count));
      sessionStorage.setItem(SK, '1');
    }
  } catch(e) { count++; }
  const display = count + 12847;
  const set = (el, v) => { if(el) el.textContent = v.toLocaleString('id-ID'); };
  set($('#statVisitors'), display);
  set($('#dashVisitors'), display);
})();

/* ============ STORE ============ */
const Store = {
  get(k, def){ try { const v = localStorage.getItem('ah_' + k); return v ? JSON.parse(v) : def; } catch(e) { return def; } },
  set(k, v){ try { localStorage.setItem('ah_' + k, JSON.stringify(v)); } catch(e) {} },
  remove(k){ try { localStorage.removeItem('ah_' + k); } catch(e) {} }
};

let favorites = Store.get('favorites', []);
let history = Store.get('history', []);
let profile = Store.get('profile', { name:'User', email:'' });

/* ============ CATEGORIES & TOOLS ============ */
const CATEGORIES = [
  { id:'foto', name:'Foto & Gambar', ico:'📷' },
  { id:'pdf', name:'PDF & Dokumen', ico:'📄' },
  { id:'kalkulator', name:'Kalkulator', ico:'🧮' },
  { id:'teks', name:'Teks & Tulisan', ico:'📝' },
  { id:'kreator', name:'Content Creator', ico:'✨' },
  { id:'keamanan', name:'Keamanan & Internet', ico:'🔐' },
  { id:'pendidikan', name:'Pendidikan', ico:'🎓' },
  { id:'keuangan', name:'Keuangan', ico:'💰' },
  { id:'produktivitas', name:'Produktivitas', ico:'⚡' },
  { id:'developer', name:'Developer & Teknologi', ico:'💻' }
];

const TOOLS = [
  { id:'bg-remover', cat:'foto', ico:'🖼️', name:'Background Remover', desc:'Hapus latar belakang gambar', popular:true },
  { id:'photo-editor', cat:'foto', ico:'🎨', name:'Photo Editor', desc:'Edit foto', popular:true },
  { id:'image-compressor', cat:'foto', ico:'🗜️', name:'Image Compressor', desc:'Kompres ukuran gambar', popular:true },
  { id:'image-resizer', cat:'foto', ico:'📏', name:'Image Resizer', desc:'Ubah dimensi gambar', popular:true },
  { id:'image-cropper', cat:'foto', ico:'✂️', name:'Image Cropper', desc:'Potong gambar' },
  { id:'image-rotator', cat:'foto', ico:'🔄', name:'Image Rotator', desc:'Putar gambar' },
  { id:'image-converter', cat:'foto', ico:'🔀', name:'Image Converter', desc:'Konversi format', popular:true },
  { id:'image-filters', cat:'foto', ico:'🎭', name:'Image Filters', desc:'Filter gambar' },
  { id:'photo-collage', cat:'foto', ico:'🖼️', name:'Photo Collage', desc:'Gabung foto' },
  { id:'image-ocr', cat:'foto', ico:'🔍', name:'Image to Text (OCR)', desc:'Ekstrak teks' },
  { id:'watermark', cat:'foto', ico:'💧', name:'Watermark Maker', desc:'Tambah watermark' },
  { id:'screenshot-editor', cat:'foto', ico:'📸', name:'Screenshot Editor', desc:'Anotasi screenshot' },
  { id:'foto-pdf', cat:'pdf', ico:'📄', name:'Foto ke PDF', desc:'Gabung gambar jadi PDF', popular:true },
  { id:'word-pdf', cat:'pdf', ico:'📝', name:'Word ke PDF', desc:'Konversi teks jadi PDF' },
  { id:'pdf-jpg', cat:'pdf', ico:'🖼️', name:'PDF ke JPG', desc:'PDF ke JPG' },
  { id:'pdf-png', cat:'pdf', ico:'🎨', name:'PDF ke PNG', desc:'PDF ke PNG' },
  { id:'merge-pdf', cat:'pdf', ico:'🔗', name:'Merge PDF', desc:'Gabung PDF' },
  { id:'split-pdf', cat:'pdf', ico:'✂️', name:'Split PDF', desc:'Pisah halaman' },
  { id:'compress-pdf', cat:'pdf', ico:'🗜️', name:'Compress PDF', desc:'Perkecil PDF' },
  { id:'rotate-pdf', cat:'pdf', ico:'🔄', name:'Rotate PDF', desc:'Putar PDF' },
  { id:'pdf-page-num', cat:'pdf', ico:'🔢', name:'PDF Page Number', desc:'Nomor halaman' },
  { id:'pdf-watermark', cat:'pdf', ico:'💧', name:'PDF Watermark', desc:'Watermark PDF' },
  { id:'pdf-reader', cat:'pdf', ico:'📖', name:'PDF Reader', desc:'Baca PDF' },
  { id:'text-doc', cat:'pdf', ico:'📃', name:'Text Document', desc:'Buat dokumen' },
  { id:'print-pdf', cat:'pdf', ico:'🖨️', name:'Print to PDF', desc:'Cetak PDF' },
  { id:'calc', cat:'kalkulator', ico:'🧮', name:'Kalkulator', desc:'Kalkulator standar', popular:true },
  { id:'sci-calc', cat:'kalkulator', ico:'📐', name:'Kalkulator Ilmiah', desc:'Trigonometri & log', popular:true },
  { id:'percent-calc', cat:'kalkulator', ico:'%', name:'Kalkulator Persentase', desc:'Hitung persen', popular:true },
  { id:'discount-calc', cat:'kalkulator', ico:'🏷️', name:'Kalkulator Diskon', desc:'Hitung diskon' },
  { id:'tax-calc', cat:'kalkulator', ico:'💰', name:'Kalkulator Pajak', desc:'Hitung pajak' },
  { id:'profit-calc', cat:'kalkulator', ico:'📈', name:'Kalkulator Keuntungan', desc:'Hitung profit' },
  { id:'avg-calc', cat:'kalkulator', ico:'📊', name:'Kalkulator Rata-rata', desc:'Mean, median, modus' },
  { id:'fraction-calc', cat:'kalkulator', ico:'➗', name:'Kalkulator Pecahan', desc:'Pecahan' },
  { id:'age-calc', cat:'kalkulator', ico:'🎂', name:'Kalkulator Umur', desc:'Hitung umur', popular:true },
  { id:'date-calc', cat:'kalkulator', ico:'📅', name:'Kalkulator Tanggal', desc:'Selisih tanggal' },
  { id:'unit-conv', cat:'kalkulator', ico:'🔄', name:'Konversi Satuan', desc:'Konversi satuan' },
  { id:'length-conv', cat:'kalkulator', ico:'📏', name:'Konversi Panjang', desc:'m, km, cm' },
  { id:'weight-conv', cat:'kalkulator', ico:'⚖️', name:'Konversi Berat', desc:'kg, g, lb' },
  { id:'temp-conv', cat:'kalkulator', ico:'🌡️', name:'Konversi Suhu', desc:'C, F, K' },
  { id:'volume-conv', cat:'kalkulator', ico:'🧪', name:'Konversi Volume', desc:'L, mL' },
  { id:'word-count', cat:'teks', ico:'🔤', name:'Word Counter', desc:'Hitung kata', popular:true },
  { id:'char-count', cat:'teks', ico:'🔢', name:'Character Counter', desc:'Hitung karakter' },
  { id:'case-conv', cat:'teks', ico:'🔠', name:'Case Converter', desc:'UPPER, lower, Title' },
  { id:'text-reverse', cat:'teks', ico:'🔄', name:'Text Reverser', desc:'Balik teks' },
  { id:'remove-dup', cat:'teks', ico:'🧹', name:'Remove Duplicate', desc:'Hapus duplikat' },
  { id:'text-sort', cat:'teks', ico:'📊', name:'Text Sorter', desc:'Urutkan' },
  { id:'text-clean', cat:'teks', ico:'✨', name:'Text Cleaner', desc:'Bersihkan' },
  { id:'text-repeat', cat:'teks', ico:'🔁', name:'Text Repeater', desc:'Ulangi teks' },
  { id:'find-replace', cat:'teks', ico:'🔍', name:'Find and Replace', desc:'Cari & ganti' },
  { id:'lorem', cat:'teks', ico:'📜', name:'Lorem Ipsum', desc:'Teks dummy' },
  { id:'tts', cat:'teks', ico:'🔊', name:'Text to Speech', desc:'Teks jadi suara' },
  { id:'stt', cat:'teks', ico:'🎤', name:'Speech to Text', desc:'Suara jadi teks' },
  { id:'tiktok-ideas', cat:'kreator', ico:'🎵', name:'TikTok Ideas', desc:'Ide konten TikTok', popular:true },
  { id:'yt-shorts', cat:'kreator', ico:'📱', name:'YouTube Shorts Ideas', desc:'Ide Shorts' },
  { id:'video-title', cat:'kreator', ico:'📺', name:'Video Title', desc:'Judul video' },
  { id:'desc-gen', cat:'kreator', ico:'📝', name:'Description Generator', desc:'Deskripsi video' },
  { id:'hashtag-gen', cat:'kreator', ico:'#️⃣', name:'Hashtag Generator', desc:'Hashtag', popular:true },
  { id:'caption-gen', cat:'kreator', ico:'💬', name:'Caption Generator', desc:'Caption', popular:true },
  { id:'script-gen', cat:'kreator', ico:'🎬', name:'Video Script', desc:'Script video' },
  { id:'hook-gen', cat:'kreator', ico:'🪝', name:'Hook Generator', desc:'Hook video' },
  { id:'cta-gen', cat:'kreator', ico:'📢', name:'CTA Generator', desc:'Call to action' },
  { id:'bio-gen', cat:'kreator', ico:'💼', name:'Bio Generator', desc:'Bio sosmed' },
  { id:'username-gen', cat:'kreator', ico:'🏷️', name:'Username Generator', desc:'Username' },
  { id:'ai-prompt', cat:'kreator', ico:'🤖', name:'AI Image Prompt', desc:'Prompt AI image' },
  { id:'ai-video-prompt', cat:'kreator', ico:'🎥', name:'AI Video Prompt', desc:'Prompt AI video' },
  { id:'video-duration', cat:'kreator', ico:'⏱️', name:'Video Duration', desc:'Hitung durasi' },
  { id:'pw-gen', cat:'keamanan', ico:'🔐', name:'Password Generator', desc:'Password acak', popular:true },
  { id:'pw-strength', cat:'keamanan', ico:'💪', name:'Password Strength', desc:'Cek kekuatan' },
  { id:'qr-gen', cat:'keamanan', ico:'🔳', name:'QR Code Generator', desc:'Buat QR', popular:true },
  { id:'qr-reader', cat:'keamanan', ico:'📷', name:'QR Code Reader', desc:'Scan QR' },
  { id:'barcode-gen', cat:'keamanan', ico:'🏷️', name:'Barcode Generator', desc:'Barcode' },
  { id:'url-encode', cat:'keamanan', ico:'🔗', name:'URL Encoder', desc:'Encode URL' },
  { id:'url-decode', cat:'keamanan', ico:'🔓', name:'URL Decoder', desc:'Decode URL' },
  { id:'b64-encode', cat:'keamanan', ico:'🅱️', name:'Base64 Encode', desc:'Encode Base64' },
  { id:'b64-decode', cat:'keamanan', ico:'🔣', name:'Base64 Decode', desc:'Decode Base64' },
  { id:'ip-info', cat:'keamanan', ico:'🌐', name:'IP Information', desc:'Info IP' },
  { id:'dns-lookup', cat:'keamanan', ico:'🔍', name:'DNS Lookup', desc:'Cek DNS' },
  { id:'wifi-qr', cat:'keamanan', ico:'📶', name:'WiFi QR Code', desc:'QR WiFi' },
  { id:'catatan-pelajaran', cat:'pendidikan', ico:'📓', name:'Catatan Pelajaran', desc:'Catat pelajaran', popular:true },
  { id:'jadwal-sekolah', cat:'pendidikan', ico:'🏫', name:'Jadwal Sekolah', desc:'Jadwal sekolah' },
  { id:'jadwal-kuliah', cat:'pendidikan', ico:'🎓', name:'Jadwal Kuliah', desc:'Jadwal kuliah' },
  { id:'todo-tugas', cat:'pendidikan', ico:'✅', name:'To-do Tugas', desc:'Tugas sekolah' },
  { id:'reminder-ujian', cat:'pendidikan', ico:'⏰', name:'Pengingat Ujian', desc:'Reminder ujian' },
  { id:'soal-gen', cat:'pendidikan', ico:'📝', name:'Generator Soal', desc:'Soal latihan' },
  { id:'kuis-pg', cat:'pendidikan', ico:'❓', name:'Kuis Pilihan Ganda', desc:'Kuis interaktif' },
  { id:'nilai-calc', cat:'pendidikan', ico:'📊', name:'Kalkulator Nilai', desc:'Nilai akhir' },
  { id:'rapor-calc', cat:'pendidikan', ico:'📋', name:'Kalkulator Rapor', desc:'Rata-rata rapor' },
  { id:'rangkuman', cat:'pendidikan', ico:'📄', name:'Pembuat Rangkuman', desc:'Ringkas teks' },
  { id:'kamus-en', cat:'pendidikan', ico:'📖', name:'Kamus Inggris', desc:'Kamus EN-ID' },
  { id:'translator', cat:'pendidikan', ico:'🌍', name:'Penerjemah', desc:'Terjemah' },
  { id:'presentasi', cat:'pendidikan', ico:'📽️', name:'Pembuat Presentasi', desc:'Outline' },
  { id:'cv-maker', cat:'pendidikan', ico:'📄', name:'CV Maker', desc:'Buat CV', popular:true },
  { id:'surat-lamaran', cat:'pendidikan', ico:'✉️', name:'Surat Lamaran', desc:'Surat lamaran' },
  { id:'tabungan', cat:'keuangan', ico:'💰', name:'Kalkulator Tabungan', desc:'Simulasi tabungan', popular:true },
  { id:'target-menabung', cat:'keuangan', ico:'🎯', name:'Target Menabung', desc:'Target tabungan' },
  { id:'pemasukan', cat:'keuangan', ico:'📥', name:'Pencatat Pemasukan', desc:'Catat pemasukan', popular:true },
  { id:'pengeluaran', cat:'keuangan', ico:'📤', name:'Pencatat Pengeluaran', desc:'Catat pengeluaran', popular:true },
  { id:'profit-calc2', cat:'keuangan', ico:'📈', name:'Kalkulator Keuntungan', desc:'Profit usaha' },
  { id:'modal-usaha', cat:'keuangan', ico:'💼', name:'Kalkulator Modal', desc:'Modal usaha' },
  { id:'bunga-calc', cat:'keuangan', ico:'🏦', name:'Kalkulator Bunga', desc:'Bunga bank' },
  { id:'cicilan-calc', cat:'keuangan', ico:'💳', name:'Kalkulator Cicilan', desc:'Cicilan', popular:true },
  { id:'bagi-uang', cat:'keuangan', ico:'💵', name:'Pembagian Uang', desc:'Bagi uang' },
  { id:'grafik-keuangan', cat:'keuangan', ico:'📊', name:'Grafik Keuangan', desc:'Grafik' },
  { id:'laporan-bulanan', cat:'keuangan', ico:'📋', name:'Laporan Bulanan', desc:'Laporan' },
  { id:'kurs', cat:'keuangan', ico:'💱', name:'Konversi Mata Uang', desc:'Kurs' },
  { id:'notes', cat:'produktivitas', ico:'📝', name:'Digital Notes', desc:'Catatan', popular:true },
  { id:'todo', cat:'produktivitas', ico:'✅', name:'To-do List', desc:'Daftar tugas', popular:true },
  { id:'pomodoro', cat:'produktivitas', ico:'🍅', name:'Pomodoro Timer', desc:'Timer fokus', popular:true },
  { id:'stopwatch', cat:'produktivitas', ico:'⏱️', name:'Stopwatch', desc:'Hitung waktu' },
  { id:'countdown', cat:'produktivitas', ico:'⏲️', name:'Countdown Timer', desc:'Hitung mundur' },
  { id:'kalender', cat:'produktivitas', ico:'📅', name:'Kalender', desc:'Kalender' },
  { id:'pengingat', cat:'produktivitas', ico:'🔔', name:'Pengingat Kegiatan', desc:'Reminder' },
  { id:'daily-planner', cat:'produktivitas', ico:'📆', name:'Daily Planner', desc:'Rencana harian' },
  { id:'habit-tracker', cat:'produktivitas', ico:'🎯', name:'Habit Tracker', desc:'Habit' },
  { id:'checklist', cat:'produktivitas', ico:'☑️', name:'Project Checklist', desc:'Checklist' },
  { id:'meeting-notes', cat:'produktivitas', ico:'🗒️', name:'Meeting Notes', desc:'Catatan rapat' },
  { id:'target-harian', cat:'produktivitas', ico:'🎯', name:'Target Harian', desc:'Target' },
  { id:'html-format', cat:'developer', ico:'🌐', name:'HTML Formatter', desc:'Format HTML', popular:true },
  { id:'css-format', cat:'developer', ico:'🎨', name:'CSS Formatter', desc:'Format CSS' },
  { id:'js-format', cat:'developer', ico:'⚡', name:'JS Formatter', desc:'Format JS' },
  { id:'json-format', cat:'developer', ico:'{}', name:'JSON Formatter', desc:'Format JSON', popular:true },
  { id:'json-valid', cat:'developer', ico:'✓', name:'JSON Validator', desc:'Validasi JSON' },
  { id:'html-preview', cat:'developer', ico:'👁️', name:'HTML Preview', desc:'Preview HTML', popular:true },
  { id:'color-picker', cat:'developer', ico:'🎨', name:'Color Picker', desc:'Pilih warna' },
  { id:'hex-rgb', cat:'developer', ico:'🎨', name:'HEX to RGB', desc:'HEX → RGB' },
  { id:'rgb-hex', cat:'developer', ico:'🎨', name:'RGB to HEX', desc:'RGB → HEX' },
  { id:'css-gradient', cat:'developer', ico:'🌈', name:'CSS Gradient', desc:'Gradient' },
  { id:'box-shadow', cat:'developer', ico:'📦', name:'Box Shadow', desc:'Box shadow' },
  { id:'uuid-gen', cat:'developer', ico:'🆔', name:'UUID Generator', desc:'UUID v4' },
  { id:'regex-test', cat:'developer', ico:'🔍', name:'Regex Tester', desc:'Test regex' },
  { id:'md-preview', cat:'developer', ico:'📝', name:'Markdown Preview', desc:'Preview MD' },
  { id:'qr-api', cat:'developer', ico:'🔳', name:'QR API Tester', desc:'Test QR API' }
];

const TOTAL_TOOLS = TOOLS.length;

/* ============ HELPERS ============ */
function fileToDataUrl(f){
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(new Error('Baca gagal'));
    r.readAsDataURL(f);
  });
}
function loadImage(src){
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('Gambar gagal'));
    i.src = src;
  });
}
function dataUrlToBlob(url){
  const [m, b] = url.split(',');
  const mime = m.match(/:(.*?);/)[1];
  const bin = atob(b);
  const arr = new Uint8Array(bin.length);
  for(let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}
function loadScript(url){
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = url;
    s.onload = res;
    s.onerror = () => rej(new Error('Gagal load ' + url));
    document.head.appendChild(s);
  });
}

/* ============ TOOL RENDERERS ============ */
window.TOOL_RENDERERS = {};
window.TOOL_INITS = {};

/* --- CALC --- */
window.TOOL_RENDERERS['calc'] = () => `
  <div class="panel calc-shell">
    <div class="calc-display">
      <span class="expr" id="calcExpr"></span>
      <span class="val" id="calcVal">0</span>
    </div>
    <div class="calc-grid" id="calcGrid">
      <button class="calc-btn danger" data-c="C">C</button>
      <button class="calc-btn op" data-c="±">±</button>
      <button class="calc-btn op" data-c="%">%</button>
      <button class="calc-btn op" data-c="/">÷</button>
      <button class="calc-btn" data-c="7">7</button>
      <button class="calc-btn" data-c="8">8</button>
      <button class="calc-btn" data-c="9">9</button>
      <button class="calc-btn op" data-c="*">×</button>
      <button class="calc-btn" data-c="4">4</button>
      <button class="calc-btn" data-c="5">5</button>
      <button class="calc-btn" data-c="6">6</button>
      <button class="calc-btn op" data-c="-">−</button>
      <button class="calc-btn" data-c="1">1</button>
      <button class="calc-btn" data-c="2">2</button>
      <button class="calc-btn" data-c="3">3</button>
      <button class="calc-btn op" data-c="+">+</button>
      <button class="calc-btn wide" data-c="0">0</button>
      <button class="calc-btn" data-c=".">.</button>
      <button class="calc-btn eq" data-c="=">=</button>
    </div>
  </div>`;
window.TOOL_INITS['calc'] = () => {
  let cur='0', expr='', je=false, lo=null;
  const v=$('#calcVal'), e=$('#calcExpr');
  const rd=()=>{ if(v) v.textContent=cur; if(e) e.textContent=expr; };
  const safe=s=>{ if(!/^[0-9+\-*/().\s]+$/.test(s)) throw 0; return Function('"use strict";return('+s+')')(); };
  const rn=n=>Math.round(n*1e10)/1e10;
  const press=c=>{
    if(c==='C'){ cur='0'; expr=''; je=false; lo=null; return rd(); }
    if(c==='±'){ if(cur==='0') return; cur=cur.startsWith('-')?cur.slice(1):'-'+cur; return rd(); }
    if(c==='%'){ const n=parseFloat(cur); if(isNaN(n)) return; cur=String(n/100); return rd(); }
    if(c==='='){
      if(!expr) return;
      try{ const f=expr+cur; const r=safe(f); if(!isFinite(r)) throw 0; expr=f+' ='; cur=String(rn(r)); je=true; }
      catch(_){ cur='Error'; je=true; }
      return rd();
    }
    if(['+','-','*','/'].includes(c)){
      if(je){ expr=''; je=false; }
      if(lo && cur==='0'){ expr=expr.replace(/[+\-*/]\s*$/, c+' '); return rd(); }
      expr=(expr||'')+cur+' '+c+' '; cur='0'; lo=c;
      return rd();
    }
    if(je){ if(c==='.' || /\d/.test(c)){ cur=c==='.'?'0.':c; expr=''; je=false; return rd(); } }
    if(c==='.'){ if(cur.includes('.')) return; cur+='.'; return rd(); }
    if(cur==='0') cur=c; else cur+=c;
    lo=null; rd();
  };
  $$('#calcGrid .calc-btn').forEach(b => on(b, 'click', () => press(b.dataset.c)));
};

/* --- SCI --- */
window.TOOL_RENDERERS['sci-calc'] = () => `
  <div class="panel calc-shell">
    <div class="calc-display">
      <span class="expr" id="sciExpr"></span>
      <span class="val" id="sciVal">0</span>
    </div>
    <div class="sci-grid" id="sciGrid">
      <button class="calc-btn" data-s="sin(">sin</button>
      <button class="calc-btn" data-s="cos(">cos</button>
      <button class="calc-btn" data-s="tan(">tan</button>
      <button class="calc-btn" data-s="log(">log</button>
      <button class="calc-btn" data-s="ln(">ln</button>
      <button class="calc-btn" data-s="√(">√</button>
      <button class="calc-btn" data-s="^">x^y</button>
      <button class="calc-btn" data-s="(">(</button>
      <button class="calc-btn" data-s=")">)</button>
      <button class="calc-btn danger" data-s="C">C</button>
      <button class="calc-btn" data-s="7">7</button>
      <button class="calc-btn" data-s="8">8</button>
      <button class="calc-btn" data-s="9">9</button>
      <button class="calc-btn op" data-s="/">÷</button>
      <button class="calc-btn op" data-s="π">π</button>
      <button class="calc-btn" data-s="4">4</button>
      <button class="calc-btn" data-s="5">5</button>
      <button class="calc-btn" data-s="6">6</button>
      <button class="calc-btn op" data-s="*">×</button>
      <button class="calc-btn op" data-s="e">e</button>
      <button class="calc-btn" data-s="1">1</button>
      <button class="calc-btn" data-s="2">2</button>
      <button class="calc-btn" data-s="3">3</button>
      <button class="calc-btn op" data-s="-">−</button>
      <button class="calc-btn" data-s="!">n!</button>
      <button class="calc-btn wide" data-s="0">0</button>
      <button class="calc-btn" data-s=".">.</button>
      <button class="calc-btn op" data-s="+">+</button>
      <button class="calc-btn eq" data-s="=" style="grid-column:span 2">=</button>
    </div>
  </div>`;
window.TOOL_INITS['sci-calc'] = () => {
  let cur='';
  const v=$('#sciVal'), e=$('#sciExpr');
  const rd=()=>{ if(v) v.textContent = cur || '0'; };
  const fact=n=>{ if(n<0 || n!==Math.floor(n)) return NaN; if(n>170) return Infinity; let r=1; for(let i=2;i<=n;i++) r*=i; return r; };
  const rFact=s=>{
    let o='', i=0;
    while(i<s.length){
      if(s[i]==='!'){
        if(o.endsWith(')')){
          let d=0, j=o.length-1;
          for(;j>=0;j--){
            if(o[j]===')') d++;
            else if(o[j]==='('){ d--; if(d===0) break; }
          }
          o=o.slice(0,j)+'fact('+o.slice(j)+')';
        } else {
          const m=o.match(/(\d+(?:\.\d+)?)$/);
          if(m) o=o.slice(0, o.length-m[1].length)+'fact('+m[1]+')';
        }
        i++;
      } else { o+=s[i]; i++; }
    }
    return o;
  };
  const ev=s=>{
    let x=s.replace(/√/g,'sqrt').replace(/π/g,'PI').replace(/(^|[^a-zA-Z])e($|[^a-zA-Z])/g,'$1E$2').replace(/log\(/g,'log10(').replace(/ln\(/g,'ln(');
    x=rFact(x).replace(/\^/g,'**');
    const ctx={sin:v=>Math.sin(v*Math.PI/180), cos:v=>Math.cos(v*Math.PI/180), tan:v=>Math.tan(v*Math.PI/180), log10:Math.log10, ln:Math.log, sqrt:Math.sqrt, fact, PI:Math.PI, E:Math.E};
    return Function(...Object.keys(ctx), '"use strict";return('+x+')')(...Object.values(ctx));
  };
  const press=s=>{
    if(s==='C'){ cur=''; if(e) e.textContent=''; return rd(); }
    if(s==='='){
      if(!cur) return;
      try{
        const r=ev(cur);
        if(!isFinite(r)) throw 0;
        if(e) e.textContent=cur+' =';
        cur=String(Math.round(r*1e10)/1e10);
      } catch(_){ if(e) e.textContent=cur; cur='Error'; }
      return rd();
    }
    cur+=s; rd();
  };
  $$('#sciGrid .calc-btn').forEach(b => on(b, 'click', () => press(b.dataset.s)));
};

/* --- PERCENT --- */
window.TOOL_RENDERERS['percent-calc'] = () => `
  <div class="panel">
    <label>Berapa X% dari Y?</label>
    <div class="row">
      <div><label>Persen (%)</label><input type="number" id="pc1x" value="25"></div>
      <div><label>Nilai (Y)</label><input type="number" id="pc1y" value="200"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="pc1go">Hitung</button></div>
    <div id="pc1out"></div>
    <hr style="border:none; border-top:1px solid var(--border); margin:20px 0">
    <label>X adalah berapa persen dari Y?</label>
    <div class="row">
      <div><label>Nilai X</label><input type="number" id="pc2x" value="50"></div>
      <div><label>Nilai Y</label><input type="number" id="pc2y" value="200"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="pc2go">Hitung</button></div>
    <div id="pc2out"></div>
  </div>`;
window.TOOL_INITS['percent-calc'] = () => {
  on($('#pc1go'), 'click', () => {
    const x=parseFloat($('#pc1x').value), y=parseFloat($('#pc1y').value);
    if(isNaN(x)||isNaN(y)) return toast('Isi angka valid','err');
    $('#pc1out').innerHTML = `<div class="result"><div class="big">${(x*y/100).toLocaleString('id-ID')}</div><div style="color:var(--muted); font-size:12px; margin-top:6px">${x}% dari ${y}</div></div>`;
  });
  on($('#pc2go'), 'click', () => {
    const x=parseFloat($('#pc2x').value), y=parseFloat($('#pc2y').value);
    if(isNaN(x)||isNaN(y)||y===0) return toast('Isi angka valid','err');
    $('#pc2out').innerHTML = `<div class="result"><div class="big">${((x/y)*100).toFixed(2)}%</div><div style="color:var(--muted); font-size:12px; margin-top:6px">${x} adalah ${((x/y)*100).toFixed(2)}% dari ${y}</div></div>`;
  });
};

/* --- DISCOUNT --- */
window.TOOL_RENDERERS['discount-calc'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Harga Awal (Rp)</label><input type="number" id="dcPrice" value="100000" min="0"></div>
      <div><label>Diskon (%)</label><input type="number" id="dcDisc" value="20" min="0" max="100"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="dcGo">Hitung</button></div>
    <div id="dcOut"></div>
  </div>`;
window.TOOL_INITS['discount-calc'] = () => {
  on($('#dcGo'), 'click', () => {
    const p=parseFloat($('#dcPrice').value), d=parseFloat($('#dcDisc').value);
    if(isNaN(p)||isNaN(d)) return toast('Isi angka','err');
    const save=p*d/100, final=p-save;
    $('#dcOut').innerHTML = `<div class="result">
      <div class="kv"><span>Harga Awal</span><span>${fmtIDR(p)}</span></div>
      <div class="kv"><span>Hemat</span><span style="color:var(--ok)">${fmtIDR(save)}</span></div>
      <div class="kv"><span>Harga Akhir</span><span class="big">${fmtIDR(final)}</span></div>
    </div>`;
  });
};

/* --- TAX --- */
window.TOOL_RENDERERS['tax-calc'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Harga (Rp)</label><input type="number" id="tcPrice" value="100000" min="0"></div>
      <div><label>Tarif Pajak (%)</label><input type="number" id="tcRate" value="11" min="0" step="0.1"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="tcGo">Hitung</button></div>
    <div id="tcOut"></div>
  </div>`;
window.TOOL_INITS['tax-calc'] = () => {
  on($('#tcGo'), 'click', () => {
    const p=parseFloat($('#tcPrice').value), r=parseFloat($('#tcRate').value);
    if(isNaN(p)||isNaN(r)) return toast('Isi angka','err');
    const tax=p*r/100, total=p+tax;
    $('#tcOut').innerHTML = `<div class="result">
      <div class="kv"><span>Harga Dasar</span><span>${fmtIDR(p)}</span></div>
      <div class="kv"><span>Pajak (${r}%)</span><span>${fmtIDR(tax)}</span></div>
      <div class="kv"><span>Total</span><span class="big">${fmtIDR(total)}</span></div>
    </div>`;
  });
};

/* --- PROFIT --- */
window.TOOL_RENDERERS['profit-calc'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Harga Beli (Rp)</label><input type="number" id="plBuy" value="80000" min="0"></div>
      <div><label>Harga Jual (Rp)</label><input type="number" id="plSell" value="120000" min="0"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="plGo">Hitung</button></div>
    <div id="plOut"></div>
  </div>`;
window.TOOL_INITS['profit-calc'] = () => {
  on($('#plGo'), 'click', () => {
    const b=parseFloat($('#plBuy').value), s=parseFloat($('#plSell').value);
    if(isNaN(b)||isNaN(s)) return toast('Isi angka','err');
    const profit=s-b, margin=b>0?(profit/b*100).toFixed(2):0;
    $('#plOut').innerHTML = `<div class="result">
      <div class="kv"><span>Harga Beli</span><span>${fmtIDR(b)}</span></div>
      <div class="kv"><span>Harga Jual</span><span>${fmtIDR(s)}</span></div>
      <div class="kv"><span>Margin</span><span>${margin}%</span></div>
      <div class="kv"><span>${profit>=0?'Keuntungan':'Kerugian'}</span><span class="big" style="color:${profit>=0?'var(--ok)':'var(--danger)'}">${fmtIDR(Math.abs(profit))}</span></div>
    </div>`;
  });
};
window.TOOL_RENDERERS['profit-calc2'] = window.TOOL_RENDERERS['profit-calc'];
window.TOOL_INITS['profit-calc2'] = window.TOOL_INITS['profit-calc'];

/* --- AVG --- */
window.TOOL_RENDERERS['avg-calc'] = () => `
  <div class="panel">
    <label>Masukkan angka (pisahkan dengan koma atau baris baru)</label>
    <textarea id="avgInput">10, 20, 30, 40, 50</textarea>
    <div class="btn-row"><button class="btn primary" id="avgGo">Hitung</button></div>
    <div id="avgOut"></div>
  </div>`;
window.TOOL_INITS['avg-calc'] = () => {
  on($('#avgGo'), 'click', () => {
    const nums = $('#avgInput').value.split(/[\s,\n]+/).map(x=>parseFloat(x)).filter(n=>!isNaN(n));
    if(!nums.length) return toast('Masukkan angka','err');
    const sum = nums.reduce((a,b)=>a+b, 0);
    const mean = sum/nums.length;
    const sorted = [...nums].sort((a,b)=>a-b);
    const median = sorted.length%2===0 ? (sorted[sorted.length/2-1]+sorted[sorted.length/2])/2 : sorted[Math.floor(sorted.length/2)];
    const freq = {};
    nums.forEach(n => freq[n] = (freq[n]||0)+1);
    const maxF = Math.max(...Object.values(freq));
    const modes = Object.keys(freq).filter(k => freq[k] === maxF);
    $('#avgOut').innerHTML = `<div class="result">
      <div class="kv"><span>Mean</span><span class="big">${mean.toFixed(2)}</span></div>
      <div class="kv"><span>Median</span><span>${median}</span></div>
      <div class="kv"><span>Modus</span><span>${modes.join(', ')}</span></div>
      <div class="kv"><span>Min / Max</span><span>${Math.min(...nums)} / ${Math.max(...nums)}</span></div>
    </div>`;
  });
};

/* --- FRACTION --- */
window.TOOL_RENDERERS['fraction-calc'] = () => `
  <div class="panel">
    <div class="row3">
      <div><label>Pecahan 1</label>
        <div style="display:flex; gap:6px">
          <input type="number" id="fn1" value="1">
          <input type="number" id="fd1" value="2">
        </div>
      </div>
      <div><label>Operasi</label>
        <select id="fop">
          <option value="+">+</option><option value="-">−</option>
          <option value="*">×</option><option value="/">÷</option>
        </select>
      </div>
      <div><label>Pecahan 2</label>
        <div style="display:flex; gap:6px">
          <input type="number" id="fn2" value="1">
          <input type="number" id="fd2" value="3">
        </div>
      </div>
    </div>
    <div class="btn-row"><button class="btn primary" id="fracGo">Hitung</button></div>
    <div id="fracOut"></div>
  </div>`;
window.TOOL_INITS['fraction-calc'] = () => {
  const gcd=(a,b)=>b===0?a:gcd(b,a%b);
  on($('#fracGo'), 'click', () => {
    let n1=parseInt($('#fn1').value), d1=parseInt($('#fd1').value), n2=parseInt($('#fn2').value), d2=parseInt($('#fd2').value);
    const op = $('#fop').value;
    if(d1===0||d2===0) return toast('Penyebut tidak boleh 0','err');
    let n, d;
    if(op==='+'){ n=n1*d2+n2*d1; d=d1*d2; }
    else if(op==='-'){ n=n1*d2-n2*d1; d=d1*d2; }
    else if(op==='*'){ n=n1*n2; d=d1*d2; }
    else { n=n1*d2; d=d1*n2; }
    const g=gcd(Math.abs(n), Math.abs(d))||1;
    n/=g; d/=g;
    if(d<0){ n=-n; d=-d; }
    $('#fracOut').innerHTML = `<div class="result">
      <div class="kv"><span>Hasil</span><span class="big">${n}/${d}</span></div>
      <div class="kv"><span>Desimal</span><span>${(n/d).toFixed(6)}</span></div>
    </div>`;
  });
};

/* --- AGE --- */
window.TOOL_RENDERERS['age-calc'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Tanggal Lahir</label><input type="date" id="ageBirth"></div>
      <div><label>Hitung sampai</label><input type="date" id="ageTo"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="ageGo">Hitung Umur</button></div>
    <div id="ageOut"></div>
  </div>`;
window.TOOL_INITS['age-calc'] = () => {
  const today = new Date().toISOString().split('T')[0];
  if($('#ageTo')) $('#ageTo').value = today;
  on($('#ageGo'), 'click', () => {
    const b = new Date($('#ageBirth').value);
    const t = new Date($('#ageTo').value);
    if(isNaN(b)||isNaN(t)) return toast('Pilih tanggal','err');
    let y=t.getFullYear()-b.getFullYear();
    let m=t.getMonth()-b.getMonth();
    let d=t.getDate()-b.getDate();
    if(d<0){ m--; d+=new Date(t.getFullYear(), t.getMonth(), 0).getDate(); }
    if(m<0){ y--; m+=12; }
    const diff = Math.floor((t-b)/(1000*60*60*24));
    $('#ageOut').innerHTML = `<div class="result">
      <div class="kv"><span>Umur</span><span class="big">${y} tahun</span></div>
      <div class="kv"><span>Detail</span><span>${y} tahun, ${m} bulan, ${d} hari</span></div>
      <div class="kv"><span>Total Hari</span><span>${diff.toLocaleString('id-ID')}</span></div>
    </div>`;
  });
};

/* --- DATE --- */
window.TOOL_RENDERERS['date-calc'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Tanggal 1</label><input type="date" id="date1"></div>
      <div><label>Tanggal 2</label><input type="date" id="date2"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="dateGo">Hitung</button></div>
    <div id="dateOut"></div>
  </div>`;
window.TOOL_INITS['date-calc'] = () => {
  const today = new Date().toISOString().split('T')[0];
  if($('#date1')) $('#date1').value = today;
  if($('#date2')) $('#date2').value = today;
  on($('#dateGo'), 'click', () => {
    const d1 = new Date($('#date1').value);
    const d2 = new Date($('#date2').value);
    if(isNaN(d1)||isNaN(d2)) return toast('Pilih tanggal','err');
    const diffDays = Math.round((d2-d1)/(1000*60*60*24));
    const abs = Math.abs(diffDays);
    $('#dateOut').innerHTML = `<div class="result">
      <div class="kv"><span>Selisih</span><span class="big">${abs} hari</span></div>
      <div class="kv"><span>Dalam Minggu</span><span>${Math.floor(abs/7)} minggu ${abs%7} hari</span></div>
      <div class="kv"><span>Dalam Jam</span><span>${(abs*24).toLocaleString('id-ID')}</span></div>
    </div>`;
  });
};

/* --- CONVERSIONS --- */
function makeConv(units, defaultTo){
  return () => {
    const keys = Object.keys(units);
    return `<div class="panel">
      <div class="row3">
        <div><label>Nilai</label><input type="number" id="cvVal" value="1"></div>
        <div><label>Dari</label><select id="cvFrom">${keys.map(u=>`<option value="${u}">${u}</option>`).join('')}</select></div>
        <div><label>Ke</label><select id="cvTo">${keys.map(u=>`<option value="${u}" ${u===defaultTo?'selected':''}>${u}</option>`).join('')}</select></div>
      </div>
      <div class="btn-row"><button class="btn primary" id="cvGo">Konversi</button></div>
      <div id="cvOut"></div>
    </div>`;
  };
}
function makeConvInit(units){
  return () => {
    on($('#cvGo'), 'click', () => {
      const v = parseFloat($('#cvVal').value);
      if(isNaN(v)) return toast('Isi nilai','err');
      const from = units[$('#cvFrom').value], to = units[$('#cvTo').value];
      const result = v * from / to;
      $('#cvOut').innerHTML = `<div class="result">
        <div class="kv"><span>${v} ${$('#cvFrom').value}</span><span class="big">${result.toFixed(6)} ${$('#cvTo').value}</span></div>
      </div>`;
    });
  };
}

const lengthUnits = { m:1, km:1000, cm:0.01, mm:0.001, inch:0.0254, feet:0.3048, yard:0.9144, mile:1609.344 };
const weightUnits = { g:1, kg:1000, mg:0.001, lb:453.592, oz:28.3495, ton:1000000 };
const volumeUnits = { L:1, mL:0.001, m3:1000, gal:3.78541, cup:0.236588, pint:0.473176 };

window.TOOL_RENDERERS['length-conv'] = makeConv(lengthUnits, 'km');
window.TOOL_INITS['length-conv'] = makeConvInit(lengthUnits);
window.TOOL_RENDERERS['weight-conv'] = makeConv(weightUnits, 'kg');
window.TOOL_INITS['weight-conv'] = makeConvInit(weightUnits);
window.TOOL_RENDERERS['volume-conv'] = makeConv(volumeUnits, 'mL');
window.TOOL_INITS['volume-conv'] = makeConvInit(volumeUnits);

window.TOOL_RENDERERS['temp-conv'] = () => `
  <div class="panel">
    <div class="row3">
      <div><label>Nilai</label><input type="number" id="tcVal" value="25"></div>
      <div><label>Dari</label><select id="tcFrom"><option value="C">Celsius</option><option value="F">Fahrenheit</option><option value="K">Kelvin</option></select></div>
      <div><label>Ke</label><select id="tcTo"><option value="F">Fahrenheit</option><option value="C">Celsius</option><option value="K">Kelvin</option></select></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="tcGo">Konversi</button></div>
    <div id="tcOut"></div>
  </div>`;
window.TOOL_INITS['temp-conv'] = () => {
  on($('#tcGo'), 'click', () => {
    const v = parseFloat($('#tcVal').value);
    if(isNaN(v)) return toast('Isi nilai','err');
    const from = $('#tcFrom').value, to = $('#tcTo').value;
    let c;
    if(from==='C') c=v;
    else if(from==='F') c=(v-32)*5/9;
    else c=v-273.15;
    let r;
    if(to==='C') r=c;
    else if(to==='F') r=c*9/5+32;
    else r=c+273.15;
    $('#tcOut').innerHTML = `<div class="result">
      <div class="kv"><span>${v}°${from}</span><span class="big">${r.toFixed(2)}°${to}</span></div>
    </div>`;
  });
};

window.TOOL_RENDERERS['unit-conv'] = () => `
  <div class="panel">
    <p style="color:var(--muted); font-size:13px; margin-bottom:12px">Pilih kategori:</p>
    <div class="chips">
      <div class="chip on" data-ucat="length">Panjang</div>
      <div class="chip" data-ucat="weight">Berat</div>
      <div class="chip" data-ucat="temp">Suhu</div>
      <div class="chip" data-ucat="volume">Volume</div>
    </div>
    <div id="ucatContent" style="margin-top:14px"></div>
  </div>`;
window.TOOL_INITS['unit-conv'] = () => {
  const load = cat => {
    const el = $('#ucatContent');
    const map = { length:'length-conv', weight:'weight-conv', temp:'temp-conv', volume:'volume-conv' };
    const tid = map[cat];
    if(tid && window.TOOL_RENDERERS[tid]){
      el.innerHTML = window.TOOL_RENDERERS[tid]();
      window.TOOL_INITS[tid] && window.TOOL_INITS[tid]();
    }
  };
  $$('[data-ucat]').forEach(ch => on(ch, 'click', () => {
    $$('[data-ucat]').forEach(x => x.classList.remove('on'));
    ch.classList.add('on');
    load(ch.dataset.ucat);
  }));
  load('length');
};

/* --- WORD COUNT --- */
window.TOOL_RENDERERS['word-count'] = () => `
  <div class="panel">
    <label>Masukkan teks</label>
    <textarea id="wcText" placeholder="Tulis atau tempel teks..."></textarea>
    <div class="result">
      <div class="kv"><span>Kata</span><span id="wcWords">0</span></div>
      <div class="kv"><span>Karakter (dengan spasi)</span><span id="wcChars">0</span></div>
      <div class="kv"><span>Karakter (tanpa spasi)</span><span id="wcCharsNS">0</span></div>
      <div class="kv"><span>Kalimat</span><span id="wcSentences">0</span></div>
      <div class="kv"><span>Paragraf</span><span id="wcParagraphs">0</span></div>
      <div class="kv"><span>Waktu baca</span><span id="wcRead">0 menit</span></div>
    </div>
  </div>`;
window.TOOL_INITS['word-count'] = () => {
  const ta = $('#wcText');
  const upd = () => {
    const t = ta.value;
    const w = t.trim() ? t.trim().split(/\s+/).length : 0;
    const ch = t.length;
    const chNS = t.replace(/\s/g,'').length;
    const sents = t.trim() ? (t.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).filter(s => s.trim().length).length : 0;
    const pars = t.trim() ? t.split(/\n\s*\n/).filter(p => p.trim().length).length : 0;
    const read = w ? Math.ceil(w/200) : 0;
    $('#wcWords').textContent = w.toLocaleString('id-ID');
    $('#wcChars').textContent = ch.toLocaleString('id-ID');
    $('#wcCharsNS').textContent = chNS.toLocaleString('id-ID');
    $('#wcSentences').textContent = sents.toLocaleString('id-ID');
    $('#wcParagraphs').textContent = pars.toLocaleString('id-ID');
    $('#wcRead').textContent = read + ' menit';
  };
  on(ta, 'input', upd);
  upd();
};

/* --- CHAR COUNT --- */
window.TOOL_RENDERERS['char-count'] = () => `
  <div class="panel">
    <label>Masukkan teks</label>
    <textarea id="ccText" placeholder="Tulis teks..."></textarea>
    <div class="result">
      <div class="kv"><span>Total Karakter</span><span id="ccTotal">0</span></div>
      <div class="kv"><span>Huruf</span><span id="ccLetters">0</span></div>
      <div class="kv"><span>Angka</span><span id="ccDigits">0</span></div>
      <div class="kv"><span>Spasi</span><span id="ccSpaces">0</span></div>
      <div class="kv"><span>Tanda Baca</span><span id="ccPunct">0</span></div>
    </div>
  </div>`;
window.TOOL_INITS['char-count'] = () => {
  const ta = $('#ccText');
  const upd = () => {
    const t = ta.value;
    $('#ccTotal').textContent = t.length.toLocaleString('id-ID');
    $('#ccLetters').textContent = (t.match(/[a-zA-Z]/g)||[]).length.toLocaleString('id-ID');
    $('#ccDigits').textContent = (t.match(/\d/g)||[]).length.toLocaleString('id-ID');
    $('#ccSpaces').textContent = (t.match(/\s/g)||[]).length.toLocaleString('id-ID');
    $('#ccPunct').textContent = (t.match(/[^\w\s]/g)||[]).length.toLocaleString('id-ID');
  };
  on(ta, 'input', upd);
  upd();
};

/* --- CASE CONV --- */
window.TOOL_RENDERERS['case-conv'] = () => `
  <div class="panel">
    <label>Masukkan teks</label>
    <textarea id="cvText" placeholder="Tulis teks..."></textarea>
    <div class="btn-row">
      <button class="btn" data-case="upper">UPPERCASE</button>
      <button class="btn" data-case="lower">lowercase</button>
      <button class="btn" data-case="title">Title Case</button>
      <button class="btn" data-case="sentence">Sentence case</button>
      <button class="btn primary" data-case="copy">📋 Salin</button>
    </div>
  </div>`;
window.TOOL_INITS['case-conv'] = () => {
  const ta = $('#cvText');
  $$('#toolContent [data-case]').forEach(b => on(b, 'click', async () => {
    const t = ta.value, c = b.dataset.case;
    if(!t) return toast('Masukkan teks','err');
    if(c==='upper') ta.value = t.toUpperCase();
    else if(c==='lower') ta.value = t.toLowerCase();
    else if(c==='title') ta.value = t.toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase());
    else if(c==='sentence') ta.value = t.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, m => m.toUpperCase());
    else if(c==='copy'){
      try { await navigator.clipboard.writeText(t); toast('Disalin ✅','ok'); }
      catch(e) { ta.select(); document.execCommand('copy'); toast('Disalin ✅','ok'); }
      return;
    }
    toast('Diubah ✅','ok');
  }));
};

/* --- TEXT REVERSE --- */
window.TOOL_RENDERERS['text-reverse'] = () => `
  <div class="panel">
    <label>Masukkan teks</label>
    <textarea id="trText" placeholder="Tulis teks..."></textarea>
    <div class="btn-row">
      <button class="btn" data-rev="char">Balik Karakter</button>
      <button class="btn" data-rev="word">Balik Kata</button>
      <button class="btn" data-rev="line">Balik Baris</button>
      <button class="btn primary" data-rev="copy">📋 Salin</button>
    </div>
  </div>`;
window.TOOL_INITS['text-reverse'] = () => {
  const ta = $('#trText');
  $$('#toolContent [data-rev]').forEach(b => on(b, 'click', async () => {
    const t = ta.value, r = b.dataset.rev;
    if(!t) return toast('Masukkan teks','err');
    if(r==='char') ta.value = t.split('').reverse().join('');
    else if(r==='word') ta.value = t.split(/\s+/).reverse().join(' ');
    else if(r==='line') ta.value = t.split('\n').reverse().join('\n');
    else if(r==='copy'){
      try { await navigator.clipboard.writeText(t); toast('Disalin ✅','ok'); } catch(e){}
      return;
    }
    toast('Dibalik ✅','ok');
  }));
};

/* --- REMOVE DUP --- */
window.TOOL_RENDERERS['remove-dup'] = () => `
  <div class="panel">
    <label>Masukkan baris teks</label>
    <textarea id="rdText" placeholder="baris 1&#10;baris 2&#10;baris 1"></textarea>
    <div class="btn-row"><button class="btn primary" id="rdGo">Hapus Duplikat</button></div>
    <div id="rdOut"></div>
  </div>`;
window.TOOL_INITS['remove-dup'] = () => {
  on($('#rdGo'), 'click', () => {
    const t = $('#rdText').value;
    const lines = t.split('\n');
    const uniq = [...new Set(lines)];
    const removed = lines.length - uniq.length;
    $('#rdText').value = uniq.join('\n');
    $('#rdOut').innerHTML = `<div class="result">
      <div class="kv"><span>Baris Awal</span><span>${lines.length}</span></div>
      <div class="kv"><span>Baris Unik</span><span class="big">${uniq.length}</span></div>
      <div class="kv"><span>Dihapus</span><span>${removed}</span></div>
    </div>`;
    toast('Duplikat dihapus ✅','ok');
  });
};

/* --- TEXT SORT --- */
window.TOOL_RENDERERS['text-sort'] = () => `
  <div class="panel">
    <label>Masukkan teks (1 per baris)</label>
    <textarea id="tsText" placeholder="banana&#10;apple&#10;cherry"></textarea>
    <div class="btn-row">
      <button class="btn" data-sort="asc">A→Z</button>
      <button class="btn" data-sort="desc">Z→A</button>
      <button class="btn" data-sort="num">Angka</button>
      <button class="btn" data-sort="len">Panjang</button>
    </div>
  </div>`;
window.TOOL_INITS['text-sort'] = () => {
  const ta = $('#tsText');
  $$('#toolContent [data-sort]').forEach(b => on(b, 'click', () => {
    const t = ta.value;
    if(!t) return toast('Masukkan teks','err');
    const lines = t.split('\n');
    const s = b.dataset.sort;
    if(s==='asc') lines.sort();
    else if(s==='desc') lines.sort().reverse();
    else if(s==='num') lines.sort((a,b)=>parseFloat(a)-parseFloat(b));
    else if(s==='len') lines.sort((a,b)=>a.length-b.length);
    ta.value = lines.join('\n');
    toast('Diurutkan ✅','ok');
  }));
};

/* --- TEXT CLEAN --- */
window.TOOL_RENDERERS['text-clean'] = () => `
  <div class="panel">
    <label>Masukkan teks</label>
    <textarea id="tclText"></textarea>
    <div class="btn-row">
      <button class="btn" data-cl="spaces">Hapus Spasi Berlebih</button>
      <button class="btn" data-cl="symbols">Hapus Simbol</button>
      <button class="btn" data-cl="numbers">Hapus Angka</button>
      <button class="btn primary" data-cl="all">Bersihkan Semua</button>
    </div>
  </div>`;
window.TOOL_INITS['text-clean'] = () => {
  const ta = $('#tclText');
  $$('#toolContent [data-cl]').forEach(b => on(b, 'click', () => {
    let t = ta.value;
    if(!t) return toast('Masukkan teks','err');
    const c = b.dataset.cl;
    if(c==='spaces') t = t.replace(/\s+/g,' ').trim();
    else if(c==='symbols') t = t.replace(/[^\w\s]/g,'');
    else if(c==='numbers') t = t.replace(/\d/g,'');
    else if(c==='all') t = t.replace(/[^\w\s]/g,'').replace(/\d/g,'').replace(/\s+/g,' ').trim();
    ta.value = t;
    toast('Dibersihkan ✅','ok');
  }));
};

/* --- TEXT REPEAT --- */
window.TOOL_RENDERERS['text-repeat'] = () => `
  <div class="panel">
    <label>Teks</label>
    <input type="text" id="trpText" value="Hello">
    <label style="margin-top:12px">Ulangi berapa kali</label>
    <input type="number" id="trpCount" value="5" min="1" max="1000">
    <div class="btn-row"><button class="btn primary" id="trpGo">Ulangi</button></div>
    <div id="trpOut" style="margin-top:12px"></div>
  </div>`;
window.TOOL_INITS['text-repeat'] = () => {
  on($('#trpGo'), 'click', () => {
    const t = $('#trpText').value;
    const n = Math.max(1, Math.min(1000, parseInt($('#trpCount').value) || 1));
    const result = Array(n).fill(t).join('\n');
    $('#trpOut').innerHTML = `<div class="result"><textarea readonly style="min-height:120px">${esc(result)}</textarea></div>`;
  });
};

/* --- FIND REPLACE --- */
window.TOOL_RENDERERS['find-replace'] = () => `
  <div class="panel">
    <label>Teks</label>
    <textarea id="frText"></textarea>
    <div class="row" style="margin-top:14px">
      <div><label>Cari</label><input type="text" id="frFind"></div>
      <div><label>Ganti dengan</label><input type="text" id="frRep"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="frGo">Ganti Semua</button></div>
    <div id="frOut"></div>
  </div>`;
window.TOOL_INITS['find-replace'] = () => {
  on($('#frGo'), 'click', () => {
    const t = $('#frText').value;
    const find = $('#frFind').value;
    const rep = $('#frRep').value;
    if(!find) return toast('Isi teks yang dicari','err');
    const count = t.split(find).length - 1;
    $('#frText').value = t.split(find).join(rep);
    $('#frOut').innerHTML = `<div class="result"><div class="kv"><span>Penggantian</span><span class="big">${count}</span></div></div>`;
    toast('Selesai ✅','ok');
  });
};

/* --- LOREM --- */
window.TOOL_RENDERERS['lorem'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Jumlah</label><input type="number" id="lorCount" value="50" min="1" max="1000"></div>
      <div><label>Jenis</label><select id="lorType"><option value="word">Kata</option><option value="sentence">Kalimat</option><option value="paragraph">Paragraf</option></select></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="lorGo">Generate</button></div>
    <div id="lorOut"></div>
  </div>`;
window.TOOL_INITS['lorem'] = () => {
  const words = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua'.split(' ');
  const rand = () => words[Math.floor(Math.random()*words.length)];
  on($('#lorGo'), 'click', () => {
    const n = Math.max(1, parseInt($('#lorCount').value) || 50);
    const type = $('#lorType').value;
    let result = '';
    if(type === 'word') result = Array(n).fill().map(rand).join(' ');
    else if(type === 'sentence'){
      const sents = [];
      for(let i=0;i<n;i++){
        const w = 8 + Math.floor(Math.random()*8);
        let s = Array(w).fill().map(rand).join(' ');
        s = s.charAt(0).toUpperCase() + s.slice(1) + '.';
        sents.push(s);
      }
      result = sents.join(' ');
    } else {
      const pars = [];
      for(let i=0;i<n;i++){
        const s = 3 + Math.floor(Math.random()*3);
        const sents = [];
        for(let j=0;j<s;j++){
          const w = 8 + Math.floor(Math.random()*10);
          let st = Array(w).fill().map(rand).join(' ');
          st = st.charAt(0).toUpperCase() + st.slice(1) + '.';
          sents.push(st);
        }
        pars.push(sents.join(' '));
      }
      result = pars.join('\n\n');
    }
    $('#lorOut').innerHTML = `<div class="result"><textarea readonly style="min-height:200px">${esc(result)}</textarea></div>`;
  });
};

/* --- TTS --- */
window.TOOL_RENDERERS['tts'] = () => `
  <div class="panel">
    <label>Teks yang akan dibacakan</label>
    <textarea id="ttsText"></textarea>
    <div class="row" style="margin-top:14px">
      <div><label>Suara</label><select id="ttsVoice"><option>Memuat...</option></select></div>
      <div><label>Kecepatan</label>
        <select id="ttsRate">
          <option value="0.5">Lambat</option>
          <option value="1" selected>Normal</option>
          <option value="1.5">Cepat</option>
          <option value="2">Sangat Cepat</option>
        </select>
      </div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="ttsPlay">▶️ Putar</button>
      <button class="btn" id="ttsPause">⏸️ Jeda</button>
      <button class="btn" id="ttsStop">⏹️ Stop</button>
    </div>
  </div>`;
window.TOOL_INITS['tts'] = () => {
  const text = $('#ttsText'), vSel = $('#ttsVoice'), rSel = $('#ttsRate');
  if(!text) return;
  function loadVoices(){
    if(!('speechSynthesis' in window)){ vSel.innerHTML = '<option>Tidak didukung</option>'; return; }
    const v = speechSynthesis.getVoices();
    if(!v.length){ vSel.innerHTML = '<option>Memuat...</option>'; return; }
    vSel.innerHTML = v.map((x,i) => `<option value="${i}">${esc(x.name)} (${x.lang})</option>`).join('');
  }
  if('speechSynthesis' in window){
    speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();
  } else loadVoices();
  on($('#ttsPlay'), 'click', () => {
    if(!('speechSynthesis' in window)) return toast('TTS tidak didukung','err');
    if(!text.value.trim()) return toast('Isi teks','err');
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.value);
    const vs = speechSynthesis.getVoices();
    const idx = parseInt(vSel.value);
    if(vs[idx]) u.voice = vs[idx];
    u.rate = parseFloat(rSel.value) || 1;
    u.lang = u.voice ? u.voice.lang : 'id-ID';
    speechSynthesis.speak(u);
    toast('Memutar ▶️','ok');
  });
  on($('#ttsPause'), 'click', () => {
    if(speechSynthesis.speaking && !speechSynthesis.paused){ speechSynthesis.pause(); toast('Dijeda'); }
    else if(speechSynthesis.paused){ speechSynthesis.resume(); toast('Dilanjutkan'); }
  });
  on($('#ttsStop'), 'click', () => { speechSynthesis.cancel(); toast('Dihentikan'); });
};

/* --- STT --- */
window.TOOL_RENDERERS['stt'] = () => `
  <div class="panel">
    <p style="color:var(--muted); font-size:13px; margin-bottom:12px">Rekam suara menggunakan mikrofon.</p>
    <div class="btn-row">
      <button class="btn primary" id="sttStart">🎤 Mulai</button>
      <button class="btn danger" id="sttStop">⏹️ Stop</button>
    </div>
    <label style="margin-top:14px">Hasil</label>
    <textarea id="sttText" style="min-height:150px"></textarea>
  </div>`;
window.TOOL_INITS['stt'] = () => {
  const recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  on($('#sttStart'), 'click', () => {
    if(!recognition) return toast('Browser tidak mendukung','err');
    rec = new recognition();
    rec.lang = 'id-ID';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = e => {
      let final = '';
      for(let i = e.resultIndex; i < e.results.length; i++){
        final += e.results[i][0].transcript;
      }
      $('#sttText').value = final;
    };
    rec.onerror = e => toast('Error: ' + e.error,'err');
    rec.start();
    toast('Mendengarkan... 🎤','ok');
  });
  on($('#sttStop'), 'click', () => {
    if(rec) rec.stop();
    toast('Dihentikan');
  });
};

/* --- PASSWORD --- */
window.TOOL_RENDERERS['pw-gen'] = () => `
  <div class="panel">
    <div class="pw-out" id="pwOut">Klik Generate</div>
    <div class="btn-row">
      <button class="btn primary" id="pwGo">🔐 Generate</button>
      <button class="btn" id="pwCopy">📋 Salin</button>
    </div>
    <div class="row" style="margin-top:14px">
      <div><label>Panjang (6–64)</label><input type="number" id="pwLen" value="16" min="6" max="64"></div>
      <div><label>Kekuatan</label><div class="pw-strength" id="pwStrength">—</div></div>
    </div>
    <div class="chips" style="margin-top:14px">
      <div class="chip on" data-pw="upper">A–Z</div>
      <div class="chip on" data-pw="lower">a–z</div>
      <div class="chip on" data-pw="num">0–9</div>
      <div class="chip on" data-pw="sym">!@#$</div>
    </div>
  </div>`;
window.TOOL_INITS['pw-gen'] = () => {
  const opts = { upper:true, lower:true, num:true, sym:true };
  const sets = {
    upper:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower:'abcdefghijklmnopqrstuvwxyz',
    num:'0123456789',
    sym:'!@#$%^&*()_+-=[]{}|;:,.<>?'
  };
  $$('#toolContent [data-pw]').forEach(c => on(c, 'click', () => {
    opts[c.dataset.pw] = !opts[c.dataset.pw];
    c.classList.toggle('on');
  }));
  on($('#pwGo'), 'click', () => {
    let chars = '';
    for(const k in opts) if(opts[k]) chars += sets[k];
    if(!chars) return toast('Pilih minimal 1 jenis','err');
    const len = Math.max(6, Math.min(64, parseInt($('#pwLen').value) || 16));
    let pw = '';
    const arr = new Uint32Array(len);
    if(window.crypto && crypto.getRandomValues) crypto.getRandomValues(arr);
    else for(let i=0;i<len;i++) arr[i] = Math.floor(Math.random()*1e9);
    for(let i=0;i<len;i++) pw += chars[arr[i] % chars.length];
    $('#pwOut').textContent = pw;
    let score = 0;
    if(len >= 8) score++;
    if(len >= 12) score++;
    if(len >= 16) score++;
    if(opts.upper && opts.lower) score++;
    if(opts.num) score++;
    if(opts.sym) score++;
    const st = $('#pwStrength');
    if(score <= 2){ st.textContent = 'Lemah'; st.style.color = 'var(--danger)'; }
    else if(score <= 4){ st.textContent = 'Sedang'; st.style.color = 'var(--warn)'; }
    else { st.textContent = 'Kuat'; st.style.color = 'var(--ok)'; }
  });
  on($('#pwCopy'), 'click', async () => {
    const pw = $('#pwOut').textContent;
    if(!pw || pw === 'Klik Generate') return toast('Generate dulu','err');
    try { await navigator.clipboard.writeText(pw); toast('Disalin ✅','ok'); } catch(e){}
  });
};

/* --- PASSWORD STRENGTH --- */
window.TOOL_RENDERERS['pw-strength'] = () => `
  <div class="panel">
    <label>Masukkan password</label>
    <input type="text" id="pwsInput" placeholder="Ketik password...">
    <div id="pwsOut" style="margin-top:14px"></div>
  </div>`;
window.TOOL_INITS['pw-strength'] = () => {
  const inp = $('#pwsInput');
  on(inp, 'input', () => {
    const p = inp.value;
    if(!p){ $('#pwsOut').innerHTML = ''; return; }
    let score = 0;
    const checks = [];
    if(p.length >= 8){ score++; checks.push('✓ Minimal 8 karakter'); } else checks.push('✗ Kurang dari 8 karakter');
    if(p.length >= 12){ score++; checks.push('✓ Minimal 12 karakter'); }
    if(/[A-Z]/.test(p)){ score++; checks.push('✓ Ada huruf besar'); } else checks.push('✗ Tidak ada huruf besar');
    if(/[a-z]/.test(p)){ score++; checks.push('✓ Ada huruf kecil'); } else checks.push('✗ Tidak ada huruf kecil');
    if(/\d/.test(p)){ score++; checks.push('✓ Ada angka'); } else checks.push('✗ Tidak ada angka');
    if(/[^a-zA-Z0-9]/.test(p)){ score++; checks.push('✓ Ada simbol'); } else checks.push('✗ Tidak ada simbol');
    let label, color;
    if(score <= 2){ label='Lemah'; color='var(--danger)'; }
    else if(score <= 4){ label='Sedang'; color='var(--warn)'; }
    else if(score <= 5){ label='Kuat'; color='var(--ok)'; }
    else { label='Sangat Kuat'; color='var(--ok)'; }
    $('#pwsOut').innerHTML = `<div class="result">
      <div class="kv"><span>Kekuatan</span><span style="color:${color}; font-weight:800; font-size:16px">${label}</span></div>
      <div style="margin-top:10px; font-size:12.5px; line-height:1.8">${checks.map(c => `<div>${c}</div>`).join('')}</div>
    </div>`;
  });
};

/* --- QR GEN --- */
window.TOOL_RENDERERS['qr-gen'] = () => `
  <div class="panel">
    <label>Isi QR Code</label>
    <textarea id="qrText" placeholder="https://contoh.com atau teks apapun..."></textarea>
    <div class="row" style="margin-top:14px">
      <div><label>Ukuran</label>
        <select id="qrSize">
          <option value="200">200 px</option>
          <option value="300" selected>300 px</option>
          <option value="400">400 px</option>
        </select>
      </div>
      <div><label>Warna</label>
        <select id="qrColor">
          <option value="#000000">Hitam</option>
          <option value="#1e40af">Royal Blue</option>
          <option value="#7c3aed">Ungu</option>
          <option value="#059669">Hijau</option>
        </select>
      </div>
    </div>
    <div class="btn-row"><button class="btn primary" id="qrGo">🔳 Buat QR</button></div>
    <div id="qrPreview"></div>
    <div class="btn-row hidden" id="qrDlRow">
      <button class="btn" id="qrDl">⬇️ Download PNG</button>
    </div>
  </div>`;
window.TOOL_INITS['qr-gen'] = () => {
  let qrC = null;
  on($('#qrGo'), 'click', async () => {
    const text = $('#qrText').value.trim();
    if(!text) return toast('Isi teks dulu','err');
    const size = parseInt($('#qrSize').value) || 300;
    const color = $('#qrColor').value;
    const box = $('#qrPreview');
    const btn = $('#qrGo'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Membuat...';
    try {
      if(typeof window.QRCode === 'undefined'){
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js');
      }
      if(typeof window.QRCode === 'undefined') throw new Error('QR lib gagal');
      box.innerHTML = '';
      new QRCode(box,{ text, width:size, height:size, colorDark:color, colorLight:'#ffffff', correctLevel: QRCode.CorrectLevel.H });
      await new Promise(r => setTimeout(r, 250));
      qrC = box.querySelector('canvas');
      $('#qrDlRow').classList.remove('hidden');
      toast('QR berhasil ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
  on($('#qrDl'), 'click', () => {
    const c = qrC || $('#qrPreview canvas');
    if(!c) return toast('Buat QR dulu','err');
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = 'qrcode.png';
    a.click();
    toast('Diunduh ✅','ok');
  });
};

/* --- QR READER --- */
window.TOOL_RENDERERS['qr-reader'] = () => `
  <div class="panel">
    <div class="drop" id="qrReadDrop">
      <span class="dico">📷</span>
      <p>Klik atau drop gambar QR</p>
      <small>JPG · PNG</small>
    </div>
    <input type="file" id="qrReadInput" accept="image/*" class="hidden">
    <div class="btn-row"><button class="btn primary" id="qrReadGo">Baca QR</button></div>
    <div id="qrReadResult"></div>
  </div>`;
window.TOOL_INITS['qr-reader'] = () => {
  let file = null;
  const input = $('#qrReadInput'), drop = $('#qrReadDrop'), result = $('#qrReadResult');
  const setF = f => {
    if(!f || !f.type.startsWith('image/')) return toast('File harus gambar','err');
    file = f;
    drop.querySelector('p').textContent = '✓ ' + f.name;
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { setF(e.target.files[0]); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); setF(e.dataTransfer.files[0]); });
  on($('#qrReadGo'), 'click', async () => {
    if(!file) return toast('Pilih gambar','err');
    try {
      if(!window.jsQR) await loadScript('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js');
      const du = await fileToDataUrl(file);
      const img = await loadImage(du);
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, c.width, c.height);
      const code = jsQR(imageData.data, c.width, c.height);
      if(code && code.data){
        result.innerHTML = `<div class="result"><div class="kv"><span>Hasil</span><span class="big">${esc(code.data)}</span></div></div>`;
        toast('QR berhasil dibaca ✅','ok');
      } else {
        result.innerHTML = '<div class="result" style="color:var(--danger)">QR tidak ditemukan.</div>';
      }
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
  });
};

/* --- BARCODE --- */
window.TOOL_RENDERERS['barcode-gen'] = () => `
  <div class="panel">
    <label>Kode barcode (angka)</label>
    <input type="text" id="bcInput" value="1234567890">
    <div class="btn-row"><button class="btn primary" id="bcGo">Generate Barcode</button></div>
    <div id="barcodePreview"></div>
    <div class="btn-row hidden" id="bcDlRow">
      <button class="btn" id="bcDl">⬇️ Download PNG</button>
    </div>
  </div>`;
window.TOOL_INITS['barcode-gen'] = () => {
  on($('#bcGo'), 'click', async () => {
    const code = $('#bcInput').value.trim();
    if(!code) return toast('Isi kode','err');
    const box = $('#barcodePreview');
    const btn = $('#bcGo'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Memuat...';
    try {
      if(typeof JsBarcode === 'undefined'){
        await loadScript('https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js');
      }
      box.innerHTML = '<canvas id="bcCanvas"></canvas>';
      JsBarcode('#bcCanvas', code, { format:'CODE128', width:2, height:80, displayValue:true });
      $('#bcDlRow').classList.remove('hidden');
      toast('Barcode berhasil ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
  on($('#bcDl'), 'click', () => {
    const c = $('#bcCanvas');
    if(!c) return toast('Generate dulu','err');
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = 'barcode.png';
    a.click();
  });
};

/* --- URL ENCODE/DECODE --- */
window.TOOL_RENDERERS['url-encode'] = () => `
  <div class="panel">
    <label>URL / Teks</label>
    <textarea id="ueInput"></textarea>
    <div class="btn-row"><button class="btn primary" id="ueGo">Encode URL</button></div>
    <label style="margin-top:14px">Hasil</label>
    <textarea id="ueOutput" readonly></textarea>
  </div>`;
window.TOOL_INITS['url-encode'] = () => {
  on($('#ueGo'), 'click', () => {
    const v = $('#ueInput').value;
    if(!v) return toast('Isi teks','err');
    $('#ueOutput').value = encodeURIComponent(v);
    toast('Berhasil ✅','ok');
  });
};

window.TOOL_RENDERERS['url-decode'] = () => `
  <div class="panel">
    <label>URL / Teks Encoded</label>
    <textarea id="udInput"></textarea>
    <div class="btn-row"><button class="btn primary" id="udGo">Decode URL</button></div>
    <label style="margin-top:14px">Hasil</label>
    <textarea id="udOutput" readonly></textarea>
  </div>`;
window.TOOL_INITS['url-decode'] = () => {
  on($('#udGo'), 'click', () => {
    const v = $('#udInput').value;
    if(!v) return toast('Isi teks','err');
    try { $('#udOutput').value = decodeURIComponent(v); toast('Berhasil ✅','ok'); }
    catch(e) { toast('Gagal decode','err'); }
  });
};

/* --- BASE64 --- */
window.TOOL_RENDERERS['b64-encode'] = () => `
  <div class="panel">
    <label>Teks</label>
    <textarea id="beInput"></textarea>
    <div class="btn-row"><button class="btn primary" id="beGo">Encode</button></div>
    <label style="margin-top:14px">Hasil</label>
    <textarea id="beOutput" readonly></textarea>
  </div>`;
window.TOOL_INITS['b64-encode'] = () => {
  on($('#beGo'), 'click', () => {
    const v = $('#beInput').value;
    if(!v) return toast('Isi teks','err');
    try { $('#beOutput').value = btoa(unescape(encodeURIComponent(v))); toast('Berhasil ✅','ok'); }
    catch(e) { toast('Gagal encode','err'); }
  });
};

window.TOOL_RENDERERS['b64-decode'] = () => `
  <div class="panel">
    <label>Base64</label>
    <textarea id="bdInput"></textarea>
    <div class="btn-row"><button class="btn primary" id="bdGo">Decode</button></div>
    <label style="margin-top:14px">Hasil</label>
    <textarea id="bdOutput" readonly></textarea>
  </div>`;
window.TOOL_INITS['b64-decode'] = () => {
  on($('#bdGo'), 'click', () => {
    const v = $('#bdInput').value.trim();
    if(!v) return toast('Isi teks','err');
    try { $('#bdOutput').value = decodeURIComponent(escape(atob(v))); toast('Berhasil ✅','ok'); }
    catch(e) { toast('Bukan Base64 valid','err'); }
  });
};

/* --- IMAGE TOOLS --- */
window.TOOL_RENDERERS['image-compressor'] = () => `
  <div class="panel">
    <div class="drop" id="compDrop">
      <span class="dico">🖼️</span>
      <p>Klik atau drop gambar</p>
      <small>JPG · PNG · WEBP</small>
    </div>
    <input type="file" id="compInput" accept="image/*" class="hidden">
    <div class="row" style="margin-top:14px">
      <div><label>Kualitas (10–100)</label><input type="number" id="compQuality" value="70" min="10" max="100"></div>
      <div><label>Format Output</label>
        <select id="compFormat">
          <option value="image/jpeg">JPEG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WEBP</option>
        </select>
      </div>
    </div>
    <div class="btn-row"><button class="btn primary" id="compGo">Kompres</button></div>
    <div id="compResult"></div>
  </div>`;
window.TOOL_INITS['image-compressor'] = () => {
  let file = null, origSize = 0;
  const input = $('#compInput'), drop = $('#compDrop'), result = $('#compResult');
  const setF = f => {
    if(!f || !f.type.startsWith('image/')) return toast('File harus gambar','err');
    file = f; origSize = f.size;
    drop.querySelector('p').textContent = '✓ ' + f.name;
    drop.querySelector('small').textContent = (f.size/1024).toFixed(1) + ' KB';
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { setF(e.target.files[0]); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); setF(e.dataTransfer.files[0]); });
  on($('#compGo'), 'click', async () => {
    if(!file) return toast('Pilih gambar','err');
    const q = Math.max(10, Math.min(100, parseInt($('#compQuality').value) || 70));
    const fmt = $('#compFormat').value;
    const btn = $('#compGo'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Memproses...';
    try {
      const du = await fileToDataUrl(file);
      const img = await loadImage(du);
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d');
      if(fmt === 'image/jpeg'){ ctx.fillStyle='#fff'; ctx.fillRect(0,0,c.width,c.height); }
      ctx.drawImage(img,0,0);
      const out = c.toDataURL(fmt, q/100);
      const blob = dataUrlToBlob(out);
      const saved = ((1 - blob.size/origSize)*100).toFixed(1);
      const dl = URL.createObjectURL(blob);
      const ext = fmt.split('/')[1];
      result.innerHTML = `<div class="result">
        <div class="kv"><span>Ukuran Asli</span><span>${(origSize/1024).toFixed(1)} KB</span></div>
        <div class="kv"><span>Ukuran Baru</span><span style="color:var(--ok)">${(blob.size/1024).toFixed(1)} KB</span></div>
        <div class="kv"><span>Penghematan</span><span>${saved}%</span></div>
      </div>
      <img class="preview-img" src="${out}">
      <div class="btn-row"><a class="btn primary" href="${dl}" download="compressed.${ext}" style="text-decoration:none">⬇️ Download</a></div>`;
      toast('Berhasil ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
};

window.TOOL_RENDERERS['image-resizer'] = () => `
  <div class="panel">
    <div class="drop" id="resDrop">
      <span class="dico">📐</span>
      <p>Klik atau drop gambar</p>
      <small>JPG · PNG · WEBP</small>
    </div>
    <input type="file" id="resInput" accept="image/*" class="hidden">
    <div class="row" style="margin-top:14px">
      <div><label>Lebar (px)</label><input type="number" id="resW" placeholder="800"></div>
      <div><label>Tinggi (px)</label><input type="number" id="resH" placeholder="600"></div>
    </div>
    <div class="chips">
      <div class="chip" data-w="1920">Full HD</div>
      <div class="chip" data-w="1280">HD</div>
      <div class="chip" data-w="800">Medium</div>
      <div class="chip" data-w="400">Small</div>
    </div>
    <div class="btn-row"><button class="btn primary" id="resGo">Resize</button></div>
    <div id="resResult"></div>
  </div>`;
window.TOOL_INITS['image-resizer'] = () => {
  let file = null;
  const input = $('#resInput'), drop = $('#resDrop'), result = $('#resResult');
  const setF = f => {
    if(!f || !f.type.startsWith('image/')) return toast('File harus gambar','err');
    file = f;
    drop.querySelector('p').textContent = '✓ ' + f.name;
    drop.querySelector('small').textContent = (f.size/1024).toFixed(1) + ' KB';
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { setF(e.target.files[0]); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); setF(e.dataTransfer.files[0]); });
  $$('#toolContent [data-w]').forEach(c => on(c, 'click', () => {
    $('#resW').value = c.dataset.w;
    $('#resH').value = '';
    $$('#toolContent [data-w]').forEach(x => x.classList.remove('on'));
    c.classList.add('on');
  }));
  on($('#resGo'), 'click', async () => {
    if(!file) return toast('Pilih gambar','err');
    let w = parseInt($('#resW').value) || 0;
    let h = parseInt($('#resH').value) || 0;
    if(!w && !h) return toast('Isi lebar atau tinggi','err');
    const btn = $('#resGo'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Memproses...';
    try {
      const du = await fileToDataUrl(file);
      const img = await loadImage(du);
      if(!w) w = Math.round(img.width * (h/img.height));
      if(!h) h = Math.round(img.height * (w/img.width));
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);
      const out = c.toDataURL('image/png');
      const blob = dataUrlToBlob(out);
      const dl = URL.createObjectURL(blob);
      result.innerHTML = `<div class="result">
        <div class="kv"><span>Dimensi Asli</span><span>${img.width} × ${img.height}</span></div>
        <div class="kv"><span>Dimensi Baru</span><span style="color:var(--ok)">${w} × ${h}</span></div>
      </div>
      <img class="preview-img" src="${out}">
      <div class="btn-row"><a class="btn primary" href="${dl}" download="resized-${w}x${h}.png" style="text-decoration:none">⬇️ Download</a></div>`;
      toast('Berhasil ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
};

window.TOOL_RENDERERS['image-rotator'] = () => `
  <div class="panel">
    <div class="drop" id="rotDrop">
      <span class="dico">🔄</span>
      <p>Klik atau drop gambar</p>
      <small>JPG · PNG · WEBP</small>
    </div>
    <input type="file" id="rotInput" accept="image/*" class="hidden">
    <div class="btn-row">
      <button class="btn" data-rot="90">↻ 90°</button>
      <button class="btn" data-rot="180">↻ 180°</button>
      <button class="btn" data-rot="270">↻ 270°</button>
    </div>
    <div id="rotResult"></div>
  </div>`;
window.TOOL_INITS['image-rotator'] = () => {
  let file = null;
  const input = $('#rotInput'), drop = $('#rotDrop'), result = $('#rotResult');
  const setF = f => {
    if(!f || !f.type.startsWith('image/')) return toast('File harus gambar','err');
    file = f;
    drop.querySelector('p').textContent = '✓ ' + f.name;
    drop.querySelector('small').textContent = (f.size/1024).toFixed(1) + ' KB';
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { setF(e.target.files[0]); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); setF(e.dataTransfer.files[0]); });
  $$('#toolContent [data-rot]').forEach(b => on(b, 'click', async () => {
    if(!file) return toast('Pilih gambar dulu','err');
    const deg = parseInt(b.dataset.rot);
    try {
      const du = await fileToDataUrl(file);
      const img = await loadImage(du);
      const rad = deg * Math.PI / 180;
      const swap = Math.abs(deg) % 180 === 90;
      const c = document.createElement('canvas');
      c.width = swap ? img.height : img.width;
      c.height = swap ? img.width : img.height;
      const ctx = c.getContext('2d');
      ctx.translate(c.width/2, c.height/2);
      ctx.rotate(rad);
      ctx.drawImage(img, -img.width/2, -img.height/2);
      const out = c.toDataURL('image/png');
      const blob = dataUrlToBlob(out);
      const dl = URL.createObjectURL(blob);
      result.innerHTML = `<img class="preview-img" src="${out}">
        <div class="btn-row"><a class="btn primary" href="${dl}" download="rotated.png" style="text-decoration:none">⬇️ Download</a></div>`;
      toast('Berhasil diputar ✅','ok');
    } catch(err) { toast('Gagal','err'); }
  }));
};

window.TOOL_RENDERERS['image-converter'] = () => `
  <div class="panel">
    <div class="drop" id="cvDrop">
      <span class="dico">🔀</span>
      <p>Klik atau drop gambar</p>
      <small>JPG · PNG · WEBP</small>
    </div>
    <input type="file" id="cvInput" accept="image/*" class="hidden">
    <label style="margin-top:14px">Format Output</label>
    <select id="cvFormat">
      <option value="image/png">PNG</option>
      <option value="image/jpeg">JPEG</option>
      <option value="image/webp">WEBP</option>
    </select>
    <div class="btn-row"><button class="btn primary" id="cvGo">Konversi</button></div>
    <div id="cvResult"></div>
  </div>`;
window.TOOL_INITS['image-converter'] = () => {
  let file = null;
  const input = $('#cvInput'), drop = $('#cvDrop'), result = $('#cvResult');
  const setF = f => {
    if(!f || !f.type.startsWith('image/')) return toast('File harus gambar','err');
    file = f;
    drop.querySelector('p').textContent = '✓ ' + f.name;
    drop.querySelector('small').textContent = (f.size/1024).toFixed(1) + ' KB';
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { setF(e.target.files[0]); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); setF(e.dataTransfer.files[0]); });
  on($('#cvGo'), 'click', async () => {
    if(!file) return toast('Pilih gambar','err');
    const fmt = $('#cvFormat').value;
    try {
      const du = await fileToDataUrl(file);
      const img = await loadImage(du);
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d');
      if(fmt === 'image/jpeg'){ ctx.fillStyle='#fff'; ctx.fillRect(0,0,c.width,c.height); }
      ctx.drawImage(img,0,0);
      const out = c.toDataURL(fmt, 0.95);
      const blob = dataUrlToBlob(out);
      const dl = URL.createObjectURL(blob);
      const ext = fmt.split('/')[1];
      result.innerHTML = `<div class="result">
        <div class="kv"><span>Format Asli</span><span>${file.type}</span></div>
        <div class="kv"><span>Format Baru</span><span>${fmt}</span></div>
        <div class="kv"><span>Ukuran Baru</span><span>${(blob.size/1024).toFixed(1)} KB</span></div>
      </div>
      <img class="preview-img" src="${out}">
      <div class="btn-row"><a class="btn primary" href="${dl}" download="converted.${ext}" style="text-decoration:none">⬇️ Download</a></div>`;
      toast('Berhasil dikonversi ✅','ok');
    } catch(err) { toast('Gagal','err'); }
  });
};

window.TOOL_RENDERERS['image-filters'] = () => `
  <div class="panel">
    <div class="drop" id="flDrop">
      <span class="dico">🎭</span>
      <p>Klik atau drop gambar</p>
      <small>JPG · PNG · WEBP</small>
    </div>
    <input type="file" id="flInput" accept="image/*" class="hidden">
    <div class="chips">
      <div class="chip" data-flt="none">None</div>
      <div class="chip" data-flt="grayscale(1)">Grayscale</div>
      <div class="chip" data-flt="sepia(1)">Sepia</div>
      <div class="chip" data-flt="invert(1)">Invert</div>
      <div class="chip" data-flt="blur(3px)">Blur</div>
      <div class="chip" data-flt="brightness(1.4)">Bright</div>
      <div class="chip" data-flt="contrast(1.5)">Contrast</div>
    </div>
    <div class="btn-row"><button class="btn primary" id="flApply">Terapkan</button></div>
    <div id="flResult"></div>
  </div>`;
window.TOOL_INITS['image-filters'] = () => {
  let file = null, currentFilter = 'none';
  const input = $('#flInput'), drop = $('#flDrop'), result = $('#flResult');
  const setF = f => {
    if(!f || !f.type.startsWith('image/')) return toast('File harus gambar','err');
    file = f;
    drop.querySelector('p').textContent = '✓ ' + f.name;
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { setF(e.target.files[0]); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); setF(e.dataTransfer.files[0]); });
  $$('#toolContent [data-flt]').forEach(c => on(c, 'click', () => {
    currentFilter = c.dataset.flt;
    $$('#toolContent [data-flt]').forEach(x => x.classList.remove('on'));
    c.classList.add('on');
  }));
  on($('#flApply'), 'click', async () => {
    if(!file) return toast('Pilih gambar','err');
    try {
      const du = await fileToDataUrl(file);
      const img = await loadImage(du);
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.filter = currentFilter === 'none' ? 'none' : currentFilter;
      ctx.drawImage(img, 0, 0);
      const out = c.toDataURL('image/png');
      const blob = dataUrlToBlob(out);
      const dl = URL.createObjectURL(blob);
      result.innerHTML = `<img class="preview-img" src="${out}">
        <div class="btn-row"><a class="btn primary" href="${dl}" download="filtered.png" style="text-decoration:none">⬇️ Download</a></div>`;
      toast('Filter diterapkan ✅','ok');
    } catch(err) { toast('Gagal','err'); }
  });
};

window.TOOL_RENDERERS['image-cropper'] = () => `
  <div class="panel">
    <div class="drop" id="crDrop">
      <span class="dico">✂️</span>
      <p>Klik atau drop gambar</p>
      <small>JPG · PNG · WEBP</small>
    </div>
    <input type="file" id="crInput" accept="image/*" class="hidden">
    <div class="row3" style="margin-top:14px">
      <div><label>X</label><input type="number" id="crX" value="0"></div>
      <div><label>Y</label><input type="number" id="crY" value="0"></div>
      <div><label>Ukuran (px)</label><input type="number" id="crSize" value="200"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="crGo">Crop</button></div>
    <div id="crResult"></div>
  </div>`;
window.TOOL_INITS['image-cropper'] = () => {
  let file = null;
  const input = $('#crInput'), drop = $('#crDrop'), result = $('#crResult');
  const setF = f => {
    if(!f || !f.type.startsWith('image/')) return toast('File harus gambar','err');
    file = f;
    drop.querySelector('p').textContent = '✓ ' + f.name;
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { setF(e.target.files[0]); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); setF(e.dataTransfer.files[0]); });
  on($('#crGo'), 'click', async () => {
    if(!file) return toast('Pilih gambar','err');
    try {
      const du = await fileToDataUrl(file);
      const img = await loadImage(du);
      const x = parseInt($('#crX').value) || 0;
      const y = parseInt($('#crY').value) || 0;
      const size = parseInt($('#crSize').value) || 200;
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      c.getContext('2d').drawImage(img, x, y, size, size, 0, 0, size, size);
      const out = c.toDataURL('image/png');
      const blob = dataUrlToBlob(out);
      const dl = URL.createObjectURL(blob);
      result.innerHTML = `<img class="preview-img" src="${out}">
        <div class="btn-row"><a class="btn primary" href="${dl}" download="cropped.png" style="text-decoration:none">⬇️ Download</a></div>`;
      toast('Berhasil di-crop ✅','ok');
    } catch(err) { toast('Gagal','err'); }
  });
};

window.TOOL_RENDERERS['photo-editor'] = () => `
  <div class="panel">
    <div class="drop" id="peDrop">
      <span class="dico">🎨</span>
      <p>Klik atau drop gambar</p>
      <small>JPG · PNG · WEBP</small>
    </div>
    <input type="file" id="peInput" accept="image/*" class="hidden">
    <div class="row" style="margin-top:14px">
      <div><label>Brightness</label><input type="range" id="peBright" min="0" max="200" value="100"></div>
      <div><label>Contrast</label><input type="range" id="peContrast" min="0" max="200" value="100"></div>
    </div>
    <div class="row" style="margin-top:14px">
      <div><label>Saturation</label><input type="range" id="peSat" min="0" max="200" value="100"></div>
      <div><label>Blur</label><input type="range" id="peBlur" min="0" max="10" value="0"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="peApply">Terapkan</button></div>
    <div id="peResult"></div>
  </div>`;
window.TOOL_INITS['photo-editor'] = () => {
  let file = null;
  const input = $('#peInput'), drop = $('#peDrop'), result = $('#peResult');
  const setF = f => {
    if(!f || !f.type.startsWith('image/')) return toast('File harus gambar','err');
    file = f;
    drop.querySelector('p').textContent = '✓ ' + f.name;
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { setF(e.target.files[0]); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); setF(e.dataTransfer.files[0]); });
  on($('#peApply'), 'click', async () => {
    if(!file) return toast('Pilih gambar','err');
    try {
      const du = await fileToDataUrl(file);
      const img = await loadImage(du);
      const br = $('#peBright').value/100;
      const ct = $('#peContrast').value/100;
      const st = $('#peSat').value/100;
      const bl = $('#peBlur').value;
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.filter = `brightness(${br}) contrast(${ct}) saturate(${st}) blur(${bl}px)`;
      ctx.drawImage(img, 0, 0);
      const out = c.toDataURL('image/png');
      const blob = dataUrlToBlob(out);
      const dl = URL.createObjectURL(blob);
      result.innerHTML = `<img class="preview-img" src="${out}">
        <div class="btn-row"><a class="btn primary" href="${dl}" download="edited.png" style="text-decoration:none">⬇️ Download</a></div>`;
      toast('Diedit ✅','ok');
    } catch(err) { toast('Gagal','err'); }
  });
};

window.TOOL_RENDERERS['watermark'] = () => `
  <div class="panel">
    <div class="drop" id="wmDrop">
      <span class="dico">💧</span>
      <p>Klik atau drop gambar</p>
      <small>JPG · PNG · WEBP</small>
    </div>
    <input type="file" id="wmInput" accept="image/*" class="hidden">
    <label style="margin-top:14px">Teks Watermark</label>
    <input type="text" id="wmText" value="© ALLTOOLS HUB">
    <div class="btn-row"><button class="btn primary" id="wmGo">Terapkan</button></div>
    <div id="wmResult"></div>
  </div>`;
window.TOOL_INITS['watermark'] = () => {
  let file = null;
  const input = $('#wmInput'), drop = $('#wmDrop'), result = $('#wmResult');
  const setF = f => {
    if(!f || !f.type.startsWith('image/')) return toast('File harus gambar','err');
    file = f;
    drop.querySelector('p').textContent = '✓ ' + f.name;
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { setF(e.target.files[0]); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); setF(e.dataTransfer.files[0]); });
  on($('#wmGo'), 'click', async () => {
    if(!file) return toast('Pilih gambar','err');
    const wmText = $('#wmText').value || '© ALLTOOLS HUB';
    try {
      const du = await fileToDataUrl(file);
      const img = await loadImage(du);
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      ctx.font = `${Math.max(14, img.width/30)}px Arial`;
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 2;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.strokeText(wmText, img.width - 20, img.height - 20);
      ctx.fillText(wmText, img.width - 20, img.height - 20);
      const out = c.toDataURL('image/png');
      const blob = dataUrlToBlob(out);
      const dl = URL.createObjectURL(blob);
      result.innerHTML = `<img class="preview-img" src="${out}">
        <div class="btn-row"><a class="btn primary" href="${dl}" download="watermarked.png" style="text-decoration:none">⬇️ Download</a></div>`;
      toast('Watermark ditambahkan ✅','ok');
    } catch(err) { toast('Gagal','err'); }
  });
};

window.TOOL_RENDERERS['photo-collage'] = () => `
  <div class="panel">
    <div class="drop" id="clgDrop">
      <span class="dico">🖼️</span>
      <p>Klik atau drop beberapa gambar</p>
      <small>Bisa banyak file</small>
    </div>
    <input type="file" id="clgInput" accept="image/*" multiple class="hidden">
    <div id="clgList" style="margin-top:10px"></div>
    <div class="btn-row"><button class="btn primary" id="clgGo">Buat Collage</button></div>
    <div id="clgResult"></div>
  </div>`;
window.TOOL_INITS['photo-collage'] = () => {
  let files = [];
  const input = $('#clgInput'), drop = $('#clgDrop'), list = $('#clgList'), result = $('#clgResult');
  const add = fl => {
    for(const f of fl) if(f.type.startsWith('image/')) files.push(f);
    renderList();
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { add(e.target.files); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); add(e.dataTransfer.files); });
  const renderList = () => {
    list.innerHTML = files.map((f,i) => `<div style="padding:8px 12px; background:var(--panel2); border:1px solid var(--border); border-radius:8px; margin-bottom:6px; font-size:12px; display:flex; justify-content:space-between"><span>${i+1}. ${esc(f.name)}</span><button class="btn xs" data-rm="${i}">Hapus</button></div>`).join('');
    $$('#clgList [data-rm]').forEach(b => on(b, 'click', () => { files.splice(parseInt(b.dataset.rm),1); renderList(); }));
  };
  on($('#clgGo'), 'click', async () => {
    if(files.length < 2) return toast('Pilih minimal 2 gambar','err');
    try {
      const imgs = [];
      for(const f of files){ const du = await fileToDataUrl(f); imgs.push(await loadImage(du)); }
      const cols = Math.ceil(Math.sqrt(imgs.length));
      const cell = 300;
      const c = document.createElement('canvas');
      c.width = cols * cell; c.height = Math.ceil(imgs.length/cols) * cell;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0,0,c.width,c.height);
      imgs.forEach((img, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        const ratio = Math.min(cell/img.width, cell/img.height);
        const w = img.width * ratio, h = img.height * ratio;
        ctx.drawImage(img, col*cell + (cell-w)/2, row*cell + (cell-h)/2, w, h);
      });
      const out = c.toDataURL('image/png');
      const blob = dataUrlToBlob(out);
      const dl = URL.createObjectURL(blob);
      result.innerHTML = `<img class="preview-img" src="${out}">
        <div class="btn-row"><a class="btn primary" href="${dl}" download="collage.png" style="text-decoration:none">⬇️ Download</a></div>`;
      toast('Collage dibuat ✅','ok');
    } catch(err) { toast('Gagal','err'); }
  });
};

window.TOOL_RENDERERS['bg-remover'] = () => `
  <div class="panel">
    <p style="color:var(--muted); font-size:13px; margin-bottom:12px">Hapus latar belakang polos dari gambar.</p>
    <div class="drop" id="bgDrop">
      <span class="dico">🖼️</span>
      <p>Klik atau drop gambar</p>
      <small>JPG · PNG · WEBP</small>
    </div>
    <input type="file" id="bgInput" accept="image/*" class="hidden">
    <div class="btn-row"><button class="btn primary" id="bgGo">Hapus Background</button></div>
    <div id="bgResult"></div>
  </div>`;
window.TOOL_INITS['bg-remover'] = () => {
  let file = null;
  const input = $('#bgInput'), drop = $('#bgDrop'), result = $('#bgResult');
  const setF = f => {
    if(!f || !f.type.startsWith('image/')) return toast('File harus gambar','err');
    file = f;
    drop.querySelector('p').textContent = '✓ ' + f.name;
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { setF(e.target.files[0]); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); setF(e.dataTransfer.files[0]); });
  on($('#bgGo'), 'click', async () => {
    if(!file) return toast('Pilih gambar','err');
    try {
      const du = await fileToDataUrl(file);
      const img = await loadImage(du);
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, c.width, c.height);
      const data = imgData.data;
      const r0 = data[0], g0 = data[1], b0 = data[2];
      const tol = 60;
      for(let i = 0; i < data.length; i += 4){
        const dr = Math.abs(data[i]-r0), dg = Math.abs(data[i+1]-g0), db = Math.abs(data[i+2]-b0);
        if(dr < tol && dg < tol && db < tol) data[i+3] = 0;
      }
      ctx.putImageData(imgData, 0, 0);
      const out = c.toDataURL('image/png');
      const blob = dataUrlToBlob(out);
      const dl = URL.createObjectURL(blob);
      result.innerHTML = `<img class="preview-img" src="${out}" style="background:repeating-conic-gradient(#ddd 0% 25%, #fff 0% 50%) 50% / 20px 20px">
        <div class="btn-row"><a class="btn primary" href="${dl}" download="no-bg.png" style="text-decoration:none">⬇️ Download PNG</a></div>`;
      toast('Background dihapus ✅','ok');
    } catch(err) { toast('Gagal','err'); }
  });
};

window.TOOL_RENDERERS['image-ocr'] = () => `
  <div class="panel">
    <p style="color:var(--muted); font-size:13px; margin-bottom:12px">Ekstrak teks dari gambar (Tesseract.js).</p>
    <div class="drop" id="ocrDrop">
      <span class="dico">🔍</span>
      <p>Klik atau drop gambar berisi teks</p>
      <small>JPG · PNG</small>
    </div>
    <input type="file" id="ocrInput" accept="image/*" class="hidden">
    <div class="btn-row"><button class="btn primary" id="ocrGo">Ekstrak Teks</button></div>
    <div id="ocrResult"></div>
  </div>`;
window.TOOL_INITS['image-ocr'] = () => {
  let file = null;
  const input = $('#ocrInput'), drop = $('#ocrDrop'), result = $('#ocrResult');
  const setF = f => {
    if(!f || !f.type.startsWith('image/')) return toast('File harus gambar','err');
    file = f;
    drop.querySelector('p').textContent = '✓ ' + f.name;
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { setF(e.target.files[0]); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); setF(e.dataTransfer.files[0]); });
  on($('#ocrGo'), 'click', async () => {
    if(!file) return toast('Pilih gambar','err');
    const btn = $('#ocrGo'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Memproses...';
    try {
      if(typeof Tesseract === 'undefined'){
        await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
      }
      result.innerHTML = '<div class="result">⏳ Menganalisis gambar...</div>';
      const { data } = await Tesseract.recognize(file, 'eng+ind');
      result.innerHTML = `<div class="result">
        <div class="kv"><span>Confidence</span><span>${data.confidence.toFixed(1)}%</span></div>
        <textarea readonly style="min-height:160px; margin-top:10px">${esc(data.text)}</textarea>
      </div>`;
      toast('OCR selesai ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); result.innerHTML = ''; }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
};

/* --- PDF TOOLS --- */
window.TOOL_RENDERERS['foto-pdf'] = () => `
  <div class="panel">
    <div class="drop" id="pdfDrop">
      <span class="dico">📄</span>
      <p>Klik atau drop gambar</p>
      <small>JPG · PNG · WEBP · multi file</small>
    </div>
    <input type="file" id="pdfInput" accept="image/*" multiple class="hidden">
    <div id="pdfList" style="margin-top:14px"></div>
    <div class="btn-row">
      <button class="btn primary" id="pdfGen">📥 Buat PDF</button>
      <button class="btn" id="pdfClear">Hapus Semua</button>
    </div>
  </div>`;
window.TOOL_INITS['foto-pdf'] = () => {
  let files = [];
  const input = $('#pdfInput'), drop = $('#pdfDrop'), list = $('#pdfList');
  const add = fl => {
    for(const f of fl) if(f.type.startsWith('image/')) files.push(f);
    renderList();
  };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { add(e.target.files); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); add(e.dataTransfer.files); });
  const renderList = () => {
    list.innerHTML = files.map((f,i) => `<div style="padding:9px 12px; background:var(--panel2); border:1px solid var(--border); border-radius:8px; margin-bottom:6px; font-size:13px; display:flex; justify-content:space-between"><span>${i+1}. ${esc(f.name)}</span><button class="btn sm" data-rm="${i}">Hapus</button></div>`).join('');
    $$('#pdfList [data-rm]').forEach(b => on(b, 'click', () => { files.splice(parseInt(b.dataset.rm),1); renderList(); }));
  };
  on($('#pdfClear'), 'click', () => { files = []; renderList(); });
  on($('#pdfGen'), 'click', async () => {
    if(!files.length) return toast('Pilih minimal 1 gambar','err');
    const btn = $('#pdfGen'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Membuat...';
    try {
      if(!window.jspdf || !window.jspdf.jsPDF){
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      }
      if(!window.jspdf || !window.jspdf.jsPDF) throw new Error('jsPDF gagal');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit:'pt', format:'a4' });
      const pw = pdf.internal.pageSize.getWidth();
      const ph = pdf.internal.pageSize.getHeight();
      const m = 20;
      for(let i=0;i<files.length;i++){
        const du = await fileToDataUrl(files[i]);
        const img = await loadImage(du);
        const ratio = Math.min((pw-m*2)/img.width, (ph-m*2)/img.height);
        const w = img.width*ratio, h = img.height*ratio;
        if(i > 0) pdf.addPage();
        pdf.addImage(du, 'JPEG', (pw-w)/2, (ph-h)/2, w, h);
      }
      pdf.save('ALLTOOLS-' + Date.now() + '.pdf');
      toast('PDF berhasil dibuat ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
};

window.TOOL_RENDERERS['word-pdf'] = () => `
  <div class="panel">
    <label>Masukkan teks</label>
    <textarea id="wpText"></textarea>
    <div class="btn-row"><button class="btn primary" id="wpGo">📥 Buat PDF</button></div>
  </div>`;
window.TOOL_INITS['word-pdf'] = () => {
  on($('#wpGo'), 'click', async () => {
    const text = $('#wpText').value;
    if(!text.trim()) return toast('Masukkan teks','err');
    try {
      if(!window.jspdf || !window.jspdf.jsPDF) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit:'pt', format:'a4' });
      const pw = pdf.internal.pageSize.getWidth();
      const ph = pdf.internal.pageSize.getHeight();
      const m = 40;
      pdf.setFontSize(11);
      const lines = pdf.splitTextToSize(text, pw - m*2);
      let y = m;
      for(const line of lines){
        if(y > ph - m){ pdf.addPage(); y = m; }
        pdf.text(line, m, y);
        y += 16;
      }
      pdf.save('document.pdf');
      toast('PDF berhasil ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
  });
};

window.TOOL_RENDERERS['text-doc'] = () => `
  <div class="panel">
    <label>Judul</label>
    <input type="text" id="tdTitle" value="Dokumen Baru">
    <label style="margin-top:12px">Isi</label>
    <textarea id="tdBody" style="min-height:180px"></textarea>
    <div class="btn-row">
      <button class="btn primary" id="tdSave">💾 Simpan TXT</button>
      <button class="btn" id="tdPdf">📄 Simpan PDF</button>
    </div>
  </div>`;
window.TOOL_INITS['text-doc'] = () => {
  on($('#tdSave'), 'click', () => {
    const t = $('#tdTitle').value || 'Dokumen';
    const b = $('#tdBody').value;
    if(!b.trim()) return toast('Isi dokumen kosong','err');
    const blob = new Blob([t + '\n\n' + b], { type:'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = t + '.txt'; a.click();
    toast('Disimpan ✅','ok');
  });
  on($('#tdPdf'), 'click', async () => {
    const t = $('#tdTitle').value || 'Dokumen';
    const b = $('#tdBody').value;
    if(!b.trim()) return toast('Isi dokumen kosong','err');
    try {
      if(!window.jspdf || !window.jspdf.jsPDF) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit:'pt', format:'a4' });
      const pw = pdf.internal.pageSize.getWidth();
      const ph = pdf.internal.pageSize.getHeight();
      const m = 40;
      pdf.setFontSize(16); pdf.text(t, m, m);
      pdf.setFontSize(11);
      const lines = pdf.splitTextToSize(b, pw - m*2);
      let y = m + 30;
      for(const line of lines){
        if(y > ph - m){ pdf.addPage(); y = m; }
        pdf.text(line, m, y); y += 16;
      }
      pdf.save(t + '.pdf');
      toast('PDF berhasil ✅','ok');
    } catch(err) { toast('Gagal','err'); }
  });
};

window.TOOL_RENDERERS['print-pdf'] = () => `
  <div class="panel">
    <label>Isi</label>
    <textarea id="ppText" style="min-height:180px"></textarea>
    <div class="btn-row"><button class="btn primary" id="ppGo">🖨️ Print to PDF</button></div>
  </div>`;
window.TOOL_INITS['print-pdf'] = () => {
  on($('#ppGo'), 'click', () => {
    const text = $('#ppText').value;
    if(!text.trim()) return toast('Masukkan teks','err');
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Print to PDF</title><style>body{font-family:Arial; padding:20px; white-space:pre-wrap}</style></head><body>${esc(text)}</body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 300);
  });
};

window.TOOL_RENDERERS['pdf-reader'] = () => `
  <div class="panel">
    <label>Pilih file PDF</label>
    <input type="file" id="pdfrInput" accept="application/pdf">
    <div id="pdfrView" style="margin-top:14px; min-height:200px; border:1px solid var(--border); border-radius:10px; background:var(--panel2); display:flex; align-items:center; justify-content:center; color:var(--muted); font-size:13px">Pilih PDF untuk melihat</div>
  </div>`;
window.TOOL_INITS['pdf-reader'] = () => {
  on($('#pdfrInput'), 'change', e => {
    const f = e.target.files[0];
    if(!f) return;
    const url = URL.createObjectURL(f);
    $('#pdfrView').innerHTML = `<iframe src="${url}" style="width:100%; height:500px; border:none; border-radius:10px"></iframe>`;
  });
};

window.TOOL_RENDERERS['merge-pdf'] = () => `
  <div class="panel">
    <div class="drop" id="mpDrop">
      <span class="dico">🔗</span>
      <p>Klik atau drop file PDF</p>
      <small>PDF multi</small>
    </div>
    <input type="file" id="mpInput" accept="application/pdf" multiple class="hidden">
    <div id="mpList" style="margin-top:14px"></div>
    <div class="btn-row"><button class="btn primary" id="mpGo">🔗 Merge PDF</button></div>
  </div>`;
window.TOOL_INITS['merge-pdf'] = () => {
  let files = [];
  const input = $('#mpInput'), drop = $('#mpDrop'), list = $('#mpList');
  const add = fl => { for(const f of fl) if(f.type === 'application/pdf') files.push(f); renderList(); };
  on(drop, 'click', () => input.click());
  on(input, 'change', e => { add(e.target.files); input.value=''; });
  on(drop, 'dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
  on(drop, 'dragleave', () => drop.classList.remove('drag'));
  on(drop, 'drop', e => { e.preventDefault(); drop.classList.remove('drag'); add(e.dataTransfer.files); });
  const renderList = () => {
    list.innerHTML = files.map((f,i) => `<div style="padding:9px 12px; background:var(--panel2); border:1px solid var(--border); border-radius:8px; margin-bottom:6px; font-size:13px; display:flex; justify-content:space-between"><span>${i+1}. ${esc(f.name)}</span><button class="btn sm" data-rm="${i}">Hapus</button></div>`).join('');
    $$('#mpList [data-rm]').forEach(b => on(b, 'click', () => { files.splice(parseInt(b.dataset.rm),1); renderList(); }));
  };
  on($('#mpGo'), 'click', async () => {
    if(files.length < 2) return toast('Pilih minimal 2 PDF','err');
    const btn = $('#mpGo'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Memproses...';
    try {
      if(!window.PDFLib) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js');
      const { PDFDocument } = PDFLib;
      const merged = await PDFDocument.create();
      for(const f of files){
        const bytes = await f.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const pages = await merged.copyPages(doc, doc.getPageIndices());
        pages.forEach(p => merged.addPage(p));
      }
      const pdfBytes = await merged.save();
      const blob = new Blob([pdfBytes], { type:'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'merged.pdf'; a.click();
      toast('PDF berhasil digabung ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
};

window.TOOL_RENDERERS['split-pdf'] = () => `
  <div class="panel">
    <label>Pilih file PDF</label>
    <input type="file" id="spInput" accept="application/pdf">
    <label style="margin-top:14px">Halaman (contoh: 1,3,5)</label>
    <input type="text" id="spPages" placeholder="1,3,5">
    <div class="btn-row"><button class="btn primary" id="spGo">Split PDF</button></div>
  </div>`;
window.TOOL_INITS['split-pdf'] = () => {
  let file = null;
  on($('#spInput'), 'change', e => { file = e.target.files[0]; });
  on($('#spGo'), 'click', async () => {
    if(!file) return toast('Pilih PDF dulu','err');
    const pagesStr = $('#spPages').value.trim();
    if(!pagesStr) return toast('Isi halaman','err');
    try {
      if(!window.PDFLib) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js');
      const { PDFDocument } = PDFLib;
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const newDoc = await PDFDocument.create();
      const indices = pagesStr.split(',').map(s => parseInt(s.trim()) - 1).filter(i => !isNaN(i));
      const copiedPages = await newDoc.copyPages(doc, indices);
      copiedPages.forEach(p => newDoc.addPage(p));
      const pdfBytes = await newDoc.save();
      const blob = new Blob([pdfBytes], { type:'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'split.pdf'; a.click();
      toast('PDF di-split ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
  });
};

window.TOOL_RENDERERS['pdf-jpg'] = () => `
  <div class="panel">
    <label>Pilih file PDF</label>
    <input type="file" id="pjInput" accept="application/pdf">
    <div class="btn-row"><button class="btn primary" id="pjGo">Convert to JPG</button></div>
    <div id="pjResult"></div>
  </div>`;
window.TOOL_INITS['pdf-jpg'] = () => {
  let file = null;
  on($('#pjInput'), 'change', e => { file = e.target.files[0]; });
  on($('#pjGo'), 'click', async () => {
    if(!file) return toast('Pilih PDF dulu','err');
    const btn = $('#pjGo'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Memproses...';
    try {
      if(!window.pdfjsLib){
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      }
      const bytes = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
      const result = $('#pjResult');
      result.innerHTML = `<div class="result">Total ${pdf.numPages} halaman</div>`;
      for(let i = 1; i <= pdf.numPages; i++){
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width; canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        const div = document.createElement('div');
        div.className = 'result';
        div.innerHTML = `<div style="font-size:12px; color:var(--muted); margin-bottom:6px">Halaman ${i}</div>
          <img class="preview-img" src="${dataUrl}">
          <div class="btn-row"><a class="btn primary" href="${dataUrl}" download="page-${i}.jpg" style="text-decoration:none">⬇️ Download</a></div>`;
        result.appendChild(div);
      }
      toast('Konversi selesai ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
};
window.TOOL_RENDERERS['pdf-png'] = window.TOOL_RENDERERS['pdf-jpg'];
window.TOOL_INITS['pdf-png'] = window.TOOL_INITS['pdf-jpg'];

/* --- WIFI QR --- */
window.TOOL_RENDERERS['wifi-qr'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Nama WiFi (SSID)</label><input type="text" id="wqSsid"></div>
      <div><label>Password</label><input type="text" id="wqPass"></div>
    </div>
    <label style="margin-top:14px">Keamanan</label>
    <select id="wqType">
      <option value="WPA">WPA/WPA2</option>
      <option value="WEP">WEP</option>
      <option value="nopass">Tanpa Password</option>
    </select>
    <div class="btn-row"><button class="btn primary" id="wqGo">Buat QR WiFi</button></div>
    <div id="qrPreview"></div>
  </div>`;
window.TOOL_INITS['wifi-qr'] = () => {
  on($('#wqGo'), 'click', async () => {
    const ssid = $('#wqSsid').value.trim();
    const pass = $('#wqPass').value;
    const type = $('#wqType').value;
    if(!ssid) return toast('Isi SSID','err');
    const text = `WIFI:T:${type};S:${ssid};P:${pass};;`;
    try {
      if(typeof window.QRCode === 'undefined') await loadScript('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js');
      const box = $('#qrPreview');
      box.innerHTML = '';
      new QRCode(box, { text, width:280, height:280, colorDark:'#000', colorLight:'#fff', correctLevel: QRCode.CorrectLevel.H });
      await new Promise(r => setTimeout(r, 250));
      const canvas = box.querySelector('canvas');
      if(canvas){
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png'); a.download = 'wifi-qr.png'; a.click();
      }
      toast('QR WiFi berhasil ✅','ok');
    } catch(err) { toast('Gagal','err'); }
  });
};

/* --- IP INFO --- */
window.TOOL_RENDERERS['ip-info'] = () => `
  <div class="panel">
    <p style="color:var(--muted); font-size:13px; margin-bottom:12px">Cek IP publik Anda.</p>
    <div class="btn-row"><button class="btn primary" id="ipGo">🌐 Cek IP Saya</button></div>
    <div id="ipResult"></div>
  </div>`;
window.TOOL_INITS['ip-info'] = () => {
  on($('#ipGo'), 'click', async () => {
    const btn = $('#ipGo'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Memuat...';
    try {
      const res = await fetch('https://ipapi.co/json/');
      const d = await res.json();
      if(d.error) throw new Error(d.reason || 'Gagal');
      $('#ipResult').innerHTML = `<div class="result">
        <div class="kv"><span>IP</span><span class="big">${esc(d.ip)}</span></div>
        <div class="kv"><span>Kota</span><span>${esc(d.city || '-')}</span></div>
        <div class="kv"><span>Negara</span><span>${esc(d.country_name || '-')}</span></div>
        <div class="kv"><span>ISP</span><span>${esc(d.org || '-')}</span></div>
      </div>`;
      toast('Berhasil ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
};

/* --- DNS LOOKUP --- */
window.TOOL_RENDERERS['dns-lookup'] = () => `
  <div class="panel">
    <label>Domain</label>
    <input type="text" id="dnsDomain" placeholder="google.com">
    <label style="margin-top:12px">Tipe Record</label>
    <select id="dnsType">
      <option value="A">A</option>
      <option value="AAAA">AAAA</option>
      <option value="MX">MX</option>
      <option value="TXT">TXT</option>
      <option value="NS">NS</option>
    </select>
    <div class="btn-row"><button class="btn primary" id="dnsGo">🔍 Lookup</button></div>
    <div id="dnsResult"></div>
  </div>`;
window.TOOL_INITS['dns-lookup'] = () => {
  on($('#dnsGo'), 'click', async () => {
    const domain = $('#dnsDomain').value.trim();
    const type = $('#dnsType').value;
    if(!domain) return toast('Isi domain','err');
    const btn = $('#dnsGo'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Memuat...';
    try {
      const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${type}`);
      const d = await res.json();
      if(!d.Answer || !d.Answer.length){
        $('#dnsResult').innerHTML = '<div class="result" style="color:var(--muted)">Tidak ada hasil</div>';
        return;
      }
      $('#dnsResult').innerHTML = '<div class="result">' + d.Answer.map(a => `<div class="kv"><span>${type}</span><span style="word-break:break-all">${esc(a.data)}</span></div>`).join('') + '</div>';
      toast('Berhasil ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
};

/* --- CREATOR TOOLS --- */
window.TOOL_RENDERERS['caption-gen'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Tema / Topik</label><input type="text" id="capTopic" placeholder="kopi, senja"></div>
      <div><label>Gaya</label>
        <select id="capStyle">
          <option value="aesthetic">Aesthetic</option>
          <option value="funny">Lucu</option>
          <option value="motivasi">Motivasi</option>
          <option value="produk">Promosi Produk</option>
        </select>
      </div>
    </div>
    <div class="btn-row"><button class="btn primary" id="capGo">✨ Buat Caption</button></div>
    <div id="capResult"></div>
  </div>`;
window.TOOL_INITS['caption-gen'] = () => {
  const T = {
    aesthetic:['✨ {t} — pelan-pelan saja, yang penting sampai.','🌿 Menikmati {t} tanpa terburu-buru.','🕊️ {t}, dan hal-hal baik yang datang tanpa diminta.','📷 {t} dalam satu bingkai sederhana.','🌙 {t} yang selalu punya cerita sendiri.'],
    funny:['😅 {t}? Bisa dibilang pencapaian tahun ini.','🤣 Hubungan aku sama {t} lebih serius dari yang aku kira.','🙃 {t} on point, mood juga on point.','😆 {t} dulu, mikir nanti.','🤪 {t} mode ON, mode produktif masih loading.'],
    motivasi:['🔥 Jangan tunggu siap untuk {t}. Mulai saja.','💪 {t} adalah bukti konsistensi.','🚀 Satu langkah kecil untuk {t} hari ini.','⚡ {t}: tidak selalu mudah, tapi berharga.','🌟 {t} — lakukan sepenuh hati.'],
    produk:['🛍️ {t} — kualitasnya bikin balik lagi.','✨ {t} favorit banyak orang.','📦 {t} ready! Dapatkan sebelum kehabisan.','💎 {t}, pilihan tepat.','🔥 {t} — limited edition!']
  };
  on($('#capGo'), 'click', () => {
    const topic = $('#capTopic').value.trim() || 'momen ini';
    const style = $('#capStyle').value;
    const arr = (T[style] || T.aesthetic).map(x => x.replace(/\{t\}/g, topic));
    $('#capResult').innerHTML = arr.map((c,i) => `<div class="result" style="display:flex; justify-content:space-between; align-items:center; gap:10px"><span style="flex:1; font-size:13px">${esc(c)}</span><button class="btn sm" data-cap="${i}">📋</button></div>`).join('');
    $$('#capResult [data-cap]').forEach(b => on(b, 'click', () => {
      navigator.clipboard.writeText(arr[parseInt(b.dataset.cap)]).then(() => toast('Disalin ✅','ok'));
    }));
  });
};

window.TOOL_RENDERERS['hashtag-gen'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Topik</label><input type="text" id="htTopic" placeholder="kopi"></div>
      <div><label>Jumlah</label><input type="number" id="htCount" value="15" min="5" max="30"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="htGo">#️⃣ Buat Hashtag</button></div>
    <div id="htResult"></div>
  </div>`;
window.TOOL_INITS['hashtag-gen'] = () => {
  on($('#htGo'), 'click', () => {
    const topic = $('#htTopic').value.trim().toLowerCase() || 'konten';
    const count = parseInt($('#htCount').value) || 15;
    const base = [
      topic, topic + 'indonesia', topic + 'lovers', topic + 'daily', topic + 'life',
      topic + 'gram', topic + 'photography', topic + 'lover', topic + 'time',
      topic + 'addict', 'fyp', 'fypindonesia', 'viral', 'trending', 'explore',
      'explorepage', 'instagood', 'photooftheday', 'viralpost', 'reels',
      'indonesia', 'indonesiagram', 'likeforlike', 'followme'
    ];
    const tags = [...new Set(base)].slice(0, count);
    const text = tags.map(t => '#' + t.replace(/\s+/g, '')).join(' ');
    $('#htResult').innerHTML = `<div class="result"><textarea readonly style="min-height:100px">${esc(text)}</textarea><div class="btn-row"><button class="btn primary" onclick="navigator.clipboard.writeText(this.previousElementSibling.value).then(()=>toast('Disalin ✅','ok'))">📋 Salin</button></div></div>`;
  });
};

window.TOOL_RENDERERS['tiktok-ideas'] = () => `
  <div class="panel">
    <label>Niche / Topik</label>
    <input type="text" id="ttNiche" placeholder="kuliner, fashion">
    <div class="btn-row"><button class="btn primary" id="ttGo">🎵 Buat Ide</button></div>
    <div id="ttResult"></div>
  </div>`;
window.TOOL_INITS['tiktok-ideas'] = () => {
  on($('#ttGo'), 'click', () => {
    const niche = $('#ttNiche').value.trim() || 'konten Anda';
    const ideas = [
      `📌 5 kesalahan umum saat ${niche} yang bikin rugi`,
      `📌 Tutorial ${niche} untuk pemula dalam 60 detik`,
      `📌 Reaksi jujur pertama kali coba ${niche}`,
      `📌 Mitos vs fakta tentang ${niche}`,
      `📌 Rahasia ${niche} yang jarang dibahas`,
      `📌 Perbandingan 3 cara ${niche} — mana yang terbaik?`,
      `📌 Story time: pengalaman ${niche} paling berkesan`,
      `📌 Tips ${niche} yang langsung bisa dicoba hari ini`,
      `📌 Adu ${niche}: murah vs mahal`,
      `📌 Behind the scene proses ${niche}`
    ];
    $('#ttResult').innerHTML = ideas.map((c,i) => `<div class="result" style="display:flex; justify-content:space-between; align-items:center; gap:10px"><span style="flex:1; font-size:13px">${esc(c)}</span><button class="btn sm" data-tt="${i}">📋</button></div>`).join('');
    $$('#ttResult [data-tt]').forEach(b => on(b, 'click', () => {
      navigator.clipboard.writeText(ideas[parseInt(b.dataset.tt)]).then(() => toast('Disalin ✅','ok'));
    }));
  });
};
window.TOOL_RENDERERS['yt-shorts'] = window.TOOL_RENDERERS['tiktok-ideas'];
window.TOOL_INITS['yt-shorts'] = window.TOOL_INITS['tiktok-ideas'];

window.TOOL_RENDERERS['video-title'] = () => `
  <div class="panel">
    <label>Topik Video</label>
    <input type="text" id="vtTopic" placeholder="cara edit video">
    <div class="btn-row"><button class="btn primary" id="vtGo">📺 Buat Judul</button></div>
    <div id="vtResult"></div>
  </div>`;
window.TOOL_INITS['video-title'] = () => {
  on($('#vtGo'), 'click', () => {
    const topic = $('#vtTopic').value.trim() || 'topik';
    const titles = [
      `Cara ${topic} yang Wajib Kamu Tahu!`,
      `5 Rahasia ${topic} yang Bikin Kaget`,
      `${topic} untuk Pemula — Tutorial Lengkap`,
      `Jangan Skip! ${topic} Terbaru 2025`,
      `${topic} dalam 5 Menit — Cepat & Mudah`,
      `Kenapa ${topic} Ini Berbeda dari yang Lain?`,
      `Rahasia ${topic} yang Gak Banyak Orang Tahu`,
      `${topic}: Panduan Ultimate untuk Pemula`,
      `Coba ${topic} Ini — Hasilnya Mengejutkan!`,
      `Top 10 ${topic} Terbaik Versi Kami`
    ];
    $('#vtResult').innerHTML = titles.map((c,i) => `<div class="result" style="display:flex; justify-content:space-between; align-items:center; gap:10px"><span style="flex:1; font-size:13px">${esc(c)}</span><button class="btn sm" data-vt="${i}">📋</button></div>`).join('');
    $$('#vtResult [data-vt]').forEach(b => on(b, 'click', () => {
      navigator.clipboard.writeText(titles[parseInt(b.dataset.vt)]).then(() => toast('Disalin ✅','ok'));
    }));
  });
};

window.TOOL_RENDERERS['desc-gen'] = () => `
  <div class="panel">
    <label>Topik</label>
    <input type="text" id="dgTopic" placeholder="topik video">
    <div class="btn-row"><button class="btn primary" id="dgGo">📝 Buat Deskripsi</button></div>
    <div id="dgResult"></div>
  </div>`;
window.TOOL_INITS['desc-gen'] = () => {
  on($('#dgGo'), 'click', () => {
    const t = $('#dgTopic').value.trim() || 'topik';
    const desc = `Halo semuanya! 👋

Di video kali ini, kita akan bahas tentang ${t} secara lengkap dan mendalam.

Yang akan kamu pelajari:
✓ Apa itu ${t}
✓ Cara memulai ${t} untuk pemula
✓ Tips dan trik ${t} yang jarang dibahas
✓ Kesalahan umum dan cara menghindarinya

Jangan lupa LIKE, COMMENT, dan SUBSCRIBE!

#${t.replace(/\s+/g,'')} #tutorial #indonesia #viral`;
    $('#dgResult').innerHTML = `<div class="result"><textarea readonly style="min-height:200px">${esc(desc)}</textarea></div>`;
  });
};

window.TOOL_RENDERERS['bio-gen'] = () => `
  <div class="panel">
    <label>Nama</label>
    <input type="text" id="bioName" placeholder="Andi">
    <label style="margin-top:12px">Profesi</label>
    <input type="text" id="bioRole" placeholder="Content Creator">
    <div class="btn-row"><button class="btn primary" id="bioGo">💼 Buat Bio</button></div>
    <div id="bioResult"></div>
  </div>`;
window.TOOL_INITS['bio-gen'] = () => {
  on($('#bioGo'), 'click', () => {
    const name = $('#bioName').value.trim() || 'Saya';
    const role = $('#bioRole').value.trim() || 'Content Creator';
    const bios = [
      `${name} | ${role} ✨`,
      `${name} — ${role} | DM for collab 📩`,
      `${name} | ${role} & suka kopi ☕`,
      `${name} | ${role} 🎬 | ${new Date().getFullYear()}`,
      `${role} | Sharing tips & tricks | ${name}`,
      `${name} | ${role} | New content every week!`
    ];
    $('#bioResult').innerHTML = bios.map((c,i) => `<div class="result" style="display:flex; justify-content:space-between; align-items:center; gap:10px"><span style="flex:1; font-size:13px">${esc(c)}</span><button class="btn sm" data-bio="${i}">📋</button></div>`).join('');
    $$('#bioResult [data-bio]').forEach(b => on(b, 'click', () => {
      navigator.clipboard.writeText(bios[parseInt(b.dataset.bio)]).then(() => toast('Disalin ✅','ok'));
    }));
  });
};

window.TOOL_RENDERERS['username-gen'] = () => `
  <div class="panel">
    <label>Nama Dasar</label>
    <input type="text" id="ugBase" placeholder="andi">
    <div class="btn-row"><button class="btn primary" id="ugGo">🏷️ Buat Username</button></div>
    <div id="ugResult"></div>
  </div>`;
window.TOOL_INITS['username-gen'] = () => {
  on($('#ugGo'), 'click', () => {
    const base = $('#ugBase').value.trim().toLowerCase().replace(/\s+/g, '') || 'user';
    const rand = () => Math.floor(Math.random()*9999);
    const names = [
      base + rand(), base + '_official', base + '_' + new Date().getFullYear(),
      'the_' + base, base + '_id', base + '.official', 'iam_' + base,
      base + '_' + Math.floor(Math.random()*99), base + 'hq', base + '_real'
    ];
    $('#ugResult').innerHTML = names.map((c,i) => `<div class="result" style="display:flex; justify-content:space-between; align-items:center; gap:10px"><span style="flex:1; font-size:13px; font-family:monospace">${esc(c)}</span><button class="btn sm" data-ug="${i}">📋</button></div>`).join('');
    $$('#ugResult [data-ug]').forEach(b => on(b, 'click', () => {
      navigator.clipboard.writeText(names[parseInt(b.dataset.ug)]).then(() => toast('Disalin ✅','ok'));
    }));
  });
};

window.TOOL_RENDERERS['hook-gen'] = () => `
  <div class="panel">
    <label>Topik</label>
    <input type="text" id="hkTopic" placeholder="produktivitas">
    <div class="btn-row"><button class="btn primary" id="hkGo">🪝 Buat Hook</button></div>
    <div id="hkResult"></div>
  </div>`;
window.TOOL_INITS['hook-gen'] = () => {
  on($('#hkGo'), 'click', () => {
    const t = $('#hkTopic').value.trim() || 'topik';
    const hooks = [
      `Tunggu! Jangan skip dulu — ini tentang ${t}.`,
      `Aku nggak percaya ini works untuk ${t}, tapi ternyata...`,
      `Kalau kamu struggle dengan ${t}, video ini untuk kamu.`,
      `3 detik lagi kamu akan tahu rahasia ${t}.`,
      `Ini kesalahan terbesar yang aku lakukan soal ${t}.`,
      `Stop scroll! Aku mau cerita soal ${t}.`,
      `Kenapa nggak ada yang bilang ini tentang ${t}?`,
      `Aku coba ${t} selama 30 hari — hasilnya gila!`
    ];
    $('#hkResult').innerHTML = hooks.map((c,i) => `<div class="result" style="display:flex; justify-content:space-between; align-items:center; gap:10px"><span style="flex:1; font-size:13px">${esc(c)}</span><button class="btn sm" data-hk="${i}">📋</button></div>`).join('');
    $$('#hkResult [data-hk]').forEach(b => on(b, 'click', () => {
      navigator.clipboard.writeText(hooks[parseInt(b.dataset.hk)]).then(() => toast('Disalin ✅','ok'));
    }));
  });
};

window.TOOL_RENDERERS['cta-gen'] = () => `
  <div class="panel">
    <label>Tujuan CTA</label>
    <input type="text" id="ctaTopic" placeholder="subscribe, follow">
    <div class="btn-row"><button class="btn primary" id="ctaGo">📢 Buat CTA</button></div>
    <div id="ctaResult"></div>
  </div>`;
window.TOOL_INITS['cta-gen'] = () => {
  on($('#ctaGo'), 'click', () => {
    const t = $('#ctaTopic').value.trim() || 'follow';
    const ctas = [
      `Jangan lupa ${t} untuk konten menarik lainnya!`,
      `Kalau bermanfaat, langsung ${t} ya!`,
      `Klik tombol ${t} sekarang sebelum kelewatan!`,
      `Yuk ${t} — biar kita makin deket!`,
      `Sampai jumpa di video selanjutnya, jangan lupa ${t}!`,
      `One click untuk ${t} — gampang kan?`,
      `Kalau kamu setuju, ${t} dong!`
    ];
    $('#ctaResult').innerHTML = ctas.map((c,i) => `<div class="result" style="display:flex; justify-content:space-between; align-items:center; gap:10px"><span style="flex:1; font-size:13px">${esc(c)}</span><button class="btn sm" data-cta="${i}">📋</button></div>`).join('');
    $$('#ctaResult [data-cta]').forEach(b => on(b, 'click', () => {
      navigator.clipboard.writeText(ctas[parseInt(b.dataset.cta)]).then(() => toast('Disalin ✅','ok'));
    }));
  });
};

window.TOOL_RENDERERS['script-gen'] = () => `
  <div class="panel">
    <label>Topik</label>
    <input type="text" id="scTopic" placeholder="cara belajar efektif">
    <label style="margin-top:12px">Durasi (menit)</label>
    <input type="number" id="scDur" value="3" min="1" max="30">
    <div class="btn-row"><button class="btn primary" id="scGo">🎬 Buat Script</button></div>
    <div id="scResult"></div>
  </div>`;
window.TOOL_INITS['script-gen'] = () => {
  on($('#scGo'), 'click', () => {
    const t = $('#scTopic').value.trim() || 'topik';
    const dur = parseInt($('#scDur').value) || 3;
    const script = `🎬 SCRIPT VIDEO: ${t.toUpperCase()}
⏱️ Estimasi: ${dur} menit

=== HOOK ===
"Halo semuanya! Di video kali ini aku mau bahas tentang ${t}."

=== ISI ===
Poin 1: Apa itu ${t}?
Poin 2: Kenapa ${t} penting?
Poin 3: Cara melakukan ${t}?
Poin 4: Tips & trik ${t}

=== PENUTUP ===
"Jadi itu tadi pembahasan tentang ${t}. Jangan lupa like, comment, dan share."`;
    $('#scResult').innerHTML = `<div class="result"><textarea readonly style="min-height:300px">${esc(script)}</textarea></div>`;
  });
};

window.TOOL_RENDERERS['ai-prompt'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Subjek</label><input type="text" id="apSubject" placeholder="kucing, gunung"></div>
      <div><label>Gaya</label>
        <select id="apStyle">
          <option value="realistic">Realistic</option>
          <option value="anime">Anime</option>
          <option value="cartoon">Cartoon</option>
          <option value="3d">3D Render</option>
          <option value="cyberpunk">Cyberpunk</option>
        </select>
      </div>
    </div>
    <div class="btn-row"><button class="btn primary" id="apGo">🤖 Buat Prompt</button></div>
    <div id="apResult"></div>
  </div>`;
window.TOOL_INITS['ai-prompt'] = () => {
  on($('#apGo'), 'click', () => {
    const s = $('#apSubject').value.trim() || 'a beautiful landscape';
    const style = $('#apStyle').value;
    const prompts = [
      `${s}, ${style} style, highly detailed, 8k, masterpiece, trending on artstation`,
      `${s}, ${style}, cinematic lighting, ultra HD, sharp focus, professional photography`,
      `${s}, ${style} art, vibrant colors, dramatic lighting, intricate details, award winning`,
      `A stunning ${style} illustration of ${s}, high quality, 4k resolution`,
      `${s}, ${style}, beautiful composition, golden hour lighting, highly detailed, digital art`
    ];
    $('#apResult').innerHTML = prompts.map((c,i) => `<div class="result" style="display:flex; justify-content:space-between; align-items:center; gap:10px"><span style="flex:1; font-size:13px">${esc(c)}</span><button class="btn sm" data-ap="${i}">📋</button></div>`).join('');
    $$('#apResult [data-ap]').forEach(b => on(b, 'click', () => {
      navigator.clipboard.writeText(prompts[parseInt(b.dataset.ap)]).then(() => toast('Disalin ✅','ok'));
    }));
  });
};

window.TOOL_RENDERERS['ai-video-prompt'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Subjek</label><input type="text" id="avpSubject" placeholder="matahari terbenam"></div>
      <div><label>Durasi (detik)</label><input type="number" id="avpDur" value="5" min="2" max="60"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="avpGo">🎥 Buat Prompt</button></div>
    <div id="avpResult"></div>
  </div>`;
window.TOOL_INITS['ai-video-prompt'] = () => {
  on($('#avpGo'), 'click', () => {
    const s = $('#avpSubject').value.trim() || 'a beautiful scene';
    const d = $('#avpDur').value || 5;
    const prompts = [
      `${d}-second cinematic video of ${s}, slow motion, 4k, ultra-realistic`,
      `Drone shot of ${s}, ${d} seconds, golden hour, cinematic`,
      `Time-lapse of ${s}, ${d} seconds, stunning detail, HD`,
      `Camera slowly pans across ${s}, ${d} seconds, cinematic music`
    ];
    $('#avpResult').innerHTML = prompts.map((c,i) => `<div class="result" style="display:flex; justify-content:space-between; align-items:center; gap:10px"><span style="flex:1; font-size:13px">${esc(c)}</span><button class="btn sm" data-avp="${i}">📋</button></div>`).join('');
    $$('#avpResult [data-avp]').forEach(b => on(b, 'click', () => {
      navigator.clipboard.writeText(prompts[parseInt(b.dataset.avp)]).then(() => toast('Disalin ✅','ok'));
    }));
  });
};

window.TOOL_RENDERERS['video-duration'] = () => `
  <div class="panel">
    <label>Script / Teks</label>
    <textarea id="vdText"></textarea>
    <label style="margin-top:12px">Kecepatan bicara (WPM)</label>
    <select id="vdWpm">
      <option value="130">Lambat (130 WPM)</option>
      <option value="150" selected>Normal (150 WPM)</option>
      <option value="180">Cepat (180 WPM)</option>
      <option value="200">Sangat Cepat (200 WPM)</option>
    </select>
    <div class="btn-row"><button class="btn primary" id="vdGo">Hitung Durasi</button></div>
    <div id="vdResult"></div>
  </div>`;
window.TOOL_INITS['video-duration'] = () => {
  on($('#vdGo'), 'click', () => {
    const t = $('#vdText').value.trim();
    if(!t) return toast('Masukkan teks','err');
    const wpm = parseInt($('#vdWpm').value);
    const words = t.split(/\s+/).length;
    const mins = words / wpm;
    const secs = Math.round(mins * 60);
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    $('#vdResult').innerHTML = `<div class="result">
      <div class="kv"><span>Jumlah kata</span><span>${words}</span></div>
      <div class="kv"><span>Kecepatan</span><span>${wpm} WPM</span></div>
      <div class="kv"><span>Durasi</span><span class="big">${m}:${String(s).padStart(2,'0')}</span></div>
    </div>`;
  });
};

/* --- PENDIDIKAN --- */
window.TOOL_RENDERERS['nilai-calc'] = () => `
  <div class="panel">
    <label>Nilai Tugas</label><input type="number" id="nkTugas" value="80" min="0" max="100">
    <label style="margin-top:10px">Nilai UTS</label><input type="number" id="nkUTS" value="75" min="0" max="100">
    <label style="margin-top:10px">Nilai UAS</label><input type="number" id="nkUAS" value="85" min="0" max="100">
    <div class="btn-row"><button class="btn primary" id="nkGo">Hitung</button></div>
    <div id="nkResult"></div>
  </div>`;
window.TOOL_INITS['nilai-calc'] = () => {
  on($('#nkGo'), 'click', () => {
    const t=parseFloat($('#nkTugas').value)||0;
    const uts=parseFloat($('#nkUTS').value)||0;
    const uas=parseFloat($('#nkUAS').value)||0;
    const final = t*0.3 + uts*0.3 + uas*0.4;
    let grade, ket;
    if(final>=90){grade='A'; ket='Sangat Baik';}
    else if(final>=80){grade='B'; ket='Baik';}
    else if(final>=70){grade='C'; ket='Cukup';}
    else if(final>=60){grade='D'; ket='Kurang';}
    else {grade='E'; ket='Sangat Kurang';}
    $('#nkResult').innerHTML = `<div class="result">
      <div class="kv"><span>Nilai Akhir</span><span class="big">${final.toFixed(2)}</span></div>
      <div class="kv"><span>Grade</span><span style="font-size:20px; font-weight:900; color:var(--royal)">${grade}</span></div>
      <div class="kv"><span>Keterangan</span><span>${ket}</span></div>
    </div>`;
  });
};

window.TOOL_RENDERERS['rapor-calc'] = () => `
  <div class="panel">
    <label>Masukkan nilai (pisahkan koma)</label>
    <textarea id="rpInput">85, 90, 78, 88, 92</textarea>
    <div class="btn-row"><button class="btn primary" id="rpGo">Hitung</button></div>
    <div id="rpResult"></div>
  </div>`;
window.TOOL_INITS['rapor-calc'] = () => {
  on($('#rpGo'), 'click', () => {
    const nums = $('#rpInput').value.split(/[,\s\n]+/).map(x=>parseFloat(x)).filter(n=>!isNaN(n));
    if(!nums.length) return toast('Masukkan nilai','err');
    const sum = nums.reduce((a,b)=>a+b, 0);
    const avg = sum/nums.length;
    const grade = avg >= 90 ? 'A' : avg >= 80 ? 'B' : avg >= 70 ? 'C' : avg >= 60 ? 'D' : 'E';
    $('#rpResult').innerHTML = `<div class="result">
      <div class="kv"><span>Rata-rata</span><span class="big">${avg.toFixed(2)}</span></div>
      <div class="kv"><span>Grade</span><span>${grade}</span></div>
      <div class="kv"><span>Total Mapel</span><span>${nums.length}</span></div>
    </div>`;
  });
};

window.TOOL_RENDERERS['rangkuman'] = () => `
  <div class="panel">
    <label>Teks panjang</label>
    <textarea id="rmText" style="min-height:180px"></textarea>
    <label style="margin-top:12px">Panjang rangkuman (kalimat)</label>
    <input type="number" id="rmLen" value="3" min="1" max="10">
    <div class="btn-row"><button class="btn primary" id="rmGo">📄 Buat Rangkuman</button></div>
    <div id="rmResult"></div>
  </div>`;
window.TOOL_INITS['rangkuman'] = () => {
  on($('#rmGo'), 'click', () => {
    const text = $('#rmText').value.trim();
    if(!text) return toast('Masukkan teks','err');
    const len = parseInt($('#rmLen').value) || 3;
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const words = text.toLowerCase().match(/\w+/g) || [];
    const freq = {};
    words.forEach(w => freq[w] = (freq[w]||0)+1);
    const scored = sentences.map(s => ({
      text: s.trim(),
      score: (s.toLowerCase().match(/\w+/g)||[]).reduce((a,w)=>a+(freq[w]||0), 0)
    }));
    scored.sort((a,b)=>b.score-a.score);
    const summary = scored.slice(0, len).map(s => s.text).join(' ');
    $('#rmResult').innerHTML = `<div class="result">
      <div class="kv"><span>Kalimat Asli</span><span>${sentences.length}</span></div>
      <div class="kv"><span>Rangkuman</span><span>${len} kalimat</span></div>
      <textarea readonly style="min-height:120px; margin-top:10px">${esc(summary)}</textarea>
    </div>`;
  });
};

window.TOOL_RENDERERS['presentasi'] = () => `
  <div class="panel">
    <label>Judul Presentasi</label>
    <input type="text" id="prTitle" placeholder="Teknologi AI">
    <label style="margin-top:12px">Jumlah Slide</label>
    <input type="number" id="prCount" value="5" min="3" max="20">
    <div class="btn-row"><button class="btn primary" id="prGo">📽️ Buat Outline</button></div>
    <div id="prResult"></div>
  </div>`;
window.TOOL_INITS['presentasi'] = () => {
  on($('#prGo'), 'click', () => {
    const t = $('#prTitle').value.trim() || 'Presentasi';
    const n = parseInt($('#prCount').value) || 5;
    let outline = `📽️ OUTLINE PRESENTASI: ${t}\n\n`;
    outline += `SLIDE 1: Judul\n- ${t}\n- Nama Pembicara\n- Tanggal\n\n`;
    for(let i = 2; i < n; i++){
      outline += `SLIDE ${i}: Bagian ${i-1}\n- Poin utama\n- Sub poin\n- Contoh\n\n`;
    }
    outline += `SLIDE ${n}: Kesimpulan\n- Rangkuman\n- Call to Action\n- Terima Kasih`;
    $('#prResult').innerHTML = `<div class="result"><textarea readonly style="min-height:300px">${esc(outline)}</textarea></div>`;
  });
};

window.TOOL_RENDERERS['cv-maker'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Nama Lengkap</label><input type="text" id="cvName"></div>
      <div><label>Posisi</label><input type="text" id="cvRole"></div>
    </div>
    <div class="row" style="margin-top:12px">
      <div><label>Email</label><input type="email" id="cvEmail"></div>
      <div><label>Telepon</label><input type="text" id="cvPhone"></div>
    </div>
    <label style="margin-top:12px">Alamat</label>
    <input type="text" id="cvAddress">
    <label style="margin-top:12px">Pendidikan</label>
    <textarea id="cvEdu" style="min-height:70px"></textarea>
    <label style="margin-top:12px">Pengalaman</label>
    <textarea id="cvExp" style="min-height:90px"></textarea>
    <label style="margin-top:12px">Skill</label>
    <input type="text" id="cvSkill">
    <div class="btn-row"><button class="btn primary" id="cvGo">📄 Buat CV PDF</button></div>
  </div>`;
window.TOOL_INITS['cv-maker'] = () => {
  on($('#cvGo'), 'click', async () => {
    const name = $('#cvName').value.trim();
    const role = $('#cvRole').value.trim();
    if(!name || !role) return toast('Isi nama & posisi','err');
    try {
      if(!window.jspdf || !window.jspdf.jsPDF) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit:'pt', format:'a4' });
      const pw = pdf.internal.pageSize.getWidth();
      const m = 50;
      pdf.setFontSize(24); pdf.setFont('helvetica', 'bold');
      pdf.text(name, m, m + 10);
      pdf.setFontSize(13); pdf.setFont('helvetica', 'normal');
      pdf.text(role, m, m + 35);
      pdf.setFontSize(10);
      let y = m + 60;
      const email = $('#cvEmail').value;
      const phone = $('#cvPhone').value;
      const addr = $('#cvAddress').value;
      if(email){ pdf.text('Email: ' + email, m, y); y += 15; }
      if(phone){ pdf.text('Telp: ' + phone, m, y); y += 15; }
      if(addr){ pdf.text('Alamat: ' + addr, m, y); y += 15; }
      y += 10;
      const addSection = (title, content) => {
        if(!content.trim()) return;
        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(13);
        pdf.text(title.toUpperCase(), m, y);
        y += 8;
        pdf.line(m, y, pw - m, y);
        y += 15;
        pdf.setFont('helvetica', 'normal'); pdf.setFontSize(11);
        const lines = pdf.splitTextToSize(content, pw - m*2);
        for(const line of lines){
          if(y > 780){ pdf.addPage(); y = m; }
          pdf.text(line, m, y); y += 14;
        }
        y += 12;
      };
      addSection('Pendidikan', $('#cvEdu').value);
      addSection('Pengalaman Kerja', $('#cvExp').value);
      addSection('Skill', $('#cvSkill').value);
      pdf.save(name.replace(/\s+/g, '_') + '_CV.pdf');
      toast('CV berhasil dibuat ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
  });
};

window.TOOL_RENDERERS['surat-lamaran'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Nama Anda</label><input type="text" id="slName"></div>
      <div><label>Posisi</label><input type="text" id="slPos"></div>
    </div>
    <label style="margin-top:12px">Perusahaan</label>
    <input type="text" id="slComp">
    <label style="margin-top:12px">Alamat</label>
    <input type="text" id="slAddr">
    <div class="btn-row"><button class="btn primary" id="slGo">✉️ Buat Surat PDF</button></div>
  </div>`;
window.TOOL_INITS['surat-lamaran'] = () => {
  on($('#slGo'), 'click', async () => {
    const name = $('#slName').value.trim();
    const pos = $('#slPos').value.trim();
    const comp = $('#slComp').value.trim();
    const addr = $('#slAddr').value.trim();
    if(!name || !pos || !comp) return toast('Isi semua kolom','err');
    try {
      if(!window.jspdf || !window.jspdf.jsPDF) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit:'pt', format:'a4' });
      const m = 60;
      const pw = pdf.internal.pageSize.getWidth();
      const date = new Date().toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' });
      const text = `${date}\n\nKepada Yth.\nHRD ${comp}\n${addr || ''}\n\nDengan hormat,\n\nSaya yang bertanda tangan di bawah ini:\nNama: ${name}\n\nDengan ini mengajukan lamaran kerja untuk posisi ${pos}. Saya memiliki semangat belajar yang tinggi.\n\nHormat saya,\n\n\n${name}`;
      const lines = pdf.splitTextToSize(text, pw - m*2);
      let y = m;
      pdf.setFontSize(11);
      for(const line of lines){
        if(y > 780){ pdf.addPage(); y = m; }
        pdf.text(line, m, y); y += 16;
      }
      pdf.save('Surat_Lamaran_' + name.replace(/\s+/g,'_') + '.pdf');
      toast('Surat berhasil dibuat ✅','ok');
    } catch(err) { toast('Gagal','err'); }
  });
};

window.TOOL_RENDERERS['soal-gen'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Mapel / Topik</label><input type="text" id="sgTopic" placeholder="Matematika"></div>
      <div><label>Jumlah Soal</label><input type="number" id="sgCount" value="5" min="1" max="20"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="sgGo">📝 Generate Soal</button></div>
    <div id="sgResult"></div>
  </div>`;
window.TOOL_INITS['soal-gen'] = () => {
  on($('#sgGo'), 'click', () => {
    const t = $('#sgTopic').value.trim() || 'umum';
    const n = parseInt($('#sgCount').value) || 5;
    const templates = [
      `Jelaskan pengertian ${t} secara lengkap!`,
      `Sebutkan 3 contoh penerapan ${t}!`,
      `Apa perbedaan konsep dasar dan lanjutan dalam ${t}?`,
      `Uraikan langkah-langkah mengerjakan soal ${t}!`,
      `Mengapa ${t} penting dipelajari?`,
      `Buatlah kesimpulan tentang ${t}!`,
      `Apa saja faktor yang mempengaruhi ${t}?`,
      `Berikan 2 contoh soal ${t} beserta penyelesaiannya!`
    ];
    const soal = Array(n).fill().map((_,i) => templates[i % templates.length]);
    $('#sgResult').innerHTML = `<div class="result">${soal.map((s,i) => `<div style="padding:10px 0; border-bottom:1px solid var(--border)"><b>Soal ${i+1}:</b> ${esc(s)}</div>`).join('')}</div>`;
  });
};

window.TOOL_RENDERERS['kuis-pg'] = () => `
  <div class="panel">
    <label>Pertanyaan</label>
    <input type="text" id="kpQ" placeholder="Apa ibu kota Indonesia?">
    <label style="margin-top:8px">Jawaban Benar</label>
    <input type="text" id="kpA" placeholder="Jakarta">
    <label style="margin-top:8px">Pilihan Salah (pisahkan koma)</label>
    <input type="text" id="kpB" placeholder="Bandung, Surabaya, Medan">
    <div class="btn-row"><button class="btn primary" id="kpAdd">➕ Tambah Soal</button></div>
    <div id="kpList" style="margin-top:14px"></div>
    <div class="btn-row"><button class="btn primary" id="kpGo">🎮 Mulai Kuis</button></div>
    <div id="kpResult"></div>
  </div>`;
window.TOOL_INITS['kuis-pg'] = () => {
  let questions = [];
  const renderList = () => {
    $('#kpList').innerHTML = questions.map((q,i) => `<div style="padding:10px; background:var(--panel2); border:1px solid var(--border); border-radius:8px; margin-bottom:6px; font-size:12.5px"><b>${i+1}.</b> ${esc(q.q)}<br><span style="color:var(--ok)">✓ ${esc(q.a)}</span></div>`).join('');
  };
  on($('#kpAdd'), 'click', () => {
    const q = $('#kpQ').value.trim();
    const a = $('#kpA').value.trim();
    const b = $('#kpB').value.split(',').map(x=>x.trim()).filter(Boolean);
    if(!q || !a || !b.length) return toast('Isi semua','err');
    questions.push({ q, a, options: [a, ...b] });
    $('#kpQ').value=''; $('#kpA').value=''; $('#kpB').value='';
    renderList();
    toast('Soal ditambah ✅','ok');
  });
  on($('#kpGo'), 'click', () => {
    if(!questions.length) return toast('Tambah soal dulu','err');
    $('#kpResult').innerHTML = questions.map((q,i) => {
      const opts = [...q.options].sort(() => Math.random() - 0.5);
      return `<div class="result">
        <b>${i+1}. ${esc(q.q)}</b>
        <div style="margin-top:10px">
          ${opts.map(o => `<label style="display:block; margin:6px 0; cursor:pointer; font-size:13px"><input type="radio" name="kp_${i}" value="${esc(o)}" style="margin-right:8px">${esc(o)}</label>`).join('')}
        </div>
      </div>`;
    }).join('') + `<div class="btn-row"><button class="btn primary" id="kpCheck">✓ Periksa Jawaban</button></div>`;
    on($('#kpCheck'), 'click', () => {
      let score = 0;
      questions.forEach((q,i) => {
        const sel = document.querySelector(`input[name="kp_${i}"]:checked`);
        if(sel && sel.value === q.a) score++;
      });
      toast(`Skor: ${score}/${questions.length}`, score === questions.length ? 'ok' : '');
      $('#kpResult').innerHTML += `<div class="result" style="text-align:center"><div class="big">Skor: ${score}/${questions.length}</div></div>`;
    });
  });
};

window.TOOL_RENDERERS['kamus-en'] = () => `
  <div class="panel">
    <label>Kata</label>
    <input type="text" id="kmWord" placeholder="hello">
    <div class="btn-row"><button class="btn primary" id="kmGo">📖 Cari Arti</button></div>
    <div id="kmResult"></div>
  </div>`;
window.TOOL_INITS['kamus-en'] = () => {
  on($('#kmGo'), 'click', async () => {
    const w = $('#kmWord').value.trim();
    if(!w) return toast('Masukkan kata','err');
    const btn = $('#kmGo'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Mencari...';
    try {
      const res = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w));
      if(!res.ok) throw new Error('Kata tidak ditemukan');
      const data = await res.json();
      const entry = data[0];
      let html = `<div class="result">
        <div class="kv"><span>Kata</span><span class="big">${esc(entry.word)}</span></div>
        ${entry.phonetic ? `<div class="kv"><span>Fonetik</span><span>${esc(entry.phonetic)}</span></div>` : ''}
        ${entry.meanings.map(m => `<div style="margin-top:12px; padding-top:12px; border-top:1px solid var(--border)"><div style="font-weight:800; color:var(--royal)">${esc(m.partOfSpeech)}</div>${m.definitions.slice(0,3).map(d => `<div style="font-size:13px; margin-top:6px">• ${esc(d.definition)}</div>`).join('')}</div>`).join('')}
      </div>`;
      $('#kmResult').innerHTML = html;
      toast('Berhasil ✅','ok');
    } catch(err) {
      $('#kmResult').innerHTML = '<div class="result" style="color:var(--danger)">Kata tidak ditemukan</div>';
      toast('Tidak ditemukan','err');
    }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
};

window.TOOL_RENDERERS['translator'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Dari</label>
        <select id="tlFrom">
          <option value="auto">Auto-detect</option>
          <option value="id">Indonesia</option>
          <option value="en">English</option>
          <option value="ja">Jepang</option>
        </select>
      </div>
      <div><label>Ke</label>
        <select id="tlTo">
          <option value="en">English</option>
          <option value="id">Indonesia</option>
          <option value="ja">Jepang</option>
        </select>
      </div>
    </div>
    <label style="margin-top:12px">Teks</label>
    <textarea id="tlText"></textarea>
    <div class="btn-row"><button class="btn primary" id="tlGo">🌍 Terjemahkan</button></div>
    <div id="tlResult"></div>
  </div>`;
window.TOOL_INITS['translator'] = () => {
  on($('#tlGo'), 'click', async () => {
    const t = $('#tlText').value.trim();
    if(!t) return toast('Masukkan teks','err');
    const from = $('#tlFrom').value;
    const to = $('#tlTo').value;
    const btn = $('#tlGo'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Menerjemahkan...';
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(t)}&langpair=${from === 'auto' ? 'id' : from}|${to}`;
      const res = await fetch(url);
      const d = await res.json();
      if(d.responseStatus !== 200) throw new Error('Gagal');
      $('#tlResult').innerHTML = `<div class="result">
        <div style="font-size:12px; color:var(--muted); margin-bottom:6px">Hasil:</div>
        <div style="font-size:16px; font-weight:600">${esc(d.responseData.translatedText)}</div>
      </div>`;
      toast('Berhasil ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
};

/* --- NOTES / TODO / TIMERS --- */
function makeSimpleListRenderer(id, placeholder){
  return () => `
    <div class="panel">
      <div style="display:flex; gap:8px; margin-bottom:14px">
        <input type="text" id="${id}_input" placeholder="${placeholder}">
        <button class="btn primary" id="${id}_add">➕ Tambah</button>
      </div>
      <div id="${id}_list"></div>
    </div>`;
}
function makeSimpleListInit(id){
  return () => {
    const KEY = 'ah_' + id;
    const get = () => Store.get(KEY, []);
    const save = d => Store.set(KEY, d);
    const render = () => {
      const l = get();
      const el = $('#' + id + '_list');
      if(!el) return;
      if(!l.length){ el.innerHTML = '<div style="text-align:center; padding:20px; color:var(--muted); font-size:13px">Belum ada item</div>'; return; }
      el.innerHTML = l.map((it,i) => `<div class="todo-item"><span class="todo-text">${esc(it.text)}</span><button class="todo-del" data-d="${i}">🗑️</button></div>`).join('');
      $$('#' + id + '_list [data-d]').forEach(b => on(b, 'click', () => {
        const l = get(); l.splice(parseInt(b.dataset.d),1); save(l); render();
      }));
    };
    on($('#' + id + '_add'), 'click', () => {
      const t = $('#' + id + '_input').value.trim();
      if(!t) return toast('Isi item','err');
      const l = get(); l.unshift({ text:t }); save(l);
      $('#' + id + '_input').value = ''; render();
      toast('Ditambahkan ✅','ok');
    });
    on($('#' + id + '_input'), 'keypress', e => { if(e.key === 'Enter') $('#' + id + '_add').click(); });
    render();
  };
}

['catatan-pelajaran','notes','jadwal-sekolah','jadwal-kuliah','reminder-ujian','todo-tugas','pengingat','daily-planner','habit-tracker','checklist','meeting-notes','target-harian','screenshot-editor'].forEach(id => {
  window.TOOL_RENDERERS[id] = makeSimpleListRenderer(id, 'Tambah item...');
  window.TOOL_INITS[id] = makeSimpleListInit(id);
});

window.TOOL_RENDERERS['todo'] = () => `
  <div class="panel">
    <div style="display:flex; gap:8px; margin-bottom:14px">
      <input type="text" id="todoInput" placeholder="Tugas baru...">
      <button class="btn primary" id="todoAdd">➕ Tambah</button>
    </div>
    <div id="todoList"></div>
    <div class="btn-row"><button class="btn" id="todoClear">Hapus Semua</button></div>
  </div>`;
window.TOOL_INITS['todo'] = () => {
  const KEY = 'ah_todo';
  const get = () => Store.get(KEY, []);
  const save = d => Store.set(KEY, d);
  const render = () => {
    const ts = get();
    const el = $('#todoList');
    if(!el) return;
    if(!ts.length){ el.innerHTML = '<div style="text-align:center; padding:20px; color:var(--muted); font-size:13px">Belum ada tugas</div>'; return; }
    el.innerHTML = ts.map((t,i) => `<div class="todo-item ${t.done?'done':''}"><input type="checkbox" ${t.done?'checked':''} data-tc="${i}"><span class="todo-text">${esc(t.text)}</span><button class="todo-del" data-td="${i}">🗑️</button></div>`).join('');
    $$('#todoList [data-tc]').forEach(cb => on(cb, 'change', () => {
      const ts = get(); ts[parseInt(cb.dataset.tc)].done = cb.checked; save(ts); render();
    }));
    $$('#todoList [data-td]').forEach(b => on(b, 'click', () => {
      const ts = get(); ts.splice(parseInt(b.dataset.td), 1); save(ts); render();
    }));
  };
  on($('#todoAdd'), 'click', () => {
    const t = $('#todoInput').value.trim();
    if(!t) return toast('Isi tugas','err');
    const ts = get(); ts.unshift({ text:t, done:false }); save(ts);
    $('#todoInput').value = ''; render();
    toast('Ditambahkan ✅','ok');
  });
  on($('#todoInput'), 'keypress', e => { if(e.key === 'Enter') $('#todoAdd').click(); });
  on($('#todoClear'), 'click', () => {
    if(!confirm('Hapus semua?')) return;
    save([]); render(); toast('Dihapus');
  });
  render();
};

window.TOOL_RENDERERS['pomodoro'] = () => `
  <div class="panel">
    <div class="time-display" id="pomoDisplay">25:00</div>
    <div class="btn-row">
      <button class="btn primary" id="pomoStart">▶️ Mulai</button>
      <button class="btn" id="pomoPause">⏸️ Jeda</button>
      <button class="btn danger" id="pomoReset">🔄 Reset</button>
    </div>
    <div class="chips" style="margin-top:14px">
      <div class="chip on" data-pomo="25">Fokus 25m</div>
      <div class="chip" data-pomo="5">Istirahat 5m</div>
      <div class="chip" data-pomo="15">Istirahat 15m</div>
      <div class="chip" data-pomo="50">Deep Work 50m</div>
    </div>
    <div id="pomoSessions" style="margin-top:14px; font-size:13px; color:var(--muted)">Sesi selesai: 0</div>
  </div>`;
window.TOOL_INITS['pomodoro'] = () => {
  const disp = $('#pomoDisplay'), sesEl = $('#pomoSessions');
  let min = 25, sec = 0, tid = null, running = false, sessions = 0;
  const upd = () => { if(disp) disp.textContent = String(min).padStart(2,'0') + ':' + String(sec).padStart(2,'0'); };
  const tick = () => {
    if(sec === 0){
      if(min === 0){
        clearInterval(tid); running = false; sessions++;
        if(sesEl) sesEl.textContent = 'Sesi selesai: ' + sessions;
        try {
          const c = new (window.AudioContext || window.webkitAudioContext)();
          const o = c.createOscillator();
          o.connect(c.destination); o.frequency.value = 880;
          o.start(); o.stop(c.currentTime + 0.3);
        } catch(e) {}
        toast('⏰ Waktu habis!','ok');
        return;
      }
      min--; sec = 59;
    } else sec--;
    upd();
  };
  on($('#pomoStart'), 'click', () => {
    if(running) return;
    running = true; tid = setInterval(tick, 1000); toast('Dimulai ▶️','ok');
  });
  on($('#pomoPause'), 'click', () => {
    if(!running) return;
    running = false; clearInterval(tid); toast('Dijeda');
  });
  on($('#pomoReset'), 'click', () => {
    running = false; clearInterval(tid);
    min = 25; sec = 0; upd(); toast('Direset');
  });
  $$('#toolContent [data-pomo]').forEach(c => on(c, 'click', () => {
    running = false; clearInterval(tid);
    min = parseInt(c.dataset.pomo); sec = 0; upd();
    $$('#toolContent [data-pomo]').forEach(x => x.classList.remove('on'));
    c.classList.add('on');
    toast('Set: ' + min + ' menit','ok');
  }));
  upd();
};

window.TOOL_RENDERERS['stopwatch'] = () => `
  <div class="panel">
    <div class="time-display" id="swDisplay">00:00.00</div>
    <div class="btn-row">
      <button class="btn primary" id="swStart">▶️ Mulai</button>
      <button class="btn" id="swPause">⏸️ Jeda</button>
      <button class="btn" id="swLap">🏁 Lap</button>
      <button class="btn danger" id="swReset">🔄 Reset</button>
    </div>
    <div id="swLaps" style="margin-top:14px"></div>
  </div>`;
window.TOOL_INITS['stopwatch'] = () => {
  const disp = $('#swDisplay');
  let start=0, elapsed=0, tid=null, running=false, laps=[];
  const fmt = ms => {
    const s = Math.floor(ms/1000);
    const m = Math.floor(s/60);
    const sec = s % 60;
    const c = Math.floor((ms%1000)/10);
    return String(m).padStart(2,'0') + ':' + String(sec).padStart(2,'0') + '.' + String(c).padStart(2,'0');
  };
  const upd = () => { if(disp) disp.textContent = fmt(elapsed + (running ? performance.now()-start : 0)); };
  on($('#swStart'), 'click', () => {
    if(running) return;
    running = true; start = performance.now() - elapsed;
    tid = setInterval(upd, 16); toast('Berjalan ▶️','ok');
  });
  on($('#swPause'), 'click', () => {
    if(!running) return;
    running = false; elapsed = performance.now() - start;
    clearInterval(tid); upd(); toast('Dijeda');
  });
  on($('#swLap'), 'click', () => {
    if(!running && elapsed === 0) return toast('Mulai dulu','err');
    const cur = running ? performance.now()-start : elapsed;
    laps.unshift(cur);
    $('#swLaps').innerHTML = laps.map((l,i) => `<div class="kv"><span>Lap ${laps.length-i}</span><span>${fmt(l)}</span></div>`).join('');
  });
  on($('#swReset'), 'click', () => {
    running = false; clearInterval(tid); elapsed=0; laps=[];
    if(disp) disp.textContent='00:00.00'; $('#swLaps').innerHTML=''; toast('Direset');
  });
};

window.TOOL_RENDERERS['countdown'] = () => `
  <div class="panel">
    <div class="row3">
      <div><label>Jam</label><input type="number" id="cdH" value="0" min="0" max="99"></div>
      <div><label>Menit</label><input type="number" id="cdM" value="5" min="0" max="59"></div>
      <div><label>Detik</label><input type="number" id="cdS" value="0" min="0" max="59"></div>
    </div>
    <div class="time-display" id="cdDisplay" style="margin-top:14px">00:05:00</div>
    <div class="btn-row">
      <button class="btn primary" id="cdStart">▶️ Mulai</button>
      <button class="btn" id="cdPause">⏸️ Jeda</button>
      <button class="btn danger" id="cdReset">🔄 Reset</button>
    </div>
  </div>`;
window.TOOL_INITS['countdown'] = () => {
  const disp = $('#cdDisplay');
  let total = 300, remaining = 300, tid = null, running = false;
  const upd = () => {
    const h = Math.floor(remaining/3600), m = Math.floor((remaining%3600)/60), s = remaining%60;
    if(disp) disp.textContent = String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0');
  };
  on($('#cdStart'), 'click', () => {
    if(running) return;
    if(remaining === 0){
      total = (parseInt($('#cdH').value)||0)*3600 + (parseInt($('#cdM').value)||0)*60 + (parseInt($('#cdS').value)||0);
      remaining = total;
    }
    running = true;
    tid = setInterval(() => {
      if(remaining <= 0){
        clearInterval(tid); running = false;
        try {
          const c = new (window.AudioContext || window.webkitAudioContext)();
          const o = c.createOscillator();
          o.connect(c.destination); o.frequency.value = 880;
          o.start(); o.stop(c.currentTime + 0.3);
        } catch(e) {}
        toast('⏰ Waktu habis!','ok');
        return;
      }
      remaining--;
      upd();
    }, 1000);
    toast('Dimulai ▶️','ok');
  });
  on($('#cdPause'), 'click', () => {
    if(!running) return;
    running = false; clearInterval(tid); toast('Dijeda');
  });
  on($('#cdReset'), 'click', () => {
    running = false; clearInterval(tid);
    total = (parseInt($('#cdH').value)||0)*3600 + (parseInt($('#cdM').value)||0)*60 + (parseInt($('#cdS').value)||0);
    remaining = total; upd(); toast('Direset');
  });
  upd();
};

window.TOOL_RENDERERS['kalender'] = () => `
  <div class="panel">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px">
      <button class="btn sm" id="calPrev">←</button>
      <div style="font-weight:800; font-size:16px" id="calMonth"></div>
      <button class="btn sm" id="calNext">→</button>
    </div>
    <div id="calBody"></div>
  </div>`;
window.TOOL_INITS['kalender'] = () => {
  let cur = new Date();
  const render = () => {
    const m = cur.getMonth(), y = cur.getFullYear();
    const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    $('#calMonth').textContent = months[m] + ' ' + y;
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m+1, 0).getDate();
    const today = new Date();
    let html = '<div style="display:grid; grid-template-columns:repeat(7,1fr); gap:4px; text-align:center">';
    ['Min','Sen','Sel','Rab','Kam','Jum','Sab'].forEach(d => html += `<div style="padding:8px; font-weight:800; font-size:12px; color:var(--royal)">${d}</div>`);
    for(let i = 0; i < first; i++) html += '<div></div>';
    for(let d = 1; d <= days; d++){
      const isToday = d === today.getDate() && m === today.getMonth() && y === today.getFullYear();
      html += `<div style="padding:10px; border-radius:8px; background:${isToday?'var(--royal)':'var(--panel2)'}; color:${isToday?'#fff':'var(--text)'}; font-weight:${isToday?'800':'500'}">${d}</div>`;
    }
    html += '</div>';
    $('#calBody').innerHTML = html;
  };
  on($('#calPrev'), 'click', () => { cur.setMonth(cur.getMonth()-1); render(); });
  on($('#calNext'), 'click', () => { cur.setMonth(cur.getMonth()+1); render(); });
  render();
};

/* --- KEUANGAN --- */
window.TOOL_RENDERERS['pemasukan'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Keterangan</label><input type="text" id="pmKet" placeholder="Gaji"></div>
      <div><label>Jumlah (Rp)</label><input type="number" id="pmJml" placeholder="1000000"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="pmAdd">➕ Tambah</button></div>
    <div id="pmList" style="margin-top:14px"></div>
    <div class="result">
      <div class="kv"><span>Total Pemasukan</span><span class="big" id="pmTotal">Rp 0</span></div>
    </div>
  </div>`;
window.TOOL_INITS['pemasukan'] = () => {
  const KEY = 'ah_pemasukan';
  const get = () => Store.get(KEY, []);
  const save = d => Store.set(KEY, d);
  const render = () => {
    const l = get();
    $('#pmList').innerHTML = l.map((p,i) => `<div class="kv"><span>${esc(p.ket)} <small style="color:var(--muted)">${p.date}</small></span><span style="color:var(--ok)">+ ${fmtIDR(p.jml)} <button class="btn xs" data-pm="${i}">×</button></span></div>`).join('') || '<div style="text-align:center; color:var(--muted); font-size:13px; padding:16px">Belum ada data</div>';
    const total = l.reduce((a,b)=>a+b.jml, 0);
    $('#pmTotal').textContent = fmtIDR(total);
    $$('#pmList [data-pm]').forEach(b => on(b, 'click', () => {
      const l = get(); l.splice(parseInt(b.dataset.pm), 1); save(l); render();
    }));
  };
  on($('#pmAdd'), 'click', () => {
    const k = $('#pmKet').value.trim(), j = parseFloat($('#pmJml').value);
    if(!k || isNaN(j)) return toast('Isi lengkap','err');
    const l = get(); l.unshift({ ket:k, jml:j, date: new Date().toLocaleDateString('id-ID') });
    save(l); $('#pmKet').value=''; $('#pmJml').value=''; render();
    toast('Ditambahkan ✅','ok');
  });
  render();
};

window.TOOL_RENDERERS['pengeluaran'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Keterangan</label><input type="text" id="pgKet" placeholder="Makan"></div>
      <div><label>Jumlah (Rp)</label><input type="number" id="pgJml" placeholder="50000"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="pgAdd">➕ Tambah</button></div>
    <div id="pgList" style="margin-top:14px"></div>
    <div class="result">
      <div class="kv"><span>Total Pengeluaran</span><span class="big" id="pgTotal">Rp 0</span></div>
    </div>
  </div>`;
window.TOOL_INITS['pengeluaran'] = () => {
  const KEY = 'ah_pengeluaran';
  const get = () => Store.get(KEY, []);
  const save = d => Store.set(KEY, d);
  const render = () => {
    const l = get();
    $('#pgList').innerHTML = l.map((p,i) => `<div class="kv"><span>${esc(p.ket)} <small style="color:var(--muted)">${p.date}</small></span><span style="color:var(--danger)">- ${fmtIDR(p.jml)} <button class="btn xs" data-pg="${i}">×</button></span></div>`).join('') || '<div style="text-align:center; color:var(--muted); font-size:13px; padding:16px">Belum ada data</div>';
    const total = l.reduce((a,b)=>a+b.jml, 0);
    $('#pgTotal').textContent = fmtIDR(total);
    $$('#pgList [data-pg]').forEach(b => on(b, 'click', () => {
      const l = get(); l.splice(parseInt(b.dataset.pg), 1); save(l); render();
    }));
  };
  on($('#pgAdd'), 'click', () => {
    const k = $('#pgKet').value.trim(), j = parseFloat($('#pgJml').value);
    if(!k || isNaN(j)) return toast('Isi lengkap','err');
    const l = get(); l.unshift({ ket:k, jml:j, date: new Date().toLocaleDateString('id-ID') });
    save(l); $('#pgKet').value=''; $('#pgJml').value=''; render();
    toast('Ditambahkan ✅','ok');
  });
  render();
};

window.TOOL_RENDERERS['tabungan'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Setoran Awal (Rp)</label><input type="number" id="svInit" value="1000000" min="0"></div>
      <div><label>Setoran Bulanan (Rp)</label><input type="number" id="svMonthly" value="500000" min="0"></div>
    </div>
    <div class="row" style="margin-top:14px">
      <div><label>Bunga Tahunan (%)</label><input type="number" id="svRate" value="6" step="0.1" min="0"></div>
      <div><label>Jangka Waktu (tahun)</label><input type="number" id="svYears" value="5" min="0" step="0.5"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="svGo">💰 Hitung</button></div>
    <div id="svResult"></div>
  </div>`;
window.TOOL_INITS['tabungan'] = () => {
  on($('#svGo'), 'click', () => {
    const init = Math.max(0, parseFloat($('#svInit').value) || 0);
    const m = Math.max(0, parseFloat($('#svMonthly').value) || 0);
    const rate = Math.max(0, parseFloat($('#svRate').value) || 0) / 100;
    const years = Math.max(0, parseFloat($('#svYears').value) || 0);
    const months = Math.round(years * 12);
    const r = rate / 12;
    let bal = init, dep = init;
    for(let i=0;i<months;i++){ bal = bal*(1+r) + m; dep += m; }
    const int = bal - dep;
    $('#svResult').innerHTML = `<div class="result">
      <div class="kv"><span>Total Setoran</span><span>${fmtIDR(dep)}</span></div>
      <div class="kv"><span>Total Bunga</span><span style="color:var(--ok)">${fmtIDR(int)}</span></div>
      <div class="kv"><span>Saldo Akhir</span><span class="big">${fmtIDR(bal)}</span></div>
    </div>`;
    toast('Selesai ✅','ok');
  });
};

window.TOOL_RENDERERS['target-menabung'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Target Tabungan (Rp)</label><input type="number" id="tmTarget" value="10000000" min="0"></div>
      <div><label>Waktu (bulan)</label><input type="number" id="tmMonths" value="12" min="1"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="tmGo">🎯 Hitung</button></div>
    <div id="tmResult"></div>
  </div>`;
window.TOOL_INITS['target-menabung'] = () => {
  on($('#tmGo'), 'click', () => {
    const t = parseFloat($('#tmTarget').value) || 0;
    const m = parseInt($('#tmMonths').value) || 1;
    const per = t / m;
    $('#tmResult').innerHTML = `<div class="result">
      <div class="kv"><span>Target</span><span>${fmtIDR(t)}</span></div>
      <div class="kv"><span>Per Bulan</span><span class="big">${fmtIDR(per)}</span></div>
      <div class="kv"><span>Per Minggu</span><span>${fmtIDR(per/4)}</span></div>
      <div class="kv"><span>Per Hari</span><span>${fmtIDR(per/30)}</span></div>
    </div>`;
  });
};

window.TOOL_RENDERERS['cicilan-calc'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Pinjaman (Rp)</label><input type="number" id="ccAmt" value="100000000"></div>
      <div><label>Bunga Tahunan (%)</label><input type="number" id="ccRate" value="10" step="0.1"></div>
    </div>
    <label style="margin-top:12px">Tenor (tahun)</label>
    <input type="number" id="ccYears" value="5" min="1">
    <div class="btn-row"><button class="btn primary" id="ccGo">💳 Hitung</button></div>
    <div id="ccResult"></div>
  </div>`;
window.TOOL_INITS['cicilan-calc'] = () => {
  on($('#ccGo'), 'click', () => {
    const P = parseFloat($('#ccAmt').value) || 0;
    const r = (parseFloat($('#ccRate').value) || 0) / 100 / 12;
    const n = (parseInt($('#ccYears').value) || 1) * 12;
    const monthly = r > 0 ? P * r * Math.pow(1+r, n) / (Math.pow(1+r, n) - 1) : P / n;
    const total = monthly * n;
    const interest = total - P;
    $('#ccResult').innerHTML = `<div class="result">
      <div class="kv"><span>Cicilan per Bulan</span><span class="big">${fmtIDR(monthly)}</span></div>
      <div class="kv"><span>Total Bayar</span><span>${fmtIDR(total)}</span></div>
      <div class="kv"><span>Total Bunga</span><span>${fmtIDR(interest)}</span></div>
    </div>`;
  });
};

window.TOOL_RENDERERS['bagi-uang'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Total Uang (Rp)</label><input type="number" id="buTotal" value="100000"></div>
      <div><label>Jumlah Orang</label><input type="number" id="buCount" value="3" min="1"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="buGo">💵 Bagi</button></div>
    <div id="buResult"></div>
  </div>`;
window.TOOL_INITS['bagi-uang'] = () => {
  on($('#buGo'), 'click', () => {
    const t = parseFloat($('#buTotal').value) || 0;
    const c = parseInt($('#buCount').value) || 1;
    const per = Math.floor(t / c);
    const rem = t - per * c;
    $('#buResult').innerHTML = `<div class="result">
      <div class="kv"><span>Per Orang</span><span class="big">${fmtIDR(per)}</span></div>
      <div class="kv"><span>Sisa</span><span>${fmtIDR(rem)}</span></div>
    </div>`;
  });
};

window.TOOL_RENDERERS['bunga-calc'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Pokok (Rp)</label><input type="number" id="bgPokok" value="1000000"></div>
      <div><label>Bunga Tahunan (%)</label><input type="number" id="bgRate" value="6" step="0.1"></div>
    </div>
    <label style="margin-top:12px">Waktu (tahun)</label>
    <input type="number" id="bgYears" value="3" min="0">
    <div class="btn-row"><button class="btn primary" id="bgGo">🏦 Hitung</button></div>
    <div id="bgResult"></div>
  </div>`;
window.TOOL_INITS['bunga-calc'] = () => {
  on($('#bgGo'), 'click', () => {
    const p = parseFloat($('#bgPokok').value) || 0;
    const r = (parseFloat($('#bgRate').value) || 0) / 100;
    const t = parseFloat($('#bgYears').value) || 0;
    const simple = p * r * t;
    const compound = p * Math.pow(1+r, t) - p;
    $('#bgResult').innerHTML = `<div class="result">
      <div class="kv"><span>Bunga Sederhana</span><span>${fmtIDR(simple)}</span></div>
      <div class="kv"><span>Total (Sederhana)</span><span>${fmtIDR(p + simple)}</span></div>
      <div class="kv"><span>Bunga Majemuk</span><span style="color:var(--ok)">${fmtIDR(compound)}</span></div>
      <div class="kv"><span>Total (Majemuk)</span><span class="big">${fmtIDR(p + compound)}</span></div>
    </div>`;
  });
};

window.TOOL_RENDERERS['modal-usaha'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Bahan (Rp)</label><input type="number" id="muBahan" value="500000"></div>
      <div><label>Tenaga Kerja (Rp)</label><input type="number" id="muTenaga" value="300000"></div>
    </div>
    <div class="row" style="margin-top:14px">
      <div><label>Operasional (Rp)</label><input type="number" id="muOps" value="200000"></div>
      <div><label>Lain-lain (Rp)</label><input type="number" id="muLain" value="100000"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="muGo">💼 Hitung</button></div>
    <div id="muResult"></div>
  </div>`;
window.TOOL_INITS['modal-usaha'] = () => {
  on($('#muGo'), 'click', () => {
    const b = parseFloat($('#muBahan').value) || 0;
    const t = parseFloat($('#muTenaga').value) || 0;
    const o = parseFloat($('#muOps').value) || 0;
    const l = parseFloat($('#muLain').value) || 0;
    const total = b + t + o + l;
    $('#muResult').innerHTML = `<div class="result">
      <div class="kv"><span>Bahan</span><span>${fmtIDR(b)}</span></div>
      <div class="kv"><span>Tenaga Kerja</span><span>${fmtIDR(t)}</span></div>
      <div class="kv"><span>Operasional</span><span>${fmtIDR(o)}</span></div>
      <div class="kv"><span>Lain-lain</span><span>${fmtIDR(l)}</span></div>
      <div class="kv"><span>Total Modal</span><span class="big">${fmtIDR(total)}</span></div>
    </div>`;
  });
};

window.TOOL_RENDERERS['laporan-bulanan'] = () => `
  <div class="panel">
    <p style="color:var(--muted); font-size:13px; margin-bottom:14px">Laporan keuangan dari pencatatan Anda.</p>
    <div id="lbResult"></div>
  </div>`;
window.TOOL_INITS['laporan-bulanan'] = () => {
  const masuk = Store.get('ah_pemasukan', []);
  const keluar = Store.get('ah_pengeluaran', []);
  const totalM = masuk.reduce((a,b)=>a+b.jml, 0);
  const totalK = keluar.reduce((a,b)=>a+b.jml, 0);
  const saldo = totalM - totalK;
  $('#lbResult').innerHTML = `<div class="result">
    <div class="kv"><span>Total Pemasukan</span><span style="color:var(--ok)">${fmtIDR(totalM)}</span></div>
    <div class="kv"><span>Total Pengeluaran</span><span style="color:var(--danger)">${fmtIDR(totalK)}</span></div>
    <div class="kv"><span>Saldo</span><span class="big" style="color:${saldo >= 0 ? 'var(--royal)' : 'var(--danger)'}">${fmtIDR(saldo)}</span></div>
    <div class="kv"><span>Jumlah Transaksi</span><span>${masuk.length + keluar.length}</span></div>
  </div>`;
};
window.TOOL_RENDERERS['grafik-keuangan'] = window.TOOL_RENDERERS['laporan-bulanan'];
window.TOOL_INITS['grafik-keuangan'] = window.TOOL_INITS['laporan-bulanan'];

window.TOOL_RENDERERS['kurs'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Jumlah</label><input type="number" id="krAmt" value="1"></div>
      <div><label>Dari</label>
        <select id="krFrom">
          <option value="IDR">IDR</option>
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="JPY">JPY</option>
          <option value="SGD">SGD</option>
        </select>
      </div>
    </div>
    <label style="margin-top:12px">Ke</label>
    <select id="krTo">
      <option value="USD">USD</option>
      <option value="IDR">IDR</option>
      <option value="EUR">EUR</option>
      <option value="JPY">JPY</option>
      <option value="SGD">SGD</option>
    </select>
    <div class="btn-row"><button class="btn primary" id="krGo">💱 Konversi</button></div>
    <div id="krResult"></div>
  </div>`;
window.TOOL_INITS['kurs'] = () => {
  on($('#krGo'), 'click', async () => {
    const amt = parseFloat($('#krAmt').value) || 0;
    const from = $('#krFrom').value;
    const to = $('#krTo').value;
    const btn = $('#krGo'); btn.disabled = true;
    const orig = btn.textContent; btn.textContent = 'Memuat...';
    try {
      const res = await fetch(`https://api.exchangerate-api.com/v4/latest/${from}`);
      const data = await res.json();
      const rate = data.rates[to];
      if(!rate) throw new Error('Kurs tidak tersedia');
      const result = amt * rate;
      $('#krResult').innerHTML = `<div class="result">
        <div class="kv"><span>Kurs</span><span>1 ${from} = ${rate.toFixed(6)} ${to}</span></div>
        <div class="kv"><span>Hasil</span><span class="big">${result.toFixed(2)} ${to}</span></div>
      </div>`;
      toast('Berhasil ✅','ok');
    } catch(err) { toast('Gagal: ' + err.message,'err'); }
    finally { btn.disabled=false; btn.textContent = orig; }
  });
};

/* --- DEVELOPER --- */
window.TOOL_RENDERERS['json-format'] = () => `
  <div class="panel">
    <label>Masukkan JSON</label>
    <textarea id="jfInput" placeholder='{"nama":"Andi"}' style="min-height:150px; font-family:monospace"></textarea>
    <div class="btn-row">
      <button class="btn primary" id="jfFormat">Format</button>
      <button class="btn" id="jfMinify">Minify</button>
    </div>
    <label style="margin-top:14px">Hasil</label>
    <textarea id="jfOutput" readonly style="min-height:150px; font-family:monospace"></textarea>
  </div>`;
window.TOOL_INITS['json-format'] = () => {
  on($('#jfFormat'), 'click', () => {
    try { const obj = JSON.parse($('#jfInput').value); $('#jfOutput').value = JSON.stringify(obj, null, 2); toast('Berhasil ✅','ok'); }
    catch(e) { toast('JSON tidak valid','err'); }
  });
  on($('#jfMinify'), 'click', () => {
    try { const obj = JSON.parse($('#jfInput').value); $('#jfOutput').value = JSON.stringify(obj); toast('Berhasil ✅','ok'); }
    catch(e) { toast('JSON tidak valid','err'); }
  });
};

window.TOOL_RENDERERS['json-valid'] = () => `
  <div class="panel">
    <label>Validasi JSON</label>
    <textarea id="jvInput" placeholder='{"nama":"Andi"}' style="min-height:150px; font-family:monospace"></textarea>
    <div class="btn-row"><button class="btn primary" id="jvGo">✓ Validasi</button></div>
    <div id="jvResult"></div>
  </div>`;
window.TOOL_INITS['json-valid'] = () => {
  on($('#jvGo'), 'click', () => {
    try {
      JSON.parse($('#jvInput').value);
      $('#jvResult').innerHTML = '<div class="result" style="color:var(--ok); font-weight:700">✓ JSON VALID</div>';
      toast('Valid ✅','ok');
    } catch(e) {
      $('#jvResult').innerHTML = `<div class="result" style="color:var(--danger); font-weight:700">✗ INVALID<br><small>${esc(e.message)}</small></div>`;
      toast('Invalid','err');
    }
  });
};

window.TOOL_RENDERERS['html-format'] = () => `
  <div class="panel">
    <label>HTML</label>
    <textarea id="hfInput" style="min-height:150px; font-family:monospace"></textarea>
    <div class="btn-row"><button class="btn primary" id="hfGo">Format HTML</button></div>
    <label style="margin-top:14px">Hasil</label>
    <textarea id="hfOutput" readonly style="min-height:150px; font-family:monospace"></textarea>
  </div>`;
window.TOOL_INITS['html-format'] = () => {
  on($('#hfGo'), 'click', () => {
    const html = $('#hfInput').value;
    if(!html.trim()) return toast('Isi HTML','err');
    let formatted = html.replace(/></g, '>\n<');
    let indent = 0;
    const lines = formatted.split('\n');
    let out = '';
    for(let line of lines){
      line = line.trim();
      if(line.startsWith('</')) indent = Math.max(0, indent - 1);
      out += '  '.repeat(indent) + line + '\n';
      if(line.startsWith('<') && !line.startsWith('</') && !line.endsWith('/>') && !line.match(/<\/[^>]+>$/)){
        if(!['<br','<hr','<img','<input','<meta','<link'].some(t => line.toLowerCase().startsWith(t))) indent++;
      }
    }
    $('#hfOutput').value = out.trim();
    toast('Berhasil ✅','ok');
  });
};

window.TOOL_RENDERERS['css-format'] = () => `
  <div class="panel">
    <label>CSS</label>
    <textarea id="cfInput" style="min-height:150px; font-family:monospace"></textarea>
    <div class="btn-row"><button class="btn primary" id="cfGo">Format CSS</button></div>
    <label style="margin-top:14px">Hasil</label>
    <textarea id="cfOutput" readonly style="min-height:150px; font-family:monospace"></textarea>
  </div>`;
window.TOOL_INITS['css-format'] = () => {
  on($('#cfGo'), 'click', () => {
    const css = $('#cfInput').value;
    if(!css.trim()) return toast('Isi CSS','err');
    let out = css.replace(/\s*\{\s*/g, ' {\n  ').replace(/;\s*/g, ';\n  ').replace(/\s*\}\s*/g, '\n}\n\n').replace(/\n\s*\n/g, '\n');
    $('#cfOutput').value = out.trim();
    toast('Berhasil ✅','ok');
  });
};

window.TOOL_RENDERERS['js-format'] = () => `
  <div class="panel">
    <label>JavaScript</label>
    <textarea id="jfjsInput" style="min-height:150px; font-family:monospace"></textarea>
    <div class="btn-row"><button class="btn primary" id="jfjsGo">Format JS</button></div>
    <label style="margin-top:14px">Hasil</label>
    <textarea id="jfjsOutput" readonly style="min-height:150px; font-family:monospace"></textarea>
  </div>`;
window.TOOL_INITS['js-format'] = () => {
  on($('#jfjsGo'), 'click', () => {
    const js = $('#jfjsInput').value;
    if(!js.trim()) return toast('Isi JS','err');
    let out = js.replace(/\{/g, '{\n  ').replace(/\}/g, '\n}').replace(/;/g, ';\n').replace(/\n\s*\n/g, '\n');
    let indent = 0;
    const lines = out.split('\n').map(l => l.trim()).filter(l => l);
    let result = '';
    for(let line of lines){
      if(line.startsWith('}')) indent = Math.max(0, indent - 1);
      result += '  '.repeat(indent) + line + '\n';
      if(line.endsWith('{')) indent++;
    }
    $('#jfjsOutput').value = result.trim();
    toast('Berhasil ✅','ok');
  });
};

window.TOOL_RENDERERS['html-preview'] = () => `
  <div class="panel">
    <label>HTML</label>
    <textarea id="hpInput" style="min-height:150px; font-family:monospace"></textarea>
    <div class="btn-row"><button class="btn primary" id="hpGo">👁️ Preview</button></div>
    <div id="hpPreview" style="margin-top:14px; border:1px solid var(--border); border-radius:10px; background:#fff; min-height:200px; padding:16px"></div>
  </div>`;
window.TOOL_INITS['html-preview'] = () => {
  on($('#hpGo'), 'click', () => {
    $('#hpPreview').innerHTML = $('#hpInput').value;
    toast('Preview diperbarui ✅','ok');
  });
};

window.TOOL_RENDERERS['color-picker'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Warna</label><input type="color" id="cpColor" value="#1e40af"></div>
      <div><label>Hex</label><input type="text" id="cpHex" value="#1e40af"></div>
    </div>
    <div class="color-preview-box" id="cpPreview" style="background:#1e40af"></div>
    <div class="result">
      <div class="kv"><span>HEX</span><span id="cpHexOut">#1e40af</span></div>
      <div class="kv"><span>RGB</span><span id="cpRgbOut">rgb(30, 64, 175)</span></div>
      <div class="kv"><span>HSL</span><span id="cpHslOut">hsl(225, 71%, 40%)</span></div>
    </div>
    <div class="btn-row">
      <button class="btn" id="cpCopyHex">📋 Salin HEX</button>
      <button class="btn" id="cpCopyRgb">📋 Salin RGB</button>
      <button class="btn" id="cpRandom">🎲 Acak</button>
    </div>
  </div>`;
window.TOOL_INITS['color-picker'] = () => {
  const cIn = $('#cpColor'), hIn = $('#cpHex'), prev = $('#cpPreview');
  const hex2rgb = hex => { hex = hex.replace('#',''); if(hex.length===3) hex = hex.split('').map(c=>c+c).join(''); const n = parseInt(hex,16); return { r:(n>>16)&255, g:(n>>8)&255, b:n&255 }; };
  const rgb2hsl = (r,g,b) => { r/=255; g/=255; b/=255; const mx=Math.max(r,g,b), mn=Math.min(r,g,b); let h,s,l=(mx+mn)/2; if(mx===mn){h=s=0;} else {const d=mx-mn; s=l>0.5?d/(2-mx-mn):d/(mx+mn); switch(mx){case r:h=(g-b)/d+(g<b?6:0);break; case g:h=(b-r)/d+2;break; case b:h=(r-g)/d+4;break;} h/=6;} return { h:Math.round(h*360), s:Math.round(s*100), l:Math.round(l*100) }; };
  const upd = hex => {
    hex = hex.toLowerCase();
    if(!/^#[0-9a-f]{6}$/.test(hex)){
      if(/^#[0-9a-f]{3}$/.test(hex)) hex = '#'+hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3];
      else return;
    }
    cIn.value = hex; hIn.value = hex; prev.style.background = hex;
    const { r,g,b } = hex2rgb(hex);
    const { h,s,l } = rgb2hsl(r,g,b);
    $('#cpHexOut').textContent = hex;
    $('#cpRgbOut').textContent = `rgb(${r}, ${g}, ${b})`;
    $('#cpHslOut').textContent = `hsl(${h}, ${s}%, ${l}%)`;
  };
  on(cIn, 'input', e => upd(e.target.value));
  on(hIn, 'input', e => upd(e.target.value));
  on($('#cpCopyHex'), 'click', () => { navigator.clipboard.writeText($('#cpHexOut').textContent).then(()=>toast('Disalin ✅','ok')); });
  on($('#cpCopyRgb'), 'click', () => { navigator.clipboard.writeText($('#cpRgbOut').textContent).then(()=>toast('Disalin ✅','ok')); });
  on($('#cpRandom'), 'click', () => {
    const h = Math.floor(Math.random()*360), s = 60+Math.floor(Math.random()*30), l = 45+Math.floor(Math.random()*20);
    const sH=s/100, lH=l/100, k=n=>(n+h/30)%12, a=sH*Math.min(lH,1-lH);
    const f=n=>lH-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));
    const hx=x=>Math.round(x*255).toString(16).padStart(2,'0');
    upd('#'+hx(f(0))+hx(f(8))+hx(f(4)));
    toast('Warna acak 🎲','ok');
  });
};

window.TOOL_RENDERERS['hex-rgb'] = () => `
  <div class="panel">
    <label>HEX Color</label>
    <input type="text" id="hrHex" value="#1e40af">
    <div class="btn-row"><button class="btn primary" id="hrGo">Konversi</button></div>
    <div id="hrResult"></div>
  </div>`;
window.TOOL_INITS['hex-rgb'] = () => {
  on($('#hrGo'), 'click', () => {
    let hex = $('#hrHex').value.trim().replace('#','');
    if(hex.length === 3) hex = hex.split('').map(c=>c+c).join('');
    if(!/^[0-9a-fA-F]{6}$/.test(hex)) return toast('HEX tidak valid','err');
    const n = parseInt(hex, 16);
    const r = (n>>16)&255, g = (n>>8)&255, b = n&255;
    $('#hrResult').innerHTML = `<div class="result"><div class="big">rgb(${r}, ${g}, ${b})</div></div>`;
  });
};

window.TOOL_RENDERERS['rgb-hex'] = () => `
  <div class="panel">
    <div class="row3">
      <div><label>R</label><input type="number" id="rhR" value="30" min="0" max="255"></div>
      <div><label>G</label><input type="number" id="rhG" value="64" min="0" max="255"></div>
      <div><label>B</label><input type="number" id="rhB" value="175" min="0" max="255"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="rhGo">Konversi</button></div>
    <div id="rhResult"></div>
  </div>`;
window.TOOL_INITS['rgb-hex'] = () => {
  on($('#rhGo'), 'click', () => {
    const r = Math.max(0, Math.min(255, parseInt($('#rhR').value) || 0));
    const g = Math.max(0, Math.min(255, parseInt($('#rhG').value) || 0));
    const b = Math.max(0, Math.min(255, parseInt($('#rhB').value) || 0));
    const hex = '#' + [r,g,b].map(x => x.toString(16).padStart(2,'0')).join('');
    $('#rhResult').innerHTML = `<div class="result"><div class="big">${hex}</div></div>`;
  });
};

window.TOOL_RENDERERS['css-gradient'] = () => `
  <div class="panel">
    <div class="row">
      <div><label>Warna 1</label><input type="color" id="cgC1" value="#1e40af"></div>
      <div><label>Warna 2</label><input type="color" id="cgC2" value="#3b82f6"></div>
    </div>
    <label style="margin-top:12px">Sudut (deg)</label>
    <input type="range" id="cgAngle" min="0" max="360" value="135">
    <div id="cgPreview" style="height:120px; border-radius:12px; margin:14px 0; background:linear-gradient(135deg, #1e40af, #3b82f6)"></div>
    <div class="code-out" id="cgCode">background: linear-gradient(135deg, #1e40af, #3b82f6);</div>
    <div class="btn-row"><button class="btn primary" id="cgCopy">📋 Salin CSS</button></div>
  </div>`;
window.TOOL_INITS['css-gradient'] = () => {
  const upd = () => {
    const c1 = $('#cgC1').value, c2 = $('#cgC2').value, a = $('#cgAngle').value;
    const grad = `linear-gradient(${a}deg, ${c1}, ${c2})`;
    $('#cgPreview').style.background = grad;
    $('#cgCode').textContent = `background: ${grad};`;
  };
  ['#cgC1','#cgC2','#cgAngle'].forEach(s => on($(s), 'input', upd));
  on($('#cgCopy'), 'click', () => { navigator.clipboard.writeText($('#cgCode').textContent).then(()=>toast('Disalin ✅','ok')); });
  upd();
};

window.TOOL_RENDERERS['box-shadow'] = () => `
  <div class="panel">
    <div class="row3">
      <div><label>X</label><input type="range" id="bsX" min="-50" max="50" value="0"></div>
      <div><label>Y</label><input type="range" id="bsY" min="-50" max="50" value="10"></div>
      <div><label>Blur</label><input type="range" id="bsB" min="0" max="100" value="30"></div>
    </div>
    <div class="row" style="margin-top:14px">
      <div><label>Spread</label><input type="range" id="bsS" min="-20" max="50" value="0"></div>
      <div><label>Warna</label><input type="color" id="bsC" value="#1e40af"></div>
    </div>
    <div id="bsPreview" style="height:120px; background:var(--panel2); border-radius:12px; margin:14px 0; display:grid; place-items:center">Preview</div>
    <div class="code-out" id="bsCode">box-shadow: 0px 10px 30px 0px #1e40af;</div>
    <div class="btn-row"><button class="btn primary" id="bsCopy">📋 Salin CSS</button></div>
  </div>`;
window.TOOL_INITS['box-shadow'] = () => {
  const upd = () => {
    const x=$('#bsX').value, y=$('#bsY').value, b=$('#bsB').value, s=$('#bsS').value, c=$('#bsC').value;
    const code = `box-shadow: ${x}px ${y}px ${b}px ${s}px ${c};`;
    $('#bsPreview').style.boxShadow = `${x}px ${y}px ${b}px ${s}px ${c}`;
    $('#bsCode').textContent = code;
  };
  ['#bsX','#bsY','#bsB','#bsS','#bsC'].forEach(s => on($(s), 'input', upd));
  on($('#bsCopy'), 'click', () => { navigator.clipboard.writeText($('#bsCode').textContent).then(()=>toast('Disalin ✅','ok')); });
  upd();
};

window.TOOL_RENDERERS['uuid-gen'] = () => `
  <div class="panel">
    <label>Jumlah UUID</label>
    <input type="number" id="ugCount" value="5" min="1" max="50">
    <div class="btn-row"><button class="btn primary" id="ugGo">🆔 Generate UUID</button></div>
    <div id="ugResult" style="margin-top:14px"></div>
  </div>`;
window.TOOL_INITS['uuid-gen'] = () => {
  on($('#ugGo'), 'click', () => {
    const n = Math.max(1, Math.min(50, parseInt($('#ugCount').value) || 5));
    const uuids = [];
    for(let i = 0; i < n; i++){
      uuids.push('xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random()*16|0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      }));
    }
    $('#ugResult').innerHTML = `<div class="code-out">${uuids.join('\n')}</div>`;
    toast('Generated ✅','ok');
  });
};

window.TOOL_RENDERERS['regex-test'] = () => `
  <div class="panel">
    <label>Pattern</label>
    <input type="text" id="rtPattern" value="\\d+">
    <label style="margin-top:12px">Flags</label>
    <input type="text" id="rtFlags" value="g">
    <label style="margin-top:12px">Test String</label>
    <textarea id="rtText">Hello 123 World 456</textarea>
    <div class="btn-row"><button class="btn primary" id="rtGo">🔍 Test</button></div>
    <div id="rtResult"></div>
  </div>`;
window.TOOL_INITS['regex-test'] = () => {
  on($('#rtGo'), 'click', () => {
    try {
      const pat = $('#rtPattern').value, flags = $('#rtFlags').value, text = $('#rtText').value;
      const re = new RegExp(pat, flags.includes('g') ? flags : flags + 'g');
      const matches = [...text.matchAll(re)];
      let html = `<div class="result"><div class="kv"><span>Jumlah Match</span><span>${matches.length}</span></div>`;
      if(matches.length){
        html += '<div style="margin-top:12px"><b>Matches:</b></div>';
        matches.slice(0, 20).forEach(m => {
          html += `<div style="padding:6px 0; border-bottom:1px solid var(--border); font-size:12.5px"><code style="background:var(--panel3); padding:2px 6px; border-radius:4px">${esc(m[0])}</code> at index ${m.index}</div>`;
        });
      }
      html += '</div>';
      $('#rtResult').innerHTML = html;
      toast('Test selesai ✅','ok');
    } catch(e) {
      $('#rtResult').innerHTML = `<div class="result" style="color:var(--danger)">Error: ${esc(e.message)}</div>`;
      toast('Error','err');
    }
  });
};

window.TOOL_RENDERERS['md-preview'] = () => `
  <div class="panel">
    <label>Markdown</label>
    <textarea id="mpMdInput" placeholder="# Heading&#10;&#10;**Bold**" style="min-height:150px"></textarea>
    <div class="btn-row"><button class="btn primary" id="mpMdGo">👁️ Preview</button></div>
    <div id="mpMdPreview" style="margin-top:14px; border:1px solid var(--border); border-radius:10px; background:var(--panel2); min-height:150px; padding:16px; line-height:1.6"></div>
  </div>`;
window.TOOL_INITS['md-preview'] = () => {
  on($('#mpMdGo'), 'click', () => {
    const md = $('#mpMdInput').value;
    let html = md
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/`(.*?)`/gim, '<code style="background:var(--panel3); padding:2px 6px; border-radius:4px">$1</code>')
      .replace(/^- (.*$)/gim, '<li>$1</li>')
      .replace(/(<li>.*<\/li>)/gim, '<ul>$1</ul>')
      .replace(/\n/gim, '<br>');
    $('#mpMdPreview').innerHTML = html;
    toast('Preview diperbarui ✅','ok');
  });
};

window.TOOL_RENDERERS['qr-api'] = () => `
  <div class="panel">
    <label>Data untuk QR</label>
    <input type="text" id="qaText" value="https://example.com">
    <label style="margin-top:12px">Ukuran</label>
    <select id="qaSize">
      <option value="200">200x200</option>
      <option value="300">300x300</option>
      <option value="400">400x400</option>
    </select>
    <div class="btn-row"><button class="btn primary" id="qaGo">🔳 Request QR</button></div>
    <div id="qaResult" style="margin-top:14px"></div>
  </div>`;
window.TOOL_INITS['qr-api'] = () => {
  on($('#qaGo'), 'click', () => {
    const text = $('#qaText').value.trim();
    const size = $('#qaSize').value;
    if(!text) return toast('Isi teks','err');
    const url = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(text)}&size=${size}x${size}`;
    $('#qaResult').innerHTML = `<div class="result">
      <div style="font-size:12px; color:var(--muted); margin-bottom:8px">URL: ${esc(url)}</div>
      <img src="${url}" style="display:block; margin:0 auto; border-radius:8px">
    </div>`;
    toast('QR berhasil dimuat ✅','ok');
  });
};

/* --- FALLBACK --- */
const FALLBACK_TEMPLATE = (tool) => `
  <div class="panel">
    <p style="color:var(--muted); font-size:13px; margin-bottom:14px">${esc(tool.desc)}</p>
    <div class="result" style="text-align:center; padding:30px">
      <div style="font-size:44px; margin-bottom:12px">${tool.ico}</div>
      <div style="font-size:16px; font-weight:700; margin-bottom:8px">${esc(tool.name)}</div>
      <p style="color:var(--muted); font-size:13px; line-height:1.6">Tools yang sudah berfungsi penuh: Kalkulator, Konversi, Teks, Gambar, PDF, Keamanan, Creator, Keuangan, Produktivitas, Developer.</p>
    </div>
  </div>`;

TOOLS.forEach(t => {
  if(!window.TOOL_RENDERERS[t.id]){
    window.TOOL_RENDERERS[t.id] = () => FALLBACK_TEMPLATE(t);
    window.TOOL_INITS[t.id] = () => {};
  }
});

/* ============ RENDER LANDING CATS ============ */
function renderLandingCats(){
  const el = $('#landingCats');
  if(!el) return;
  el.innerHTML = CATEGORIES.map(c => {
    const count = TOOLS.filter(t => t.cat === c.id).length;
    return `<div class="cat-card" data-cat="${c.id}">
      <div class="cico">${c.ico}</div>
      <h3>${esc(c.name)}</h3>
      <p>${count} tools tersedia</p>
    </div>`;
  }).join('');
  $$('#landingCats .cat-card').forEach(c => on(c, 'click', () => {
    $('#landing').style.display = 'none';
    $('#app').classList.add('active');
    showView('all');
    setTimeout(() => { currentCat = c.dataset.cat; renderAllTools(); }, 50);
    window.scrollTo(0, 0);
  }));
}

function renderSidebarCats(){
  const el = $('#sidebarCats');
  if(!el) return;
  el.innerHTML = CATEGORIES.map(c => {
    const count = TOOLS.filter(t => t.cat === c.id).length;
    return `<div class="nav-item" data-cat="${c.id}">
      <span class="ico">${c.ico}</span>${esc(c.name)}
      <span class="badge">${count}</span>
    </div>`;
  }).join('');
  $$('#sidebarCats .nav-item').forEach(n => on(n, 'click', () => {
    showView('all');
    setTimeout(() => { currentCat = n.dataset.cat; renderAllTools(); }, 50);
    closeSidebar();
  }));
}

function renderDashboardCats(){
  const el = $('#dashboardCats');
  if(!el) return;
  el.innerHTML = CATEGORIES.map(c => {
    const count = TOOLS.filter(t => t.cat === c.id).length;
    return `<div class="cat-card" data-cat="${c.id}">
      <div class="cico">${c.ico}</div>
      <h3>${esc(c.name)}</h3>
      <p>${count} tools</p>
    </div>`;
  }).join('');
  $$('#dashboardCats .cat-card').forEach(c => on(c, 'click', () => {
    showView('all');
    setTimeout(() => { currentCat = c.dataset.cat; renderAllTools(); }, 50);
  }));
}

/* ============ TOOL CARD ============ */
function renderToolCard(t){
  const fav = favorites.includes(t.id);
  return `<div class="tool-card" data-tool="${t.id}">
    <button class="fav-btn ${fav ? 'on' : ''}" data-fav="${t.id}" title="Favorit">${fav ? '⭐' : '☆'}</button>
    <div class="cico">${t.ico}</div>
    <h3>${esc(t.name)}</h3>
    <p>${esc(t.desc)}</p>
    <span class="tag">${esc(CATEGORIES.find(c => c.id === t.cat)?.name || '')}</span>
  </div>`;
}
function attachToolCardEvents(scope){
  $$(scope + ' .tool-card').forEach(c => on(c, 'click', e => {
    if(e.target.classList.contains('fav-btn')) return;
    openTool(c.dataset.tool);
  }));
  $$(scope + ' .fav-btn').forEach(b => on(b, 'click', e => {
    e.stopPropagation();
    toggleFav(b.dataset.fav);
    b.classList.toggle('on');
    b.textContent = b.classList.contains('on') ? '⭐' : '☆';
  }));
}

function renderDashboard(){
  const popular = TOOLS.filter(t => t.popular).slice(0, 8);
  const pg = $('#popularGrid');
  if(pg){ pg.innerHTML = popular.map(renderToolCard).join(''); attachToolCardEvents('#popularGrid'); }
  const latest = TOOLS.slice(-8).reverse();
  const lg = $('#latestGrid');
  if(lg){ lg.innerHTML = latest.map(renderToolCard).join(''); attachToolCardEvents('#latestGrid'); }
  renderDashboardCats();
  if($('#dashTotal')) $('#dashTotal').textContent = TOTAL_TOOLS + '+';
  if($('#dashFav')) $('#dashFav').textContent = favorites.length;
  if($('#dashUsed')) $('#dashUsed').textContent = history.length;
}

/* ============ ALL TOOLS ============ */
let currentCat = 'all';
function renderAllTools(){
  const grid = $('#allToolsGrid');
  const filter = $('#catFilter');
  if(!grid || !filter) return;
  filter.innerHTML = `<div class="chip ${currentCat === 'all' ? 'on' : ''}" data-cat="all">Semua (${TOTAL_TOOLS})</div>` +
    CATEGORIES.map(c => `<div class="chip ${currentCat === c.id ? 'on' : ''}" data-cat="${c.id}">${c.ico} ${c.name}</div>`).join('');
  $$('#catFilter .chip').forEach(ch => on(ch, 'click', () => {
    currentCat = ch.dataset.cat;
    renderAllTools();
  }));
  const list = currentCat === 'all' ? TOOLS : TOOLS.filter(t => t.cat === currentCat);
  grid.innerHTML = list.map(renderToolCard).join('');
  attachToolCardEvents('#allToolsGrid');
}

function renderFavorites(){
  const grid = $('#favGrid');
  if(!grid) return;
  if(!favorites.length){
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--muted); font-size:13px; border:1px dashed var(--border); border-radius:12px">Belum ada tools favorit. Klik ⭐ untuk menandai.</div>';
    return;
  }
  const list = favorites.map(id => TOOLS.find(t => t.id === id)).filter(Boolean);
  grid.innerHTML = list.map(renderToolCard).join('');
  attachToolCardEvents('#favGrid');
}

function renderHistory(){
  const el = $('#historyList');
  if(!el) return;
  if(!history.length){
    el.innerHTML = '<div style="text-align:center; padding:40px; color:var(--muted); font-size:13px; border:1px dashed var(--border); border-radius:12px">Belum ada riwayat.</div>';
    return;
  }
  el.innerHTML = history.map(id => {
    const t = TOOLS.find(x => x.id === id);
    if(!t) return '';
    return `<div class="note-item" style="cursor:pointer" data-tool="${t.id}">
      <div style="flex:1">
        <h5>${t.ico} ${esc(t.name)}</h5>
        <p>${esc(t.desc)}</p>
      </div>
      <span style="font-size:18px">→</span>
    </div>`;
  }).join('');
  $$('#historyList [data-tool]').forEach(i => on(i, 'click', () => openTool(i.dataset.tool)));
}

/* ============ NAVIGATION ============ */
function openTool(id){
  const tool = TOOLS.find(t => t.id === id);
  if(!tool) return;
  history = history.filter(h => h !== id);
  history.unshift(id);
  if(history.length > 20) history = history.slice(0, 20);
  Store.set('history', history);
  $$('.tool-view').forEach(v => v.classList.remove('active'));
  const view = $('#view-tool');
  if(view) view.classList.add('active');
  if($('#toolTitle')) $('#toolTitle').textContent = tool.ico + ' ' + tool.name;
  if($('#toolSub')) $('#toolSub').textContent = tool.desc;
  updateFavBtn(id);
  const content = $('#toolContent');
  if(content){
    content.innerHTML = '';
    if(window.TOOL_RENDERERS && window.TOOL_RENDERERS[id]){
      try {
        content.innerHTML = window.TOOL_RENDERERS[id]();
        if(window.TOOL_INITS && window.TOOL_INITS[id]) window.TOOL_INITS[id]();
      } catch(e) {
        console.error('Tool error:', e);
        content.innerHTML = '<div class="panel"><p style="color:var(--danger)">Terjadi kesalahan saat memuat tool.</p></div>';
      }
    } else {
      content.innerHTML = '<div class="panel"><p style="color:var(--muted)">Tool sedang dalam pengembangan.</p></div>';
    }
  }
  $$('.nav-item').forEach(n => n.classList.remove('active'));
  closeSidebar();
  window.scrollTo(0, 0);
  if($('#dashUsed')) $('#dashUsed').textContent = history.length;
}
function updateFavBtn(id){
  const btn = $('#toolFavBtn');
  if(!btn) return;
  btn.textContent = favorites.includes(id) ? '⭐' : '☆';
  btn.dataset.tool = id;
}
function toggleFav(id){
  if(favorites.includes(id)){
    favorites = favorites.filter(f => f !== id);
    toast('Dihapus dari favorit');
  } else {
    favorites.push(id);
    toast('Ditambahkan ke favorit ⭐','ok');
  }
  Store.set('favorites', favorites);
  if($('#dashFav')) $('#dashFav').textContent = favorites.length;
}

function showView(name){
  $$('.tool-view').forEach(v => v.classList.remove('active'));
  const v = $('#view-' + name);
  if(v) v.classList.add('active');
  $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === name));
  closeSidebar();
  window.scrollTo(0, 0);
  if(name === 'favorites') renderFavorites();
  if(name === 'history') renderHistory();
  if(name === 'all') renderAllTools();
  if(name === 'dashboard') renderDashboard();
}

function closeSidebar(){
  const sb = $('#sidebar'); if(sb) sb.classList.remove('open');
  const ov = $('#overlay'); if(ov) ov.classList.remove('show');
}

/* ============ INIT EVENTS ============ */
renderLandingCats();
renderSidebarCats();
renderDashboard();

on($('#menuBtn'), 'click', () => {
  $('#sidebar').classList.add('open');
  $('#overlay').classList.add('show');
});
on($('#overlay'), 'click', closeSidebar);
$$('.nav-item').forEach(n => on(n, 'click', () => {
  if(n.dataset.view) showView(n.dataset.view);
  else if(n.dataset.tool) openTool(n.dataset.tool);
}));
$$('[data-back]').forEach(b => on(b, 'click', () => showView('dashboard')));
on($('#toolFavBtn'), 'click', () => {
  const id = $('#toolFavBtn').dataset.tool;
  if(!id) return;
  toggleFav(id);
  updateFavBtn(id);
});

/* ============ SEARCH ============ */
on($('#searchInput'), 'input', e => {
  const q = e.target.value.trim().toLowerCase();
  if(!q){ showView('dashboard'); return; }
  showView('all');
  const list = TOOLS.filter(t => t.name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q));
  const grid = $('#allToolsGrid');
  if(!list.length){
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--muted); font-size:13px">Tidak ada hasil untuk "' + esc(q) + '"</div>';
  } else {
    grid.innerHTML = list.map(renderToolCard).join('');
    attachToolCardEvents('#allToolsGrid');
  }
});

/* ============ NOTIF ============ */
on($('#notifBtn'), 'click', e => {
  e.stopPropagation();
  $('#notifPanel').classList.toggle('open');
});
document.addEventListener('click', e => {
  const p = $('#notifPanel');
  if(p && !p.contains(e.target) && e.target !== $('#notifBtn')) p.classList.remove('open');
});
if($('#notifList')){
  $('#notifList').innerHTML = `
    <div class="dp-item">🎉 Selamat datang di ALLTOOLS HUB</div>
    <div class="dp-item">✨ 100+ tools siap digunakan</div>
    <div class="dp-item">🔒 Data Anda 100% privat & lokal</div>
  `;
}

/* ============ PROFILE ============ */
function renderProfile(){
  const name = profile.name || 'User';
  const email = profile.email || '';
  if($('#profileName')) $('#profileName').textContent = name;
  if($('#profileEmail')) $('#profileEmail').textContent = email || 'Belum diatur';
  if($('#profileAvatar')) $('#profileAvatar').textContent = name.charAt(0).toUpperCase();
  if($('#profName')) $('#profName').value = name;
  if($('#profEmail')) $('#profEmail').value = email;
  if($('#userBtn')) $('#userBtn').textContent = name.charAt(0).toUpperCase();
}
renderProfile();
on($('#userBtn'), 'click', () => showView('profile'));
on($('#profSave'), 'click', () => {
  profile.name = $('#profName').value.trim() || 'User';
  profile.email = $('#profEmail').value.trim();
  Store.set('profile', profile);
  renderProfile();
  toast('Profil tersimpan ✅','ok');
});

/* ============ SETTINGS ============ */
on($('#settingsSave'), 'click', () => {
  const theme = $('#settingTheme').value;
  window.__setTheme(theme);
  const tc = $('#settingTextColor').value;
  document.documentElement.style.setProperty('--text', tc);
  Store.set('textColor', tc);
  toast('Pengaturan tersimpan ✅','ok');
});
on($('#settingsReset'), 'click', () => {
  window.__setTheme('light');
  document.documentElement.style.removeProperty('--text');
  if($('#settingTheme')) $('#settingTheme').value = 'light';
  if($('#settingTextColor')) $('#settingTextColor').value = '#0f172a';
  Store.remove('textColor');
  toast('Direset ke default','ok');
});
on($('#exportData'), 'click', () => {
  const data = {
    favorites, history, profile,
    theme: document.documentElement.getAttribute('data-theme'),
    exportedAt: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'alltools-hub-data.json'; a.click();
  URL.revokeObjectURL(url);
  toast('Data berhasil di-export ✅','ok');
});
on($('#clearAllData'), 'click', () => {
  if(!confirm('Yakin hapus semua data?')) return;
  favorites = []; history = []; profile = { name:'User', email:'' };
  Store.remove('favorites'); Store.remove('history'); Store.remove('profile');
  renderProfile(); renderDashboard();
  toast('Semua data dihapus','ok');
});

/* ============ LANDING <-> APP ============ */
['#enterAppBtn','#heroEnterBtn','#ctaEnterBtn'].forEach(sel => {
  on($(sel), 'click', () => {
    $('#landing').style.display = 'none';
    $('#app').classList.add('active');
    showView('dashboard');
    window.scrollTo(0, 0);
  });
});
on($('.sb-brand'), 'click', () => showView('dashboard'));

/* ============ FINAL SAFETY: pastikan loader hilang ============ */
setTimeout(() => {
  const l = $('#loader');
  if(l && !l.classList.contains('hide')){
    l.classList.add('hide');
    setTimeout(() => { l.style.display = 'none'; }, 600);
  }
}, 3000);

console.log('✅ ALLTOOLS HUB v1.0 loaded successfully');