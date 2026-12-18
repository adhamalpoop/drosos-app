/* =========================================================================
   Drosos / Ahl Masr — project monitoring app (shell v1)
   Data: data.json exported from the "Data of Activites" tab
   ========================================================================= */

const CONFIG = {
  /* One-line switch: which classification column the app reads.
     'original'  -> column L / M  (what the team types)
     'suggested' -> column AA / AB (the proposed reclassification) */
  CATEGORY_SOURCE: 'original',

  /* Do accompanying family members count in people numbers?
     false = survivors only (recommended) */
  COUNT_COMPANIONS: true,

  DATA_URL: 'data.json'
};

/* ---------- field indices (see meta.fields) ---------- */
const F = { KEY:0, PID:1, GENDER:2, AGE:3, BAND:4, CAT:5, TYPE:6, ACT:7, SESSION:8,
            LOC:9, PLACE:10, GOV:11, DATE:12, SOURCE:13, ONLINE:14, CAT_S:15, TYPE_S:16 };

const AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const AR_DAYS = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

const CAT_COLORS = {
  'ER1: Psychosocial Support': '#F37668',
  'ER4,5: Social Adaptability': '#408D87',
  'ER6: Skills Development': '#8EC5D5',
  'ER7: Economic Empowerment': '#EBA45C',
  'ER8: Job Placement': '#B4423C',
  'ER9: Entrepreneurship Training': '#C24F48',
  'Other': '#9AA6A8'
};
const CAT_SHORT = {
  'ER1: Psychosocial Support': 'الدعم النفسي',
  'ER4,5: Social Adaptability': 'التكيّف الاجتماعي',
  'ER6: Skills Development': 'تنمية المهارات',
  'ER7: Economic Empowerment': 'التمكين الاقتصادي',
  'ER8: Job Placement': 'التوظيف',
  'ER9: Entrepreneurship Training': 'ريادة الأعمال',
  'Other': 'أخرى'
};
const COMPANION_BAND = 'Accompanying person';
const TYPE_AR = {
  'One-to-One':'جلسات فردية',
  'Group therapy':'جلسات جماعية',
  'Assessment':'تقييم',
  'Expressive Art':'فن تعبيري',
  'Performing Arts':'فنون أدائية',
  'Events':'فعاليات',
  'Trips':'رحلات',
  'Camps':'معسكرات',
  'Career Readiness Camps':'معسكرات تأهيل مهني',
  'Sports Training':'تدريب رياضي',
  'Develop and distribute awareness materials':'مواد توعوية',
  'Vocational Training':'تدريب مهني',
  'Monthly support group':'مجموعة دعم شهرية',
  'Volunteer':'تطوع',
  'Social Reintegration Activity':'نشاط إدماج اجتماعي',
  'Peer-to-Peer Mentorship':'إرشاد أقران',
  'Social gathering':'لقاء اجتماعي',
  'Organize corporate inclusion programs':'برامج دمج بالشركات',
  'Conduct awareness sessions in schools and universities':'جلسات توعية بالمدارس والجامعات',
  'Monthly resilience workshops':'ورش مرونة نفسية شهرية',
  'Digital Literacy':'محو الأمية الرقمية',
  'Job Placement':'التوظيف',
  'Job interviews':'مقابلات العمل',
  'Entrepreneurship Training':'تدريب ريادة الأعمال',
  'Business plan submission':'تقديم خطط الأعمال',
  'Employability skills training':'تدريب مهارات التوظيف',
  'Other Professional trainings':'تدريبات مهنية أخرى',
  'Recreational and cultural activities':'أنشطة ترفيهية وثقافية',
  'Other':'أخرى',
  'Psychoeducation':'سيكوإديوكيشن'
};
const typeLabel = t => EN() ? ((t && t !== 'غير محدد') ? t : 'Not recorded') : (TYPE_AR[t] || t || 'غير محدد');
const GOV_AR = {
  'Cairo':'القاهرة','Giza':'الجيزة','Alexandria':'الإسكندرية','Qalyubia':'القليوبية','Dakahlia':'الدقهلية',
  'Sharqia':'الشرقية','Gharbia':'الغربية','Monufia':'المنوفية','Menoufia':'المنوفية','Beheira':'البحيرة',
  'Kafr El Sheikh':'كفر الشيخ','Damietta':'دمياط','Port Said':'بورسعيد','Ismailia':'الإسماعيلية','Suez':'السويس',
  'North Sinai':'شمال سيناء','South Sinai':'جنوب سيناء','Fayoum':'الفيوم','Beni Suef':'بني سويف','Minya':'المنيا',
  'Asyut':'أسيوط','Sohag':'سوهاج','Qena':'قنا','Luxor':'الأقصر','Aswan':'أسوان','Red Sea':'البحر الأحمر',
  'New Valley':'الوادي الجديد','Matrouh':'مطروح'
};
const govLabel = g => EN() ? ((g && g !== 'غير محدد') ? g : 'Not recorded') : (GOV_AR[g] || g);

/* ---------- state ---------- */
const state = {
  view: 'dash',
  period: 'month',
  anchor: new Date(2026, 10, 1),      // set from data on load
  custom: { from: null, to: null },
  report: 'month',
  reportLang: (window.I18N ? I18N.lang() : 'ar'),
  lang: (window.I18N ? I18N.lang() : 'ar'),
  indOutcome: 'all',
  indBasis: 'all',
  filters: { cat:new Set(), type:new Set(), act:new Set(), gov:new Set(), gender:new Set(), band:new Set(), loc:new Set(), online:new Set() }
};

let DATA = { meta:{}, rows:[] };

/* ---------- language ---------- */
/* One switch drives the whole interface: EN() picks the English wording,
   T(ar,en) picks a label. Numbers never change with the language. */
const EN = () => (window.I18N ? I18N.lang() === 'en' : false);
const T = (ar, en) => (EN() ? en : ar);

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const n = v => (v==null||v==='') ? 0 : Number(v);
const fmt = v => n(v).toLocaleString('en-US');
const pct = (a,b) => b ? Math.round(1000*a/b)/10 : 0;
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parseISO = s => { const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); };
/* real current date at local midnight — one source of truth for "today" */
const todayMid = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const catOf = r => CONFIG.CATEGORY_SOURCE==='original' ? r[F.CAT] : r[F.CAT_S];
const typeOf = r => CONFIG.CATEGORY_SOURCE==='original' ? r[F.TYPE] : r[F.TYPE_S];
const isCompanion = r => r[F.BAND]===COMPANION_BAND;
const catName = c => EN() ? (CAT_EN[c] || c || 'No category') : (CAT_SHORT[c] || c || 'بدون فئة');
const catColor = c => CAT_COLORS[c] || '#9AA6A8';

/* ---------- periods ---------- */
function weekStart(d){ const off=(d.getDay()+1)%7; const x=new Date(d); x.setDate(d.getDate()-off); return x; }
function periodBounds(type, anchor, custom){
  let from, to;
  if(type==='day'){ from=new Date(anchor); to=new Date(anchor); }
  else if(type==='week'){ from=weekStart(anchor); to=new Date(from); to.setDate(from.getDate()+6); }
  else if(type==='month'){ from=new Date(anchor.getFullYear(),anchor.getMonth(),1); to=new Date(anchor.getFullYear(),anchor.getMonth()+1,0); }
  else if(type==='quarter'){ const q=Math.floor(anchor.getMonth()/3); from=new Date(anchor.getFullYear(),q*3,1); to=new Date(anchor.getFullYear(),q*3+3,0); }
  else if(type==='half'){ const h=anchor.getMonth()<6?0:1; from=new Date(anchor.getFullYear(),h*6,1); to=new Date(anchor.getFullYear(),h*6+6,0); }
  else if(type==='year'){ from=new Date(anchor.getFullYear(),0,1); to=new Date(anchor.getFullYear(),11,31); }
  else { from = custom.from||new Date(anchor); to = custom.to||new Date(anchor); }
  return {from,to};
}
function periodLabel(type, from, to){
  if(EN()) return periodLabelEn(type, from, to);
  if(type==='day') return `${from.getDate()} ${AR_MONTHS[from.getMonth()]} ${from.getFullYear()}`;
  if(type==='week') return `${from.getDate()} ${AR_MONTHS[from.getMonth()]} – ${to.getDate()} ${AR_MONTHS[to.getMonth()]}`;
  if(type==='month') return `${AR_MONTHS[from.getMonth()]} ${from.getFullYear()}`;
  if(type==='quarter') return `الربع ${Math.floor(from.getMonth()/3)+1} · ${from.getFullYear()}`;
  if(type==='half') return `${from.getMonth()<6?'النصف الأول':'النصف الثاني'} · ${from.getFullYear()}`;
  if(type==='year') return `سنة ${from.getFullYear()}`;
  return `${from.getDate()} ${AR_MONTHS[from.getMonth()]} – ${to.getDate()} ${AR_MONTHS[to.getMonth()]} ${to.getFullYear()}`;
}
function shiftAnchor(type, anchor, dir){
  const d = new Date(anchor);
  if(type==='day') d.setDate(d.getDate()+dir);
  else if(type==='week') d.setDate(d.getDate()+7*dir);
  else if(type==='month') d.setMonth(d.getMonth()+dir);
  else if(type==='quarter') d.setMonth(d.getMonth()+3*dir);
  else if(type==='half') d.setMonth(d.getMonth()+6*dir);
  else if(type==='year') d.setFullYear(d.getFullYear()+dir);
  return d;
}

/* ---------- filtering ---------- */
function rowMatchesFilters(r){
  const f=state.filters;
  if(f.cat.size && !f.cat.has(catOf(r))) return false;
  if(f.type.size && !f.type.has(typeOf(r))) return false;
  if(f.act.size && !f.act.has(r[F.ACT])) return false;
  if(f.gov.size && !f.gov.has(r[F.GOV])) return false;
  if(f.gender.size && !f.gender.has(r[F.GENDER])) return false;
  if(f.band.size && !f.band.has(r[F.BAND])) return false;
  if(f.loc.size && !f.loc.has(r[F.LOC])) return false;
  if(f.online.size && !f.online.has(r[F.ONLINE]||'—')) return false;
  return true;
}
function rowsIn(from,to){
  const a=iso(from), b=iso(to);
  return DATA.rows.filter(r=> r[F.DATE]>=a && r[F.DATE]<=b && rowMatchesFilters(r));
}
function rowsUpTo(to){
  const b=iso(to);
  return DATA.rows.filter(r=> r[F.DATE]<=b && rowMatchesFilters(r));
}
function peopleSplit(rows){
  const surv=new Set(), comp=new Set();
  for(const r of rows){ const k=r[F.KEY]; if(!k) continue; (isCompanion(r)?comp:surv).add(k); }
  const all=new Set([...surv,...comp]);
  return {survivors:surv.size, companions:comp.size, total:all.size};
}
function people(rows){
  const seen=new Set();
  for(const r of rows){
    if(!CONFIG.COUNT_COMPANIONS && isCompanion(r)) continue;
    const k=r[F.KEY]; if(k) seen.add(k);
  }
  return seen.size;
}
function prevBounds(){
  const {from,to}=periodBounds(state.period, state.anchor, state.custom);
  if(state.period==='custom'){
    const days=Math.round((to-from)/86400000)+1;
    const pTo=new Date(from); pTo.setDate(from.getDate()-1);
    const pFrom=new Date(pTo); pFrom.setDate(pTo.getDate()-days+1);
    return {from:pFrom,to:pTo};
  }
  const pAnchor=shiftAnchor(state.period, from, -1);
  return periodBounds(state.period, pAnchor, state.custom);
}

/* ---------- small view helpers ---------- */
function deltaHTML(cur, prev){
  if(!prev) return `<span class="delta flat">—</span>`;
  const d=Math.round(1000*(cur-prev)/prev)/10;
  if(!isFinite(d)) return `<span class="delta flat">—</span>`;
  const cls = d>0?'up':(d<0?'down':'flat');
  const arrow = d>0?'▲':(d<0?'▼':'•');
  return `<span class="delta ${cls}">${arrow} ${Math.abs(d)}% ${T('عن السابق','vs previous')}</span>`;
}
function peopleNote(){
  return CONFIG.COUNT_COMPANIONS ? T('مع احتساب المرافقين','including companions') : T('بدون المرافقين','excluding companions');
}

/* ---------- SVG charts ---------- */
function vBarChart(el, items, opt={}){
  const rotate = items.length>8;
  const W=340, H=(opt.height||150)+(rotate?14:0), padB=rotate?34:26, padT=16, padS=12;
  const max=Math.max(1,...items.map(i=>i.value));
  const bw=(W-padS*2)/items.length;
  const bars=items.map((it,i)=>{
    const h=Math.round((H-padB-padT)*(it.value/max));
    const x=padS+i*bw+bw*0.18, w=bw*0.64, y=H-padB-h;
    const showLabel = items.length<=12 || i%Math.ceil(items.length/8)===0;
    const showVal = items.length<=16 && it.value>0;
    return `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${Math.max(h,it.value?2:0)}" rx="4" fill="${it.color||'#408D87'}"/>
      ${showVal?`<text class="barval" x="${(x+w/2).toFixed(1)}" y="${y-5}" text-anchor="middle">${fmt(it.value)}</text>`:''}
      ${showLabel?(rotate
        ? `<text class="axis" x="${(x+w/2).toFixed(1)}" y="${H-padB+10}" text-anchor="end" transform="rotate(-38 ${(x+w/2).toFixed(1)} ${H-padB+10})">${it.label}</text>`
        : `<text class="axis" x="${(x+w/2).toFixed(1)}" y="${H-8}" text-anchor="middle">${it.label}</text>`):''}`;
  }).join('');
  const grid=[0.25,0.5,0.75,1].map(f=>`<line class="gridline" x1="${padS}" x2="${W-padS}" y1="${H-padB-(H-padB-padT)*f}" y2="${H-padB-(H-padB-padT)*f}"/>`).join('');
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" direction="ltr">${grid}${bars}</svg>`;
}
function hBarChart(el, items, opt={}){
  const W=340, rowH=26, padT=4;
  const max=Math.max(1,...items.map(i=>i.value));
  const H=padT+items.length*rowH+4;
  const labelW=EN()?134:112, valW=44;
  const body=items.map((it,i)=>{
    const y=padT+i*rowH;
    const w=Math.round((W-labelW-valW-10)*(it.value/max));
    if(EN()) return `<text class="axis" x="2" y="${y+13}" text-anchor="start">${it.label}</text>
      <rect x="${labelW}" y="${y+4}" width="${Math.max(w,2)}" height="14" rx="7" fill="${it.color||'#408D87'}"/>
      <text class="barval" x="${labelW+w+6}" y="${y+15}" text-anchor="start">${fmt(it.value)}</text>`;
    return `<text class="axis" x="${W-2}" y="${y+13}" text-anchor="end">${it.label}</text>
      <rect x="${W-labelW-w}" y="${y+4}" width="${Math.max(w,2)}" height="14" rx="7" fill="${it.color||'#408D87'}"/>
      <text class="barval" x="${W-labelW-w-6}" y="${y+15}" text-anchor="end">${fmt(it.value)}</text>`;
  }).join('');
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" direction="ltr">${body}</svg>`;
}
function donutChart(el, legendEl, items){
  const S=132, R=58, r=38, cx=S/2, cy=S/2;
  const rawTotal=items.reduce((a,b)=>a+b.value,0);
  const total=rawTotal||1;
  let a0=-Math.PI/2, paths='';
  for(const it of items){
    const a1=a0+(it.value/total)*Math.PI*2;
    const large=(a1-a0)>Math.PI?1:0;
    const x0=cx+R*Math.cos(a0), y0=cy+R*Math.sin(a0), x1=cx+R*Math.cos(a1), y1=cy+R*Math.sin(a1);
    const x2=cx+r*Math.cos(a1), y2=cy+r*Math.sin(a1), x3=cx+r*Math.cos(a0), y3=cy+r*Math.sin(a0);
    if(it.value>0) paths+=`<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} A${r} ${r} 0 ${large} 0 ${x3.toFixed(1)} ${y3.toFixed(1)} Z" fill="${it.color}"/>`;
    a0=a1;
  }
  const track=`<circle cx="${cx}" cy="${cy}" r="${(R+r)/2}" fill="none" stroke="#F0EEEA" stroke-width="${R-r}"/>`;
  el.innerHTML=`<svg viewBox="0 0 ${S} ${S}" role="img" direction="ltr">${track}${paths}
    <text class="center" x="${cx}" y="${cy+2}" text-anchor="middle">${fmt(rawTotal)}</text>
    <text class="centersub" x="${cx}" y="${cy+16}" text-anchor="middle">${rawTotal?T('سجل','records'):T('لا بيانات','no data')}</text></svg>`;
  legendEl.innerHTML=items.map(it=>`<div class="legrow"><span class="dot" style="background:${it.color}"></span>
    <span class="nm">${it.label}</span><span class="vl">${fmt(it.value)}</span><span class="pc">${pct(it.value,total)}%</span></div>`).join('');
}

/* ---------- dashboard ---------- */
function syncReportSeg(){
  $$('#reportSeg button').forEach(b=>b.classList.toggle('on', b.dataset.r===state.period));
}
function renderPeriodBar(){
  $$('#periodSeg button').forEach(b=>b.classList.toggle('on', b.dataset.p===state.period));
  syncReportSeg();
  const {from,to}=periodBounds(state.period,state.anchor,state.custom);
  $('#periodLabel').textContent=periodLabel(state.period,from,to);
  const days=Math.round((to-from)/86400000)+1;
  const inRange=rowsIn(from,to).length;
  $('#periodSub').textContent=T(`${days} يومًا · ${fmt(inRange)} سجل حضور`, `${days} days · ${fmt(inRange)} attendance records`);
  $('#customRange').classList.toggle('hidden', state.period!=='custom');
  if(state.period==='custom'){
    $('#fromD').value=iso(from); $('#toD').value=iso(to);
  }
  const next=shiftAnchor(state.period,state.anchor,1);
  const nextFrom=periodBounds(state.period,next,state.custom).from;
  $('#nextP').disabled = state.period!=='custom' && nextFrom>todayMid();
}
function renderKpis(){
  const {from,to}=periodBounds(state.period,state.anchor,state.custom);
  const cur=rowsIn(from,to), pb=prevBounds(), prev=rowsIn(pb.from,pb.to);
  const curPeople=people(cur), prevPeople=people(prev);
  const curActs=new Set(cur.map(r=>r[F.ACT])).size, prevActs=new Set(prev.map(r=>r[F.ACT])).size;
  const curDays=new Set(cur.map(r=>r[F.DATE])).size, prevDays=new Set(prev.map(r=>r[F.DATE])).size;
  const sp=peopleSplit(cur), spPrev=peopleSplit(prev);
  const cards=[
    {c:'c1',lbl:T('سجلات الحضور','Attendance records'),val:cur.length,sub:T('صفوف مسجّلة في الفترة','rows logged in the period'),d:deltaHTML(cur.length,prev.length)},
    {c:'c2',lbl:T('مستفيدون فريدون','Unique beneficiaries'),val:sp.total,sub:T(`منهم ${fmt(sp.companions)} مرافق · ${fmt(sp.survivors)} ناجٍ`,`${fmt(sp.companions)} companions · ${fmt(sp.survivors)} survivors`),d:deltaHTML(sp.total,spPrev.total)},
    {c:'c3',lbl:T('أنشطة منفّذة','Activities delivered'),val:curActs,sub:T('أسماء أنشطة مختلفة','distinct activity names'),d:deltaHTML(curActs,prevActs)},
    {c:'c4',lbl:T('أيام نشاط','Activity days'),val:curDays,sub:T('أيام فيها إدخال واحد على الأقل','days with at least one entry'),d:deltaHTML(curDays,prevDays)}
  ];
  $('#kpis').innerHTML=cards.map(k=>`<div class="kpi ${k.c}"><div class="lbl">${k.lbl}</div>
    <div class="val">${fmt(k.val)}</div><div class="sub">${k.sub}</div>${k.d}</div>`).join('');
  const noticeEl=$('#emptyNotice');
  if(noticeEl){
    const show = !cur.length;
    noticeEl.classList.toggle('hidden', !show);
    if(show){
      const last=parseISO(DATA.meta.date_max);
      const lastFull = EN() ? `${last.getDate()} ${MONTHS_EN[last.getMonth()]} ${last.getFullYear()}` : `${last.getDate()} ${AR_MONTHS[last.getMonth()]} ${last.getFullYear()}`;
      const lastMonth = EN() ? `${MONTHS_EN[last.getMonth()]} ${last.getFullYear()}` : `${AR_MONTHS[last.getMonth()]} ${last.getFullYear()}`;
      noticeEl.innerHTML=`<div class="card notice"><h3>${T('لا توجد بيانات في هذه الفترة','No data in this period')}</h3>
        <p class="muted">${T('آخر إدخال في الشيت','Last entry in the sheet')}: ${lastFull}.</p>
        <button class="fbtn" id="jumpLast">${T('اذهب إلى','Go to')} ${lastMonth}</button></div>`;
      const btn=$('#jumpLast');
      if(btn) btn.onclick=()=>{ state.anchor=new Date(last.getFullYear(),last.getMonth(),1); state.period='month'; renderAll(); };
    }
  }
}
function renderTrend(){
  const {from,to}=periodBounds(state.period,state.anchor,state.custom);
  const rows=rowsIn(from,to);
  const span=Math.round((to-from)/86400000)+1;
  let mode = span<=31 ? 'day' : (span<=140 ? 'week' : 'month');
  const buckets=new Map();
  const keyOf=d=>{
    if(mode==='day') return iso(d);
    if(mode==='week') return iso(weekStart(d));
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
  };
  for(const r of rows){ const d=parseISO(r[F.DATE]); const k=keyOf(d); buckets.set(k,(buckets.get(k)||0)+1); }
  /* fill gaps */
  const items=[];
  if(mode==='day'){
    for(let d=new Date(from); d<=to; d.setDate(d.getDate()+1)){
      items.push({label:String(d.getDate()), value:buckets.get(iso(d))||0});
    }
  } else if(mode==='week'){
    for(let d=weekStart(from); d<=to; d.setDate(d.getDate()+7)){
      items.push({label:`${d.getDate()}/${d.getMonth()+1}`, value:buckets.get(iso(d))||0});
    }
  } else {
    for(let d=new Date(from.getFullYear(),from.getMonth(),1); d<=to; d.setMonth(d.getMonth()+1)){
      const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      items.push({label:EN()?MONTHS_EN[d.getMonth()].slice(0,3):AR_MONTHS[d.getMonth()].slice(0,4), value:buckets.get(k)||0});
    }
  }
  const peak=Math.max(0,...items.map(i=>i.value));
  const modeTxt = mode==='day' ? T('يومي','daily') : (mode==='week' ? T('أسبوعي','weekly') : T('شهري','monthly'));
  $('#trendHint').textContent = modeTxt + (peak?T(` · أعلى قيمة ${fmt(peak)}`, ` · peak ${fmt(peak)}`):'');
  vBarChart($('#trendChart'), items.map(i=>({...i,color:'#408D87'})));
}
function renderCategory(){
  const {from,to}=periodBounds(state.period,state.anchor,state.custom);
  const rows=rowsIn(from,to);
  const m=new Map();
  for(const r of rows){ const c=catOf(r); m.set(c,(m.get(c)||0)+1); }
  const items=[...m.entries()].sort((a,b)=>b[1]-a[1]).map(([c,v])=>({label:catChartName(c), value:v, color:catColor(c)}));
  donutChart($('#catDonut'), $('#catLegend'), items);
}
function renderTargets(){
  const {to}=periodBounds(state.period,state.anchor,state.custom);
  const rows=rowsUpTo(to);
  const targets = DATA.meta.targets || {};
  const byCat=new Map();
  for(const r of rows){
    const k=r[F.KEY]; if(!k) continue;
    const c=catOf(r); if(!byCat.has(c)) byCat.set(c,{s:new Set(),c:new Set()});
    (isCompanion(r)?byCat.get(c).c:byCat.get(c).s).add(k);
  }
  const order=Object.keys(targets).filter(k=>!k.startsWith('_'));
  const items=order.map(c=>{
    const e=byCat.get(c)||{s:new Set(),c:new Set()};
    return {label:catChartName(c), surv:e.s.size, comp:e.c.size, got:new Set([...e.s,...e.c]).size, tgt:n(targets[c]), color:catColor(c)};
  });
  const W=340, rowH=44, H=items.length*rowH+6;
  const labelW=EN()?116:84, valW=104;
  const body=items.map((it,i)=>{
    const y=i*rowH+6;
    const full=W-labelW-valW-8;
    const w=Math.round(full*Math.min(1,it.got/(it.tgt||1)));
    if(EN()) return `<text class="axis" x="2" y="${y+13}" text-anchor="start">${it.label}</text>
      <rect x="${labelW}" y="${y+2}" width="${full}" height="12" rx="6" fill="#F0EEEA"/>
      <rect x="${labelW}" y="${y+2}" width="${Math.max(w,2)}" height="12" rx="6" fill="${it.color}"/>
      <text class="barval" x="${labelW+full+6}" y="${y+12}" text-anchor="start">${fmt(it.surv)}+${fmt(it.comp)} / ${fmt(it.tgt)}</text>`;
    return `<text class="axis" x="${W-2}" y="${y+13}" text-anchor="end">${it.label}</text>
      <rect x="${W-labelW-full}" y="${y+2}" width="${full}" height="12" rx="6" fill="#F0EEEA"/>
      <rect x="${W-labelW-w}" y="${y+2}" width="${Math.max(w,2)}" height="12" rx="6" fill="${it.color}"/>
      <text class="barval" x="${W-labelW-full-6}" y="${y+12}" text-anchor="end">${fmt(it.surv)}+${fmt(it.comp)} / ${fmt(it.tgt)}</text>`;
  }).join('');
  $('#targetBars').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" direction="ltr">${body}</svg>`;
}
function renderDemographics(){
  const {from,to}=periodBounds(state.period,state.anchor,state.custom);
  let rows=rowsIn(from,to).filter(r=>!isCompanion(r));   // demographics are survivors only
  const uniqBy = getter => {
    const m=new Map();
    for(const r of rows){ const k=r[F.KEY]; if(!k) continue; const v=getter(r); if(!m.has(v)) m.set(v,new Set()); m.get(v).add(k); }
    return new Map([...m.entries()].map(([k,set])=>[k,set.size]));
  };
  const g=uniqBy(r=>r[F.GENDER]||'غير محدد');
  const total=[...g.values()].reduce((a,b)=>a+b,0)||1;
  const order=['Female','Male','غير محدد'];
  const colors={'Female':'#F37668','Male':'#408D87','غير محدد':'#C9CFD0'};
  const names = EN() ? {'Female':'Female','Male':'Male','غير محدد':'Not recorded'} : {'Female':'إناث','Male':'ذكور','غير محدد':'غير محدد'};
  let x=0, segs='';
  for(const k of order){
    const v=g.get(k)||0; if(!v) continue;
    const w=(v/total)*340;
    segs+=`<rect x="${x.toFixed(1)}" y="0" width="${Math.max(w-2,1).toFixed(1)}" height="16" rx="5" fill="${colors[k]}"/>
      <text class="barval" x="${(x+w/2).toFixed(1)}" y="34" text-anchor="middle">${pct(v,total)}%</text>`;
    x+=w;
  }
  const legend=order.filter(k=>g.get(k)).map(k=>`<div class="legrow"><span class="dot" style="background:${colors[k]}"></span><span class="nm">${names[k]}</span><span class="vl">${fmt(g.get(k))}</span></div>`).join('');
  $('#genderBar').innerHTML=`<svg viewBox="0 0 340 42" role="img" direction="ltr">${segs}</svg><div class="legend" style="margin-top:6px">${legend}</div>`;
  $('#demoHint').textContent = T('أشخاص فريدون · بدون المرافقين','unique people · companions excluded');

  const bm=uniqBy(r=>r[F.BAND]||'غير محدد');
  const bands = EN() ? [['Children','Children'],['Youth','Youth'],['Adult','Adults']] : [['Children','أطفال'],['Youth','شباب'],['Adult','بالغون']];
  const items=bands.map(([k,l])=>({label:l, value:bm.get(k)||0, color:'#8EC5D5'}));
  vBarChart($('#ageBars'), items, {height:120});
}
function renderTypes(){
  const {from,to}=periodBounds(state.period,state.anchor,state.custom);
  const rows=rowsIn(from,to);
  const m=new Map();
  for(const r of rows){ const t=typeOf(r)||'غير محدد'; m.set(t,(m.get(t)||0)+1); }
  const items=[...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8)
    .map(([t,v])=>({label:typeLabel(t), value:v, color:'#EBA45C'}));
  hBarChart($('#typeBars'), items);
}
function renderGovs(){
  const {from,to}=periodBounds(state.period,state.anchor,state.custom);
  const rows=rowsIn(from,to);
  const m=new Map();
  for(const r of rows){ const g=r[F.GOV]||'غير محدد'; m.set(g,(m.get(g)||0)+1); }
  const items=[...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8)
    .map(([g,v])=>({label:govLabel(g), value:v, color:'#408D87'}));
  hBarChart($('#govBars'), items);
}
function renderHealth(){
  const {from,to}=periodBounds(state.period,state.anchor,state.custom);
  const rows=rowsIn(from,to);
  const last=DATA.meta.date_max;
  const lastD=parseISO(last);
  const today=todayMid();
  const gapDays=Math.round((today-lastD)/86400000);
  const noCat=rows.filter(r=>!catOf(r)).length;
  const noGender=rows.filter(r=>!['Female','Male'].includes(r[F.GENDER])).length;
  const dupMap=new Map();
  for(const r of rows){ const k=`${r[F.KEY]}|${r[F.DATE]}|${r[F.ACT]}`; dupMap.set(k,(dupMap.get(k)||0)+1); }
  const dups=[...dupMap.values()].filter(v=>v>1).reduce((a,b)=>a+(b-1),0);
  const lastPill = gapDays>14?'bad':(gapDays>7?'warn':'ok');
  const dFull = d => EN() ? `${d.getDate()} ${MONTHS_EN[d.getMonth()]} ${d.getFullYear()}` : `${d.getDate()} ${AR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  const dShort = d => EN() ? `${d.getDate()} ${MONTHS_EN[d.getMonth()]}` : `${d.getDate()} ${AR_MONTHS[d.getMonth()]}`;
  const rowsHtml=[
    `<div class="hrow"><span class="pill ${lastPill}">${T('آخر إدخال','Last entry')}</span><span class="t">${dFull(lastD)}</span><span class="v">${T(`قبل ${gapDays} يومًا`,`${gapDays} days ago`)}</span></div>`,
    `<div class="hrow"><span class="pill ${noCat?'warn':'ok'}">${T('بدون فئة','No category')}</span><span class="t">${T('صفوف في الفترة','rows in the period')}</span><span class="v">${fmt(noCat)}</span></div>`,
    `<div class="hrow"><span class="pill ${noGender?'warn':'ok'}">${T('جنس غير محدد','Gender not recorded')}</span><span class="t">${T('صفوف في الفترة','rows in the period')}</span><span class="v">${fmt(noGender)}</span></div>`,
    `<div class="hrow"><span class="pill ${dups?'warn':'ok'}">${T('تكرارات محتملة','Possible duplicates')}</span><span class="t">${T('نفس المستفيد واليوم والنشاط','same beneficiary, day and activity')}</span><span class="v">${fmt(dups)}</span></div>`
  ];
  /* weekly gaps per category over the last 8 weeks */
  const cats=[...new Set(DATA.rows.map(catOf))].filter(Boolean);
  const weeks=[];
  const wEnd=todayMid();
  for(let i=0;i<8;i++){ const e=new Date(wEnd); e.setDate(e.getDate()-7*i); const s=new Date(e); s.setDate(e.getDate()-6); weeks.push({s,e}); }
  const wd=watchdogModel();
  const lastRows=wd.perCat.map(x=>{
    const pill=x.gap===null?'bad':(x.gap>7?(x.gap>14?'bad':'warn'):'ok');
    const d=x.last?parseISO(x.last):null;
    return `<div class="hrow"><span class="pill ${pill}">${x.gap===null?T('لا يوجد','none'):T(x.gap+' يوم',x.gap+' days')}</span><span class="t">${T('آخر إدخال · ','last entry · ')}${catName(x.cat)}</span><span class="v">${d?dShort(d):'—'}</span></div>`;
  }).join('');
  const gapRows=cats.map(c=>{
    const miss=weeks.filter(w=>!DATA.rows.some(r=>catOf(r)===c && r[F.DATE]>=iso(w.s) && r[F.DATE]<=iso(w.e))).length;
    const pill=miss===0?'ok':(miss<=2?'warn':'bad');
    return `<div class="hrow"><span class="pill ${pill}">${miss===0?T('منتظم','on track'):T(miss+' أسابيع',miss+' weeks')}</span><span class="t">${catName(c)}</span><span class="v">${T(`${miss} من 8 أسابيع بدون إدخال`,`${miss} of 8 weeks with no entry`)}</span></div>`;
  }).join('');
  $('#healthHint').textContent=T('آخر 8 أسابيع','last 8 weeks');
  $('#healthList').innerHTML=rowsHtml+`<div style="height:6px"></div>`+lastRows+`<div style="height:6px"></div>`+gapRows;
}


/* ---------- data-entry watchdog ---------- */
function watchdogModel(){
  const today=todayMid();
  const lastAll=parseISO(DATA.meta.date_max);
  const sheetGap=Math.round((today-lastAll)/86400000);
  const cats=[...new Set(DATA.rows.map(catOf))].filter(Boolean);
  const perCat=cats.map(c=>{
    let last=null;
    for(const r of DATA.rows){ if(catOf(r)!==c) continue; if(!last||r[F.DATE]>last) last=r[F.DATE]; }
    const d=last?parseISO(last):null;
    const gap=d?Math.round((today-d)/86400000):null;
    return {cat:c,last, gap};
  }).sort((a,b)=>(b.gap??9999)-(a.gap??9999));
  const silent7=perCat.filter(x=>x.gap===null||x.gap>7);
  return {today,lastAll,sheetGap,perCat,silent7};
}
function renderWatchdog(){
  const el=$('#watchdog'); if(!el) return;
  const m=watchdogModel();
  if(!m.silent7.length){ el.classList.add('hidden'); el.innerHTML=''; return; }
  const allStale = m.silent7.length===m.perCat.length;
  const dShort = d => EN() ? `${d.getDate()} ${MONTHS_EN[d.getMonth()]}` : `${d.getDate()} ${AR_MONTHS[d.getMonth()]}`;
  const head = allStale
    ? T(`لا توجد أي أنشطة مسجّلة منذ ${m.sheetGap} يومًا (آخر إدخال ${dShort(m.lastAll)})`,
        `No activity logged for ${m.sheetGap} days (last entry ${dShort(m.lastAll)})`)
    : T(`لا توجد أنشطة هذا الأسبوع في: ${m.silent7.map(x=>catName(x.cat)).join('، ')}`,
        `No activity this week in: ${m.silent7.map(x=>catName(x.cat)).join(', ')}`);
  const lines = m.silent7.map(x=>T(
    `• ${catName(x.cat)}: آخر إدخال ${x.last?dShort(parseISO(x.last)):'لا يوجد'} (قبل ${x.gap??'—'} يومًا)`,
    `• ${catName(x.cat)}: last entry ${x.last?dShort(parseISO(x.last)):'none'} (${x.gap??'—'} days ago)`));
  const text = `${T('تنبيه إدخال البيانات','Data-entry alert')} — ${DATA.meta.tab}\n${head}\n${lines.join('\n')}`;
  el.classList.remove('hidden');
  el.innerHTML=`<div class="card wd">
    <div class="wdhead"><span class="pill ${allStale?'bad':'warn'}">${T('تنبيه','Alert')}</span><h3>${T('متابعة الإدخال','Data-entry follow-up')}</h3></div>
    <p class="wdtext">${head}</p>
    <div class="wdlist">${lines.map(l=>`<div class="wdrow">${l.replace('• ','')}</div>`).join('')}</div>
    <button class="fbtn ghost" id="copyWatch">${T('نسخ التنبيه','Copy alert')}</button>
  </div>`;
  const b=$('#copyWatch'); if(b) b.onclick=async()=>{
    try{ await navigator.clipboard.writeText(text); b.textContent=T('تم النسخ ✓','Copied ✓'); setTimeout(()=>b.textContent=T('نسخ التنبيه','Copy alert'),1600);}catch(e){ alert(text); }
  };
}

/* ---------- filters UI ---------- */
function distinctValues(getter){
  const m=new Map();
  for(const r of DATA.rows){ const v=getter(r)||'—'; m.set(v,(m.get(v)||0)+1); }
  return [...m.entries()].sort((a,b)=>b[1]-a[1]);
}

/* ---------- compact cascading dropdowns: category → activity type → activity name ---------- */
const CAT_ORDER = Object.keys(CAT_SHORT);
const escHtml = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const filtersActive = () => Object.values(state.filters).some(s=>s.size);

/* A choice must stay valid when a level above it changes: a type outside the
   chosen category, and an activity outside the chosen category + type, are dropped. */
function pruneFilters(){
  const f=state.filters;
  if(f.type.size){
    const pool=f.cat.size ? DATA.rows.filter(r=>f.cat.has(catOf(r))) : DATA.rows;
    const ok=new Set(pool.map(typeOf));
    for(const t of [...f.type]) if(!ok.has(t)) f.type.delete(t);
  }
  if(f.act.size){
    const pool=DATA.rows.filter(r=>
      (!f.cat.size || f.cat.has(catOf(r))) && (!f.type.size || f.type.has(typeOf(r))));
    const ok=new Set(pool.map(r=>r[F.ACT]));
    for(const a of [...f.act]) if(!ok.has(a)) f.act.delete(a);
  }
}

function uniqBy(rows, getter){
  const s=new Set();
  for(const r of rows){ const v=getter(r); if(v) s.add(v); }
  return [...s];
}

/* Fill one <select>. set.size > 1 only happens from a shared deep link, so the
   dropdown shows "multiple" instead of pretending one value is chosen. */
function fillSelect(sel, allLabel, values, labelOf, set){
  let html=`<option value="">${escHtml(allLabel)}</option>`;
  html+=values.map(v=>`<option value="${escHtml(v)}">${escHtml(labelOf(v))}</option>`).join('');
  if(set.size>1) html+=`<option value="__multi">${escHtml(T('عدة اختيارات','multiple'))} (${set.size})</option>`;
  sel.innerHTML=html;
  sel.value = set.size===1 ? [...set][0] : (set.size>1 ? '__multi' : '');
  sel.classList.toggle('on', set.size>0);
}

function renderFilterSelects(){
  const catSel=$('#catSel'), typeSel=$('#typeSel'), actSel=$('#actSel');
  if(!catSel||!typeSel||!actSel) return;
  const f=state.filters;
  const inCat = f.cat.size ? DATA.rows.filter(r=>f.cat.has(catOf(r))) : DATA.rows;
  const inCatType = inCat.filter(r=> !f.type.size || f.type.has(typeOf(r)));
  const cats=uniqBy(DATA.rows,catOf).sort((a,b)=>{
    const ia=CAT_ORDER.indexOf(a), ib=CAT_ORDER.indexOf(b);
    return (ia<0?99:ia)-(ib<0?99:ib);
  });
  fillSelect(catSel, T('كل الفئات','All categories'), cats, catName, f.cat);
  fillSelect(typeSel, T('كل الأنواع','All types'),
    uniqBy(inCat,typeOf).sort((a,b)=>typeLabel(a).localeCompare(typeLabel(b),'ar')), typeLabel, f.type);
  fillSelect(actSel, T('كل الأنشطة','All activities'),
    uniqBy(inCatType,r=>r[F.ACT]).sort((a,b)=>a.localeCompare(b,'ar')), v=>v, f.act);
  catSel.setAttribute('aria-label', T('فئة المشروع','Project category'));
  typeSel.setAttribute('aria-label', T('نوع النشاط','Activity type'));
  actSel.setAttribute('aria-label', T('اسم النشاط','Activity name'));
}

function setSingleFilter(k, v){
  const f=state.filters[k];
  f.clear();
  if(v && v!=='__multi') f.add(v);
  renderAll();
}
function renderFilterSheet(){
  const groups=[
    {k:'gov', t:T('المحافظة','Governorate'), vals:distinctValues(r=>r[F.GOV]).map(([v,c])=>[v,`${govLabel(v)} · ${c}`])},
    {k:'gender', t:T('الجنس','Gender'), vals:EN()?[['Female','Female'],['Male','Male'],['—','Not recorded']]:[['Female','إناث'],['Male','ذكور'],['—','غير محدد']]},
    {k:'band', t:T('الفئة العمرية','Age group'), vals:EN()?[['Children','Children'],['Youth','Youth'],['Adult','Adults'],['Accompanying person','Companions']]:[['Children','أطفال'],['Youth','شباب'],['Adult','بالغون'],['Accompanying person','مرافقون']]},
    {k:'loc', t:T('مكان التنفيذ','Location'), vals:distinctValues(r=>r[F.LOC]).map(([v,c])=>[v,`${v} · ${c}`])},
    {k:'online', t:T('أونلاين / حضوري','Online / in person'), vals:EN()?[['Online','Online'],['—','In person']]:[['Online','أونلاين'],['—','حضوري']]}
  ];
  $('#filterBody').innerHTML=`<p class="foot" style="margin:0 0 10px">${T('الفئة ونوع النشاط واسم النشاط من القوائم المنسدلة في شريط الفلاتر فوق.','Category, activity type and activity name are the dropdowns in the filter bar above.')}</p>`
    +groups.map(g=>`
    <div class="fgroup"><div class="ft">${g.t}</div><div class="fchips">
      ${g.vals.map(([v,label])=>`<button class="fchip ${state.filters[g.k].has(v)?'on':''}" data-k="${g.k}" data-v="${v}">${label}</button>`).join('')}
    </div></div>`).join('');
  $$('#filterBody .fchip').forEach(b=>b.onclick=()=>{
    const set=state.filters[b.dataset.k];
    set.has(b.dataset.v)?set.delete(b.dataset.v):set.add(b.dataset.v);
    renderFilterSheet(); renderAll();
  });
}
function renderActiveChips(){
  const f=state.filters;
  const bits=[];
  const labelFor=(k,v)=>{
    if(k==='cat') return catName(v);
    if(k==='type') return typeLabel(v);
    if(k==='act') return v;
    if(k==='gender') return EN() ? ({Female:'Female',Male:'Male','—':'Not recorded'})[v]||v : ({Female:'إناث',Male:'ذكور','—':'غير محدد'})[v]||v;
    if(k==='band') return EN() ? ({Children:'Children',Youth:'Youth',Adult:'Adults','Accompanying person':'Companions'})[v]||v : ({Children:'أطفال',Youth:'شباب',Adult:'بالغون','Accompanying person':'مرافقون'})[v]||v;
    if(k==='online') return v==='Online'?T('أونلاين','Online'):T('حضوري','In person');
    if(k==='gov') return govLabel(v);
    return v;
  };
  const push=(k)=>[...f[k]].forEach(v=>bits.push(`<button class="achip" data-k="${k}" data-v="${escHtml(v)}">${escHtml(labelFor(k,v))} <span aria-hidden="true">✕</span></button>`));
  ['cat','type','act','gov','gender','band','loc','online'].forEach(push);
  $('#activeChips').innerHTML=bits.join('');
  $$('#activeChips .achip').forEach(b=>b.onclick=()=>{ state.filters[b.dataset.k].delete(b.dataset.v); renderFilterSheet(); renderAll(); });
  const total=Object.values(f).reduce((a,s)=>a+s.size,0);
  const badge=$('#filterCount'); badge.textContent=total; badge.classList.toggle('zero', total===0);
}

/* ---------- iOS: print via Safari ---------- */
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_IOS_STANDALONE = IS_IOS && (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches);
const IOS_MAJOR = (() => { const m = navigator.userAgent.match(/OS (\d+)[._]/); return m ? +m[1] : 0; })();
const b64url = bytes => {
  let s = ''; for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
/* The printable report travels in the URL fragment: the report's own aggregate
   numbers, never the key, and fragments are not sent to any server. */
async function printHandoffURL(label){
  try{
    /* the logo is an inline data URI in the page; swap it for the file so the
       payload stays small (a few hundred bytes instead of tens of KB) */
    const html = $('#reportBody').innerHTML.replace(/src="data:image[^"]*"/g, 'src="4-ahlmasr-mark.svg"');
    const payload = JSON.stringify({ t: label, en: EN(), html });
    const raw = new TextEncoder().encode(payload);
    let frag;
    if('CompressionStream' in window){
      const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'));
      frag = 'z' + b64url(new Uint8Array(await new Response(stream).arrayBuffer()));
    } else {
      frag = 'p' + b64url(raw);
    }
    const dir = location.origin + location.pathname.replace(/index\.html$/, '');
    return 'x-safari-' + dir + 'print.html#' + frag;   /* x-safari-https://… opens Safari */
  }catch(e){ return null; }
}

/* ---------- reports ---------- */
function reportModel(){
  const {from,to}=periodBounds(state.period,state.anchor,state.custom);
  const rows=rowsIn(from,to);
  const survivors=people(rows);
  const acts=new Set(rows.map(r=>r[F.ACT])).size;
  const days=new Set(rows.map(r=>r[F.DATE])).size;
  const byCat=new Map(), byType=new Map(), byGov=new Map();
  const bandSets=new Map(), genderSets=new Map();
  for(const r of rows){
    byCat.set(catOf(r),(byCat.get(catOf(r))||0)+1);
    byType.set(typeOf(r),(byType.get(typeOf(r))||0)+1);
    byGov.set(r[F.GOV]||'غير محدد',(byGov.get(r[F.GOV]||'غير محدد')||0)+1);
    if(isCompanion(r)) continue;               // age/gender are survivors only, like the dashboard
    const key=r[F.KEY]; if(!key) continue;
    const b=r[F.BAND]||'غير محدد', g=r[F.GENDER]||'غير محدد';
    if(!bandSets.has(b)) bandSets.set(b,new Set()); bandSets.get(b).add(key);
    if(!genderSets.has(g)) genderSets.set(g,new Set()); genderSets.get(g).add(key);
  }
  const sortMap=m=>[...m.entries()].sort((a,b)=>b[1]-a[1]);
  const toCounts=sets=>sortMap(new Map([...sets.entries()].map(([k,v])=>[k,v.size])));
  const surv=new Set(rows.filter(r=>!isCompanion(r)).map(r=>r[F.KEY]).filter(Boolean)).size;
  return {from,to,rows,survivors,surv,acts,days,byCat:sortMap(byCat),byType:sortMap(byType),byGov:sortMap(byGov),
          byBand:toCounts(bandSets),byGender:toCounts(genderSets)};
}

const MONTHS_EN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const CAT_EN = {
  'ER1: Psychosocial Support':'ER1 · Psychosocial support',
  'ER4,5: Social Adaptability':'ER4–5 · Social adaptability',
  'ER6: Skills Development':'ER6 · Skills development',
  'ER7: Economic Empowerment':'ER7 · Economic empowerment',
  'ER8: Job Placement':'ER8 · Job placement',
  'ER9: Entrepreneurship Training':'ER9 · Entrepreneurship training',
  'Other':'Other'
};
const CAT_EN_SHORT = {
  'ER1: Psychosocial Support':'Psychosocial support',
  'ER4,5: Social Adaptability':'Social adaptability',
  'ER6: Skills Development':'Skills development',
  'ER7: Economic Empowerment':'Economic empowerment',
  'ER8: Job Placement':'Job placement',
  'ER9: Entrepreneurship Training':'Entrepreneurship',
  'Other':'Other'
};
const catChartName = c => EN() ? (CAT_EN_SHORT[c] || CAT_EN[c] || c || 'No category') : catName(c);
const BAND_AR={'Children':'أطفال','Youth':'شباب','Adult':'بالغون','Accompanying person':'مرافقون','غير محدد':'غير محدد'};
const BAND_EN={'Children':'Children','Youth':'Youth','Adult':'Adults','Accompanying person':'Accompanying family members','غير محدد':'Not recorded'};
const GENDER_AR={'Female':'إناث','Male':'ذكور','غير محدد':'غير محدد'};
const GENDER_EN={'Female':'Female','Male':'Male','غير محدد':'Not recorded'};

function periodLabelEn(type, from, to){
  const d=x=>`${x.getDate()} ${MONTHS_EN[x.getMonth()]}`;
  if(type==='day') return `${d(from)} ${from.getFullYear()}`;
  if(type==='week') return `${d(from)} – ${d(to)} ${to.getFullYear()}`;
  if(type==='month') return `${MONTHS_EN[from.getMonth()]} ${from.getFullYear()}`;
  if(type==='quarter') return `Q${Math.floor(from.getMonth()/3)+1} ${from.getFullYear()}`;
  if(type==='half') return `${from.getMonth()<6?'H1':'H2'} ${from.getFullYear()}`;
  if(type==='year') return `Year ${from.getFullYear()}`;
  return `${d(from)} – ${d(to)} ${to.getFullYear()}`;
}
const reportLabel = (en,type,from,to) => en ? periodLabelEn(type,from,to) : periodLabel(type,from,to);

function cmpRows(m, en){
  const pb=prevBounds();
  const prev=rowsIn(pb.from,pb.to);
  const defs=[
    [en?'Attendance records':'سجلات الحضور', m.rows.length, prev.length],
    [en?'Unique beneficiaries':'مستفيدون فريدون', m.survivors, people(prev)],
    [en?'Activities delivered':'أنشطة منفذة', m.acts, new Set(prev.map(r=>r[F.ACT])).size],
    [en?'Activity days':'أيام نشاط', m.days, new Set(prev.map(r=>r[F.DATE])).size]
  ];
  return defs.map(([lbl,a,b])=>{
    const d=b?Math.round(1000*(a-b)/b)/10:null;
    const s=d===null?'—':`${d>0?'+':''}${d}%`;
    return `<tr><td>${lbl}</td><td class="n">${fmt(a)}</td><td class="n">${fmt(b)}</td><td class="n">${s}</td></tr>`;
  }).join('');
}

function renderReport(){
  const m=reportModel();
  const spR=peopleSplit(m.rows);
  const en=EN();
  const label=reportLabel(en,state.period,m.from,m.to);
  const nm = en ? (k=>CAT_EN[k]||k||'No category') : catName;
  const ty = en ? (k=>k||'Not recorded') : typeLabel;
  const bn = en ? (k=>BAND_EN[k]||k) : (k=>BAND_AR[k]||k);
  const gn = en ? (k=>GENDER_EN[k]||k) : (k=>GENDER_AR[k]||k);
  const gv = en ? (k=>k==='غير محدد'?'Not recorded':k) : (k=>k==='غير محدد'?k:govLabel(k));
  const tbl=(title,rows,fn,opt={})=>{
    const col=opt.col||(en?'Records':'سجلات');
    const base=opt.base||m.rows.length;
    return `<div class="rptblock"><h4>${title}</h4><table class="rpttable">
    <thead><tr><th>${en?'Item':'البند'}</th><th style="text-align:end">${col}</th><th style="text-align:end">%</th></tr></thead>
    <tbody>${rows.map(([k,v])=>`<tr><td>${fn?fn(k):k}</td><td class="n">${fmt(v)}</td><td class="n">${pct(v,base)}%</td></tr>`).join('')}</tbody></table></div>`;};

  const head = en
    ? `<div class="t">Report · ${label}</div><div class="s">Burn Survivors Rehabilitation Project · Ahl Masr Foundation · supported by Drosos</div>`
    : `<div class="t">تقرير ${label}</div><div class="s">مشروع إعادة تأهيل الناجين من الحروق · مؤسسة أهل مصر · بدعم Drosos</div>`;
  const summary = en
    ? `In ${label}, <b>${fmt(m.rows.length)}</b> attendance records were logged for <b>${fmt(spR.total)}</b> unique beneficiaries — <b>${fmt(spR.survivors)}</b> survivors and <b>${fmt(spR.companions)}</b> accompanying family members — across <b>${fmt(m.acts)}</b> activities on <b>${fmt(m.days)}</b> activity days.`
    : `خلال ${label} تم تسجيل <b>${fmt(m.rows.length)}</b> سجل حضور لـ <b>${fmt(spR.total)}</b> مستفيدًا فريدًا (منهم <b>${fmt(spR.companions)}</b> مرافقًا و${fmt(spR.survivors)} ناجيًا) في <b>${fmt(m.acts)}</b> نشاطًا على مدى <b>${fmt(m.days)}</b> يومًا.`;
  const cmpH = en
    ? `<div class="rptblock"><h4>Comparison with the previous period</h4>
      <table class="rpttable"><thead><tr><th>Indicator</th><th style="text-align:end">This period</th><th style="text-align:end">Previous</th><th style="text-align:end">Change</th></tr></thead>
      <tbody>${cmpRows(m,en)}</tbody></table></div>`
    : `<div class="rptblock"><h4>مقارنة بالفترة السابقة</h4>
      <table class="rpttable"><thead><tr><th>المؤشر</th><th style="text-align:end">الفترة</th><th style="text-align:end">السابقة</th><th style="text-align:end">التغيير</th></tr></thead>
      <tbody>${cmpRows(m,en)}</tbody></table></div>`;
  const meth = en
    ? `<p class="foot">Source: the “Data of Activites” tab, ${fmt(DATA.meta.rows_used)} valid rows through ${DATA.meta.date_max}. Project category is read from the ${CONFIG.CATEGORY_SOURCE==='original'?'original column (L/M)':'suggested column (AA/AB)'}. People counts use the unique beneficiary key. Accompanying family members are counted in beneficiary totals and in the outcome targets, and are excluded from the age and gender breakdowns.</p>`
    : `<p class="foot">المصدر: تبويب «Data of Activites»، ${fmt(DATA.meta.rows_used)} صفًا صالحًا حتى ${DATA.meta.date_max}. التصنيف مقروء من العمود ${CONFIG.CATEGORY_SOURCE==='original'?'الأصلي (L/M)':'المقترح (AA/AB)'}. المرافقون محتسبون في إجمالي المستفيدين وفي أهداف النتائج، ومستبعدون من تفصيل الفئة العمرية والجنس. أعداد الأشخاص محسوبة بمفتاح المستفيد الفريد.</p>`;
  const methTitle = en ? 'Methodology notes' : 'ملاحظات المنهجية';
  const ageT = en ? 'Age group · unique people (survivors only)' : 'الفئة العمرية · أشخاص فريدون (بدون المرافقين)';
  const genT = en ? 'Gender · unique people (survivors only)' : 'الجنس · أشخاص فريدون (بدون المرافقين)';
  const pplCol = en ? 'People' : 'أشخاص';

  const body=$('#reportBody');
  body.dir = en ? 'ltr' : 'rtl';
  body.innerHTML=`
    <div class="rptblock">
      <div class="rpthead"><img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4NCjxwYXRoIGQ9Ik03MC4zNTEyIDI3LjQyMUw2OC4yODIzIDExLjcxMThMNTIuNTcxNCA5LjY0NzdMMzkuOTk1NSAwTDI3LjQyNCA5LjY0NzdMMTEuNzEzMiAxMS43MTY0TDkuNjQ0MjcgMjcuNDI1NUwwIDQwLjAwOUw5LjY0ODc4IDUyLjU3NDVMMTEuNzE3NyA2OC4yODgyTDI3LjQzMzEgNzAuMzU2OEw0MCA4MEw1Mi41NzU5IDcwLjM1MjNMNjguMjg2OCA2OC4yODM2TDcwLjM1NTcgNTIuNTdMODAgNDBMNzAuMzUxMiAyNy40MjFaIiBmaWxsPSJ3aGl0ZSIvPg0KPHBhdGggZD0iTTM4LjQ3NzggOS44ODY3NUwzOS42MDI2IDExLjQwNDRDMzkuMjE1MiAxMS41MDA4IDM4Ljg3NjUgMTEuNzM1NyAzOC42NTAzIDEyLjA2NDZDMzguNDI0MiAxMi4zOTM1IDM4LjMyNjEgMTIuNzkzOCAzOC4zNzQ4IDEzLjE5QzM4LjQyMzQgMTMuNTg2MiAzOC42MTUyIDEzLjk1MDkgMzguOTE0MiAxNC4yMTU0QzM5LjIxMzIgMTQuNDggMzkuNTk4NiAxNC42MjYgMzkuOTk3OCAxNC42MjZDNDAuMzk3IDE0LjYyNiA0MC43ODI0IDE0LjQ4IDQxLjA4MTQgMTQuMjE1NEM0MS4zODA0IDEzLjk1MDkgNDEuNTcyMyAxMy41ODYyIDQxLjYyMDkgMTMuMTlDNDEuNjY5NSAxMi43OTM4IDQxLjU3MTUgMTIuMzkzNSA0MS4zNDUzIDEyLjA2NDZDNDEuMTE5MSAxMS43MzU3IDQwLjc4MDQgMTEuNTAwOCA0MC4zOTMxIDExLjQwNDRMNDEuNTM1OSA5LjkwOTMzQzQxLjYzMTcgOS43ODc0OCA0MS43NTcyIDkuNjkyMzIgNDEuOTAwNCA5LjYzMjk5QzQyLjA0MzYgOS41NzM2NiA0Mi4xOTk2IDkuNTUyMTcgNDIuMzUzNSA5LjU3MDU4TDQ4LjU4NzMgMTAuMzkyNkw0MC4wMDQ2IDMuODAyNzNMMzEuNDIxOSAxMC4zOTcxTDM3LjY1NTYgOS41NzUwOUMzNy44MDk3IDkuNTUzOTMgMzcuOTY2NyA5LjU3NDE1IDM4LjExMDQgOS42MzM2OEMzOC4yNTQgOS42OTMyMiAzOC4zNzkzIDkuNzg5OTEgMzguNDczMyA5LjkxMzg1IiBmaWxsPSIjRjM3NjY4Ii8+DQo8cGF0aCBkPSJNNDIuMzU2OCA3MC40NTIxQzQyLjIwMzQgNzAuNDczOCA0Mi4wNDY5IDcwLjQ1MzkgNDEuOTAzOCA3MC4zOTQzQzQxLjc2MDcgNzAuMzM0NiA0MS42MzY0IDcwLjIzNzYgNDEuNTQzOCA3MC4xMTMzTDQwLjM5NjQgNjguNjE4M0M0MC43ODc0IDY4LjUyMTcgNDEuMTI5NiA2OC4yODU0IDQxLjM1ODMgNjcuOTUzOEM0MS41ODcxIDY3LjYyMjMgNDEuNjg2NSA2Ny4yMTg1IDQxLjYzNzggNjYuODE4N0M0MS41ODkyIDY2LjQxODkgNDEuMzk1OSA2Ni4wNTA3IDQxLjA5NDMgNjUuNzgzNkM0MC43OTI4IDY1LjUxNjYgNDAuNDAzOSA2NS4zNjkxIDQwLjAwMTEgNjUuMzY5MUMzOS41OTgzIDY1LjM2OTEgMzkuMjA5NCA2NS41MTY2IDM4LjkwNzkgNjUuNzgzNkMzOC42MDY0IDY2LjA1MDcgMzguNDEzIDY2LjQxODkgMzguMzY0NCA2Ni44MTg3QzM4LjMxNTggNjcuMjE4NSAzOC40MTUyIDY3LjYyMjMgMzguNjQzOSA2Ny45NTM4QzM4Ljg3MjYgNjguMjg1NCAzOS4yMTQ4IDY4LjUyMTcgMzkuNjA1OSA2OC42MTgzTDM4LjQ3NjYgNzAuMTIyM0MzOC4zODAzIDcwLjI0MzQgMzguMjU0NSA3MC4zMzc3IDM4LjExMTQgNzAuMzk2MkMzNy45NjgyIDcwLjQ1NDcgMzcuODEyNCA3MC40NzU1IDM3LjY1ODkgNzAuNDU2NkwzMS40Mjk3IDY5LjYzOUw0MC4wMTI0IDc2LjIyODlMNDguNTk1MSA2OS42MzQ1TDQyLjM1NjggNzAuNDUyMVoiIGZpbGw9IiNGMzc2NjgiLz4NCjxwYXRoIGQ9Ik03Ni4yMjg0IDM5Ljk5OTdMNjkuNjMzMyAzMS40MThMNzAuNDU1NCAzNy42NTFDNzAuNDc2NyAzNy44MDQ1IDcwLjQ1NjUgMzcuOTYwOCA3MC4zOTY5IDM4LjEwMzdDNzAuMzM3MyAzOC4yNDY3IDcwLjI0MDYgMzguMzcxMSA3MC4xMTY2IDM4LjQ2NEw2OC42MjE0IDM5LjYxMTNDNjguNTIzOSAzOS4yMjA5IDY4LjI4NjkgMzguODc5NyA2Ny45NTUxIDM4LjY1MkM2Ny42MjM0IDM4LjQyNDIgNjcuMjE5OCAzOC4zMjU2IDY2LjgyMDQgMzguMzc0OEM2Ni40MjEgMzguNDIzOSA2Ni4wNTM0IDM4LjYxNzQgNjUuNzg2OCAzOC45MTg4QzY1LjUyMDIgMzkuMjIwMiA2NS4zNzMgMzkuNjA4NyA2NS4zNzMgNDAuMDExQzY1LjM3MyA0MC40MTM0IDY1LjUyMDIgNDAuODAxOCA2NS43ODY4IDQxLjEwMzJDNjYuMDUzNCA0MS40MDQ2IDY2LjQyMSA0MS41OTgxIDY2LjgyMDQgNDEuNjQ3M0M2Ny4yMTk4IDQxLjY5NjQgNjcuNjIzNCA0MS41OTc4IDY3Ljk1NTEgNDEuMzcwMUM2OC4yODY5IDQxLjE0MjMgNjguNTIzOSA0MC44MDExIDY4LjYyMTQgNDAuNDEwN0w3MC4xMTY2IDQxLjU1MzVDNzAuMjM4NSA0MS42NDkyIDcwLjMzMzcgNDEuNzc0NyA3MC4zOTMgNDEuOTE3OUM3MC40NTIzIDQyLjA2MTEgNzAuNDczOCA0Mi4yMTcxIDcwLjQ1NTQgNDIuMzcxTDY5LjY0NjggNDguNTg2TDc2LjIyODQgMzkuOTk5N1oiIGZpbGw9IiNFQkE0NUMiLz4NCjxwYXRoIGQ9Ik0xMi45Njg1IDM4LjM1NTlDMTIuNjAxNSAzOC4zNTU4IDEyLjI0NTIgMzguNDc5MSAxMS45NTY3IDM4LjcwNkMxMS42NjgzIDM4LjkzMyAxMS40NjQ3IDM5LjI1MDMgMTEuMzc4NSAzOS42MDdMOS44Nzg3NiAzOC40NTk4QzkuNzU2OSAzOC4zNjQgOS42NjE3MyAzOC4yMzg1IDkuNjAyMzkgMzguMDk1M0M5LjU0MzA2IDM3Ljk1MjIgOS41MjE1NiAzNy43OTYxIDkuNTM5OTcgMzcuNjQyMkwxMC4zNTc2IDMxLjQwOTJMMy43NzE0OCAzOS45OTA5TDEwLjM2NjYgNDguNTcyN0w5LjU2NzA3IDQyLjM2MjJDOS41NDU5MSA0Mi4yMDgxIDkuNTY2MTQgNDIuMDUxMiA5LjYyNTY4IDQxLjkwNzVDOS42ODUyMSA0MS43NjM5IDkuNzgxOTIgNDEuNjM4NiA5LjkwNTg3IDQxLjU0NDdMMTEuNDAxMSA0MC4zOTc0QzExLjQ3NjMgNDAuNjk1MSAxMS42MzM3IDQwLjk2NTYgMTEuODU1MSA0MS4xNzgyQzEyLjA3NjYgNDEuMzkwOCAxMi4zNTMzIDQxLjUzNjkgMTIuNjUzOCA0MS42QzEyLjk1NDMgNDEuNjYzMSAxMy4yNjY0IDQxLjY0MDYgMTMuNTU0NyA0MS41MzVDMTMuODQzIDQxLjQyOTQgMTQuMDk1OCA0MS4yNDUgMTQuMjg0NSA0MS4wMDI4QzE0LjQ3MzEgNDAuNzYwNiAxNC41OSA0MC40NzAzIDE0LjYyMTcgNDAuMTY1QzE0LjY1MzUgMzkuODU5NyAxNC41OTg5IDM5LjU1MTUgMTQuNDY0MSAzOS4yNzU3QzE0LjMyOTMgMzguOTk5OSAxNC4xMTk4IDM4Ljc2NzQgMTMuODU5NCAzOC42MDQ4QzEzLjU5OSAzOC40NDIyIDEzLjI5ODEgMzguMzU1OSAxMi45OTExIDM4LjM1NTkiIGZpbGw9IiNFQkE0NUMiLz4NCjxwYXRoIGQ9Ik02NS42MTI4IDE0LjM4NTRMNTQuODc5OSAxMi45NzE3TDU5Ljg0ODggMTYuNzk3M0M1OS45NyAxNi44OTI3IDYwLjA2NDcgMTcuMDE3NCA2MC4xMjQgMTcuMTU5OEM2MC4xODMzIDE3LjMwMjEgNjAuMjA1MiAxNy40NTcyIDYwLjE4NzYgMTcuNjEwM0w1OS45MzkyIDE5LjQ4MDNDNTkuNTk0MyAxOS4yNzIzIDU5LjE4NTMgMTkuMTk3NiA1OC43ODkyIDE5LjI3MDVDNTguMzkzMSAxOS4zNDM0IDU4LjAzNzQgMTkuNTU4NyA1Ny43ODkxIDE5Ljg3NThDNTcuNTQwOSAyMC4xOTI5IDU3LjQxNzMgMjAuNTg5OSA1Ny40NDE4IDIwLjk5MThDNTcuNDY2MiAyMS4zOTM4IDU3LjYzNjkgMjEuNzcyOSA1Ny45MjE2IDIyLjA1NzZDNTguMjA2NCAyMi4zNDI0IDU4LjU4NTYgMjIuNTEzMSA1OC45ODc2IDIyLjUzNzVDNTkuMzg5NiAyMi41NjE5IDU5Ljc4NjYgMjIuNDM4MyA2MC4xMDM3IDIyLjE5MDFDNjAuNDIwOSAyMS45NDE5IDYwLjYzNjIgMjEuNTg2MiA2MC43MDkxIDIxLjE5MDJDNjAuNzgyIDIwLjc5NDIgNjAuNzA3MyAyMC4zODUxIDYwLjQ5OTMgMjAuMDQwM0w2Mi4zNjk0IDE5Ljc5MTlDNjIuNTIyNiAxOS43NzQzIDYyLjY3NzggMTkuNzk2MiA2Mi44MjAxIDE5Ljg1NTVDNjIuOTYyNCAxOS45MTQ4IDYzLjA4NzIgMjAuMDA5NSA2My4xODI1IDIwLjEzMDdMNjcuMDA4NiAyNS4xMjE2TDY1LjYxMjggMTQuMzg1NFoiIGZpbGw9IiM4RUM1RDUiLz4NCjxwYXRoIGQ9Ik0xOS43OTUxIDYyLjM4NTJMMjAuMDQzNiA2MC41MTUzQzIwLjM4MjYgNjAuNzI5NyAyMC43ODg1IDYwLjgxMjQgMjEuMTg0NSA2MC43NDc3QzIxLjU4MDQgNjAuNjgzIDIxLjkzODkgNjAuNDc1NSAyMi4xOTIxIDYwLjE2NDNDMjIuNDQ1MiA1OS44NTMxIDIyLjU3NTUgNTkuNDU5OSAyMi41NTgzIDU5LjA1OTJDMjIuNTQxMSA1OC42NTg0IDIyLjM3NzUgNTguMjc3OSAyMi4wOTg1IDU3Ljk4OTZDMjEuODE5NiA1Ny43MDEzIDIxLjQ0NDYgNTcuNTI1MiAyMS4wNDQ2IDU3LjQ5NDhDMjAuNjQ0NiA1Ny40NjQzIDIwLjI0NzMgNTcuNTgxNSAxOS45Mjc5IDU3LjgyNDJDMTkuNjA4NSA1OC4wNjcgMTkuMzg5MSA1OC40MTg0IDE5LjMxMTQgNTguODExOUMxOS4yMzM3IDU5LjIwNTQgMTkuMzAyOSA1OS42MTM4IDE5LjUwNiA1OS45NTk3TDE3LjYzNTkgNjAuMjAzNkMxNy40ODI0IDYwLjIyNjQgMTcuMzI1NSA2MC4yMDY5IDE3LjE4MjMgNjAuMTQ3MkMxNy4wMzkgNjAuMDg3NSAxNi45MTQ3IDU5Ljk4OTkgMTYuODIyOCA1OS44NjQ5TDEyLjk5MjIgNTQuODk2NUwxNC4zODM1IDY1LjYwNTZMMjUuMTIwOSA2Ny4wMTQ4TDIwLjE1MiA2My4xODkyQzIwLjAzMDEgNjMuMDkzNCAxOS45MzQ5IDYyLjk2NzkgMTkuODc1NiA2Mi44MjQ3QzE5LjgxNjMgNjIuNjgxNiAxOS43OTQ4IDYyLjUyNTUgMTkuODEzMiA2Mi4zNzE2IiBmaWxsPSIjOEVDNUQ1Ii8+DQo8cGF0aCBkPSJNNjMuMjAxMSA1OS44NjQ2QzYzLjEwNzkgNTkuOTg3MSA2Mi45ODQxIDYwLjA4MjkgNjIuODQyMiA2MC4xNDI0QzYyLjcwMDMgNjAuMjAxOCA2Mi41NDUyIDYwLjIyMjkgNjIuMzkyNSA2MC4yMDM0TDYwLjUyMjQgNTkuOTU1QzYwLjczMjIgNTkuNjEgNjAuODA4NiA1OS4yMDAyIDYwLjczNyA1OC44MDI5QzYwLjY2NTQgNTguNDA1NSA2MC40NTA5IDU4LjA0ODEgNjAuMTMzOSA1Ny43OThDNTkuODE2OSA1Ny41NDc5IDU5LjQxOTMgNTcuNDIyNSA1OS4wMTYyIDU3LjQ0NTRDNTguNjEzIDU3LjQ2ODMgNTguMjMyMiA1Ny42Mzc5IDU3Ljk0NTUgNTcuOTIyMkM1Ny42NTg5IDU4LjIwNjYgNTcuNDg2MiA1OC41ODYgNTcuNDYgNTguOTg4OUM1Ny40MzM5IDU5LjM5MTggNTcuNTU2MSA1OS43OTAzIDU3LjgwMzcgNjAuMTA5M0M1OC4wNTEyIDYwLjQyODMgNTguNDA3IDYwLjY0NTYgNTguODAzOCA2MC43MjA0QzU5LjIwMDYgNjAuNzk1MSA1OS42MTExIDYwLjcyMjEgNTkuOTU3NyA2MC41MTVMNjAuMjA2MiA2Mi4zODQ5QzYwLjIyNyA2Mi41MzgzIDYwLjIwNjYgNjIuNjk0NSA2MC4xNDcgNjIuODM3NEM2MC4wODc1IDYyLjk4MDMgNTkuOTkxIDYzLjEwNDcgNTkuODY3NCA2My4xOThMNTQuODk4NCA2Ny4wMjgxTDY1LjYxNzggNjUuNjA1NEw2Ny4wMzE3IDU0Ljg2OTFMNjMuMjAxMSA1OS44NjQ2WiIgZmlsbD0iIzQwOEQ4NyIvPg0KPHBhdGggZD0iTTIwLjEyODIgMTYuODI0M0wyNS4xMTk3IDEyLjk5NDFMMTQuMzgyMyAxNC4zODUzTDEyLjk2MzkgMjUuMTIxNUwxNi43OSAyMC4xNTMxQzE2Ljg4NTcgMjAuMDMxMyAxNy4wMTEzIDE5LjkzNjEgMTcuMTU0NCAxOS44NzY4QzE3LjI5NzYgMTkuODE3NSAxNy40NTM3IDE5Ljc5NiAxNy42MDc2IDE5LjgxNDRMMTkuNDc3NyAyMC4wNjI4QzE5LjI2OTcgMjAuNDA3NiAxOS4xOTUxIDIwLjgxNjYgMTkuMjY3OSAyMS4yMTI3QzE5LjM0MDggMjEuNjA4NyAxOS41NTYxIDIxLjk2NDQgMTkuODczMyAyMi4yMTI2QzIwLjE5MDQgMjIuNDYwOCAyMC41ODc0IDIyLjU4NDMgMjAuOTg5NCAyMi41NTk5QzIxLjM5MTQgMjIuNTM1NSAyMS43NzA2IDIyLjM2NDggMjIuMDU1NCAyMi4wODAxQzIyLjM0MDEgMjEuNzk1NCAyMi41MTA4IDIxLjQxNjIgMjIuNTM1MyAyMS4wMTQzQzIyLjU1OTcgMjAuNjEyMyAyMi40MzYxIDIwLjIxNTQgMjIuMTg3OSAxOS44OTgyQzIxLjkzOTYgMTkuNTgxMSAyMS41ODM5IDE5LjM2NTggMjEuMTg3OCAxOS4yOTNDMjAuNzkxNyAxOS4yMjAxIDIwLjM4MjcgMTkuMjk0NyAyMC4wMzc4IDE5LjUwMjdMMTkuNzkzOSAxNy42MzI4QzE5Ljc3MTIgMTcuNDc5NyAxOS43OTAyIDE3LjMyMzQgMTkuODQ5IDE3LjE4MDNDMTkuOTA3OSAxNy4wMzcxIDIwLjAwNDMgMTYuOTEyNiAyMC4xMjgyIDE2LjgxOTgiIGZpbGw9IiM0MDhEODciLz4NCjxwYXRoIGQ9Ik02MS43Njg1IDMxLjk3MzVDNjEuNzY4NSAzMS45NzM1IDU5LjE0NDMgMzQuNjgzNSA1OS4wNTg1IDM2LjM5OTlDNTguOTgyOSAzNy43NzA2IDU5LjEzNTUgMzkuMTQ0MyA1OS41MTAyIDQwLjQ2NDlDNTkuODUzNCA0MS45NTA5IDYwLjQ0NTEgNDUuNTUwNyA2MC4yNTk5IDQ2Ljk4NzFDNjAuMDc0NyA0OC40MjM0IDU4LjU3NTIgNTAuODY2OSA1OC41NzUyIDUwLjg2NjlDNTguNTc1MiA1MC44NjY5IDU5LjMwMjQgNTAuNDE1MiA2MC40Njc3IDQ4LjMxMDVDNjEuNjMzIDQ2LjIwNTcgNjEuOTQ5MiA0NS4yMTIgNjIuMDYyMSA0My4yNjk4QzYyLjE3NSA0MS4zMjc2IDYxLjI4OTcgMzcuNDc5NCA2MS4xNTg4IDM2LjA4ODJDNjEuMDI3OCAzNC42OTcxIDYwLjcyOTcgMzMuNjA0IDYxLjgwMDEgMzEuOTYiIGZpbGw9IiMyMDMwMzIiLz4NCjxwYXRoIGQ9Ik01OC4xMDQzIDMyLjk5OTNDNTguNTU2IDMyLjk5OTMgNTguNDcwMSAzMy41MTQyIDU4LjEwNDMgMzQuMzAwMUM1Ny45MTI0IDM0LjcwMjMgNTcuNjk5OCAzNS4wOTQzIDU3LjQ2NzQgMzUuNDc0NUM1Ny4zODYxIDM1LjY2ODcgNTcuMTMzMiAzNi40OTk4IDU3LjcxNTggMzUuNjU1MUM1OC4yOTg1IDM0LjgxMDUgNTkuMTg4MyAzMy4zNjUyIDU5LjE4ODMgMzMuMzY1MkM1OS4xODgzIDMzLjM2NTIgNjAuMDkxNiAzMi4wNTUzIDYwLjAxOTQgMzEuNTU4NUM1OS45NDcxIDMxLjA2MTYgNTkuNzM0OCAzMC45MDgxIDU4Ljk1NzkgMzAuODA0MkM1OC4xODExIDMwLjcwMDMgNTguMTQwNCAyOS44MjQxIDU4LjYyODIgMjguODA3OEM1OS4xMTYgMjcuNzkxNSA1OS4wMjU3IDI3LjczNzMgNTguNjI4MiAyOC4yMzg3QzU4LjIzMDcgMjguNzQwMSA1Ni42OTA2IDMwLjg2MjkgNTYuNzEzMSAzMS44NTIxQzU2LjczNTcgMzIuODQxMiA1Ny42MzkxIDMyLjk3MjIgNTguMDY4MSAzMi45ODEyIiBmaWxsPSIjMjAzMDMyIi8+DQo8cGF0aCBkPSJNNTYuMjEzNCAzNy42NDI4QzU0LjY2NCAzNi44MjA3IDU1LjA1MjUgMzYuNDA5NyA1NS41MzEzIDM1LjM4NDRDNTYuMDEwMSAzNC4zNTkxIDU0Ljc5OTUgMzUuNTY5NiA1NC4wODEzIDM2LjYzMUM1My4zNjMxIDM3LjY5MjUgNTMuNDk4NiAzOC40MDYxIDUzLjQ5ODYgMzguNDA2MUM1Mi44MzkgMzguMjAyOCA1Mi4yNzg5IDM4LjUwMDkgNTEuNDYxMyAzOS41OTRDNTAuOTI5NSA0MC40MzE4IDUwLjYyNTkgNDEuMzk0IDUwLjU4MDQgNDIuMzg1M0M0OC41Mzg3IDQyLjQzNSA0OC4wNTA4IDM5LjIyMzYgNDguMjA4OSAzNy4xNDE0QzQ4LjM2NyAzNS4wNTkyIDQ5Ljc1ODMgMzMuMzU2NCA1MC4yMDU1IDMyLjc2NDdDNTAuNjUyNyAzMi4xNzMgNTAuMzYzNiAzMi4xNDU5IDUwLjAyNDggMzIuMzg1M0M0OC42MTcxIDMzLjYyMjYgNDcuNDQyMiAzNS4xMDE4IDQ2LjU1NTYgMzYuNzUzQzQ1LjQwMzcgMzkuMDExMyA0Ni4yNDg0IDQwLjgxOCA0Ni44MTc2IDQzLjI5NzdDNDcuMTYwMyA0NC42NTM2IDQ3LjMxMjMgNDYuMDUwNyA0Ny4yNjkzIDQ3LjQ0ODZDNDUuNjI5NiA0OC44ODQ5IDQyLjQ2NzUgNDkuODY5NSAzOS43NzUyIDQ5LjUzNTNDMzcuMDgzIDQ5LjIwMSAzOC4yNjIgNDQuODM3OSAzOC43OTUgNDMuNDYwM0MzOS4zMjggNDIuMDgyNyAzOC45MTI1IDQyLjMwODUgMzcuOTQxMyA0NC40OTkxQzM2Ljk3IDQ2LjY4OTcgMzYuMjQyOCA0OS41NzE0IDM4LjEyMTkgNTEuMDk4MUM0MC4wMDExIDUyLjYyNDcgNDMuNzIzMyA1Mi40MTI0IDQ2LjM1NjggNTAuMjc2QzQ4Ljk5MDQgNDguMTM5NiA0OS4xODQ2IDQ0LjY3OTggNDkuMTg0NiA0NC42Nzk4QzQ5LjY3NjYgNDQuOTg0MSA1MC4yNDM2IDQ1LjE0NTMgNTAuODIyMSA0NS4xNDUzQzUxLjQwMDYgNDUuMTQ1MyA1MS45Njc3IDQ0Ljk4NDEgNTIuNDU5NiA0NC42Nzk4QzU0Ljg3NjMgNDUuNzUwMyA1Ny4wODk4IDQ0LjIyODEgNTguMDI0OCA0MS41MTgxQzU4Ljk1OTkgMzguODA4MSA1Ny43ODU0IDM4LjQ5NjQgNTYuMjE3OSAzNy42NzQ0TTUyLjY5NDUgNDEuOTAyQzUyLjQyNzcgNDEuNzg5NiA1Mi4xOTk4IDQxLjYwMTIgNTIuMDM5MSA0MS4zNjAzQzUxLjg3ODUgNDEuMTE5NCA1MS43OTIyIDQwLjgzNjYgNTEuNzkxMSA0MC41NDdDNTIuMTY2OCA0MC40MTE3IDUyLjU3MTggNDAuMzc4NSA1Mi45NjQ2IDQwLjQ1MDdDNTMuMzU3NCA0MC41MjI5IDUzLjcyNCA0MC42OTggNTQuMDI3MSA0MC45NThDNTMuNjIwOCA0MS4zMzcxIDUzLjE2NDkgNDEuNjU5MiA1Mi42NzE5IDQxLjkxNTZNNTQuNjU5NSA0Mi4yODE0QzU0LjgxMzEgNDEuODg2MiA1NC44ODMxIDQxLjQ2MzQgNTQuODY1MiA0MS4wMzk4QzU0Ljg0NzMgNDAuNjE2MSA1NC43NDE5IDQwLjIwMDcgNTQuNTU1NiAzOS44MTk4QzU0LjU1NTYgMzkuODE5OCA1Ni4yNjc2IDQwLjU4MzEgNTYuNjg3NyA0MS43NDg1QzU2LjY4NzcgNDEuNzQ4NSA1Ni41OTc0IDQyLjA2NDYgNTQuNjU5NSA0Mi4yODE0WiIgZmlsbD0iIzIwMzAzMiIvPg0KPHBhdGggZD0iTTM5LjgzMjggNDAuOTIxNkMzOS43OTE5IDQxLjA0NDUgMzkuNzgwMyA0MS4xNzUyIDM5Ljc5ODkgNDEuMzAzNEMzOS44MTc1IDQxLjQzMTUgMzkuODY1OSA0MS41NTM2IDM5Ljk0IDQxLjY1OThDNDAuMDE0MiA0MS43NjYgNDAuMTEyMSA0MS44NTMzIDQwLjIyNjEgNDEuOTE0OUM0MC4zNCA0MS45NzY2IDQwLjQ2NjggNDIuMDEwNyA0MC41OTYyIDQyLjAxNDZDNDEuMTQ5NyA0Mi4xMDMgNDEuNzE1NSA0Mi4wNzY5IDQyLjI1ODYgNDEuOTM3OEM0Mi44MDg1IDQwLjk4NSA0My4xNzkgMzkuOTM5NCA0My4zNTE3IDM4Ljg1MjlDNDMuNTQxNCAzNy4yODU2IDQxLjc3NTIgMzYuOTMzMyA0MS4xODggMzcuMDEwMUM0MC42MDA3IDM3LjA4NjkgMzkuMTU1MiAzNy41NDMxIDM3LjczNjggMzkuMjY4NUMzNi4zMTg0IDQwLjk5MzkgMzUuOTc1MSA0Mi40NTczIDM0Ljk4MTMgNDMuNDY0NUMzNC41OTk4IDQzLjg4NDYgMzQuMTI2OCA0NC4yMTE0IDMzLjU5ODkgNDQuNDE5N0MzMy4wNzEgNDQuNjI4IDMyLjUwMjMgNDQuNzEyMyAzMS45MzY3IDQ0LjY2NTlDMzEuMDMzMyA0NC41NzExIDI5LjY0NjUgNDQuMzA0NiAyOS4zMTIyIDQyLjY4MzFDMjkuMzEyMiA0Mi42ODMxIDMxLjcxOTkgNDIuNzczNCAzMy4zMDk5IDQxLjYzMDdDMzQuOSA0MC40ODggMzYuMTY0OCAzOS40OTQzIDM2Ljk5MTUgMzYuNjYyM0MzNy44MTgxIDMzLjgzMDMgMzYuMTI0MiAzMi45OTkzIDM0LjkwNDUgMzMuMDQ5QzMzLjY4NDkgMzMuMDk4NiAzMS43NDI1IDM0LjUwNzkgMzAuOTIwMyAzNS42Nzc3QzMwLjI4MiAzNi42MTg0IDI5LjcwOTkgMzcuNjAyNCAyOS4yMDgzIDM4LjYyMjZDMjkuMjA4MyAzOC42MjI2IDI2LjIzNiAzNy42NDcgMjQuNjkxMSAzOC4wMjY0QzIzLjg4OTMgMzguMjMzNCAyMy4xNDAzIDM4LjYwNzYgMjIuNDkzMyAzOS4xMjQ1QzIxLjg0NjQgMzkuNjQxMyAyMS4zMTYxIDQwLjI4OTIgMjAuOTM3MyA0MS4wMjU1QzE5Ljk3OTYgNDIuNzA1NyAxOS40Mjg1IDQzLjkyNTIgMTkuMjkzIDQ0LjE4NzJDMTkuMjkzIDQ0LjE4NzIgMTcuMDM0NCA0OC44MjU4IDE1LjQ2MjQgNTAuMDU4OUMxMy44OTA0IDUxLjI5MiAxMy40NDc3IDUxLjY0NDMgMTUuMTIzNiA1MS4xMjk0QzE2Ljc5OTUgNTAuNjE0NCAxNy44NjU2IDQ5Ljg2OTIgMTguOTk0OSA0Ny42NDdDMjAuMTI0MiA0NS40MjQ3IDIxLjE1ODYgNDMuNjM2MSAyMi41NDA5IDQyLjU1NjZDMjMuMjc3MiA0MS45ODMgMjQuNTQ2NSA0MS41OTQ2IDI2LjE5MDggNDIuMDIzN0MyNy44MzUxIDQyLjQ1MjcgMjguNDIyMyA0Mi41ODM3IDI4LjQyMjMgNDIuNTgzN0MyOC40MjIzIDQyLjU4MzcgMjguMjIzNiA0NS41NDY3IDI5LjYxOTQgNDYuODcwMUMzMC4wMDEzIDQ3LjIzMzMgMzAuNDU4IDQ3LjUwODUgMzAuOTU3NiA0Ny42NzY1QzMxLjQ1NzEgNDcuODQ0NiAzMS45ODczIDQ3LjkwMTMgMzIuNTExMSA0Ny44NDI4QzMzLjAzNDkgNDcuNzg0MyAzMy41Mzk2IDQ3LjYxMTkgMzMuOTg5NyA0Ny4zMzc3QzM0LjQzOTggNDcuMDYzNiAzNC44MjQ1IDQ2LjY5NDMgMzUuMTE2OCA0Ni4yNTU4QzM2LjYxMiA0NC4xMjg0IDM3LjY4MjYgNDEuNzEyIDM5LjgxNDcgNDAuODY3NE0zMi44MzExIDM2LjAxNjRDMzUuMzY5OCAzNC42NjE0IDM2LjMzMiAzNi4yOTY1IDM2LjMzMiAzNi4yOTY1QzM0LjY3MzMgMzcuODY0IDMyLjQ3NTQgMzguNzM0IDMwLjE5MzEgMzguNzI2NUMzMC4xOTMxIDM4LjcyNjUgMzAuNjgwOSAzNy4xNDU2IDMyLjgzMTEgMzYuMDE2NFoiIGZpbGw9IiMyMDMwMzIiLz4NCjwvc3ZnPg0K" alt="">
        <div>${head}</div></div>
      <p class="rptsummary">${summary}</p>
    </div>
    ${cmpH}
    ${tbl(en?'By project category':'حسب فئة المشروع', m.byCat, nm)}
    ${tbl(en?'Most frequent activity types':'أكثر أنواع الأنشطة', m.byType.slice(0,10), ty)}
    ${tbl(en?'By governorate':'حسب المحافظة', m.byGov, gv)}
    ${tbl(ageT, m.byBand, bn, {col:pplCol, base:m.surv})}
    ${tbl(genT, m.byGender, gn, {col:pplCol, base:m.surv})}
    <div class="rptblock"><h4>${methTitle}</h4>${meth}</div>`;
}

function reportText(lang){
  const en = (lang||(EN()?'en':'ar'))==='en';
  const m=reportModel();
  const spT=peopleSplit(m.rows);
  const label=reportLabel(en,state.period,m.from,m.to);
  if(en){
    return [
      `Report · ${label} — Burn Survivors Rehabilitation Project (Ahl Masr Foundation · Drosos)`,
      ``,
      `Attendance records: ${fmt(m.rows.length)}`,
      `Unique beneficiaries: ${fmt(spT.total)} (${fmt(spT.survivors)} survivors, ${fmt(spT.companions)} accompanying family members)`,
      `Activities delivered: ${fmt(m.acts)} · Activity days: ${fmt(m.days)}`,
      ``,
      `By project category:`,
      ...m.byCat.map(([k,v])=>`• ${CAT_EN[k]||k}: ${fmt(v)} records (${pct(v,m.rows.length)}%)`),
      ``,
      `Most frequent activity types:`,
      ...m.byType.slice(0,6).map(([k,v])=>`• ${k}: ${fmt(v)}`),
      ``,
      `By governorate:`,
      ...m.byGov.map(([k,v])=>`• ${k==='غير محدد'?'Not recorded':k}: ${fmt(v)}`),
      ``,
      `Age group (survivors only):`,
      ...m.byBand.map(([k,v])=>`• ${BAND_EN[k]||k}: ${fmt(v)}`),
      ``,
      `Gender (survivors only):`,
      ...m.byGender.map(([k,v])=>`• ${GENDER_EN[k]||k}: ${fmt(v)}`),
      ``,
      `Source: the "Data of Activites" tab, through ${DATA.meta.date_max}. Accompanying family members are counted in beneficiary totals and excluded from the age and gender breakdowns.`
    ].join('\n');
  }
  return [
    `تقرير ${label} — مشروع إعادة تأهيل الناجين من الحروق (أهل مصر · Drosos)`,
    ``,
    `سجلات الحضور: ${fmt(m.rows.length)}`,
    `مستفيدون فريدون: ${fmt(spT.total)} (${fmt(spT.survivors)} ناجيًا و${fmt(spT.companions)} مرافقًا)`,
    `أنشطة منفذة: ${fmt(m.acts)} · أيام نشاط: ${fmt(m.days)}`,
    ``,
    `حسب فئة المشروع:`,
    ...m.byCat.map(([k,v])=>`• ${catName(k)}: ${fmt(v)} سجل (${pct(v,m.rows.length)}%)`),
    ``,
    `أكثر أنواع الأنشطة:`,
    ...m.byType.slice(0,6).map(([k,v])=>`• ${typeLabel(k)}: ${fmt(v)}`),
    ``,
    `حسب المحافظة:`,
    ...m.byGov.map(([k,v])=>`• ${govLabel(k)}: ${fmt(v)}`),
    ``,
    `الفئة العمرية (بدون المرافقين):`,
    ...m.byBand.map(([k,v])=>`• ${BAND_AR[k]||k}: ${fmt(v)}`),
    ``,
    `الجنس (بدون المرافقين):`,
    ...m.byGender.map(([k,v])=>`• ${GENDER_AR[k]||k}: ${fmt(v)}`),
    ``,
    `المصدر: تبويب Data of Activites حتى ${DATA.meta.date_max}. المرافقون محتسبون في إجمالي المستفيدين ومستبعدون من تفصيل الفئة العمرية والجنس.`
  ].join('\n');
}

/* ---------- master render ---------- */
function renderAll(){
  pruneFilters();
  renderPeriodBar(); renderWatchdog(); renderKpis(); renderTrend(); renderCategory(); renderTargets();
  renderDemographics(); renderTypes(); renderGovs(); renderHealth(); renderActiveChips(); renderFilterSelects();
  if(state.view==='reports') renderReport();
  renderIndicators();
}


/* =========================================================================
   INDICATORS — 58 logframe indicators
   27 derived live from the sheet, 31 manual. Targets: the four outcome
   targets are confirmed (900/900/500/200) and include companions.
   ========================================================================= */
let INDICATORS = [];
const OUTCOME_AR = {
  'Intermediate Outcome 1: Improved Mental Health and Well-being of Burn Survivors':'النتيجة 1 · الصحة النفسية والرفاه',
  'Intermediate Outcome 2: Enhanced Social Adaptability of Burn Survivors':'النتيجة 2 · التكيّف الاجتماعي',
  'Intermediate Outcome 3: Enhanced Skill Development of Burn Survivors':'النتيجة 3 · تنمية المهارات',
  'Intermediate Outcome 4: Economic Empowerment of Burn Survivors':'النتيجة 4 · التمكين الاقتصادي',
  'Intermediate Outcome 5: Sustainability and Knowledge Sharing Ensured':'النتيجة 5 · الاستدامة ومشاركة المعرفة'
};
const AWARENESS = ['Develop and distribute awareness materials','Conduct awareness sessions in schools and universities','Organize corporate inclusion programs'];
const SOCIAL = ['Trips','Camps','Events','Social gathering','Social Reintegration Activity','Recreational and cultural activities'];
const survOnly = rows => rows.filter(r=>!isCompanion(r));
const compOnly = rows => rows.filter(isCompanion);
const ofType = (rows,types) => rows.filter(r=>types.includes(typeOf(r)));
const ofCat = (rows,cat) => rows.filter(r=>catOf(r)===cat);
const uniqCount = rows => new Set(rows.map(r=>r[F.KEY]).filter(Boolean)).size;
function groupCodes(rows){
  const set=new Set();
  for(const r of rows){
    const m=`${r[F.SESSION]} ${r[F.ACT]}`.match(/GT[-_ ]?[A-Za-z0-9]+/gi);
    if(m) m.forEach(x=>set.add(x.replace(/[-_ ]/g,'-').toUpperCase()));
  }
  return set;
}
const DERIVED_RULES = {
  'OP1.1.1': {mode:'people',     sel:rows=>survOnly(ofType(rows,['Group therapy','One-to-One','Monthly support group']))},
  'OP1.1.2': {mode:'groups',     sel:rows=>ofType(rows,['Group therapy'])},
  'OP1.1.3': {mode:'people',     sel:rows=>survOnly(ofType(rows,['One-to-One']))},
  'OP1.1.4': {mode:'people',     sel:rows=>survOnly(ofType(rows,['Group therapy']))},
  'OP1.1.5': {mode:'records',    sel:rows=>ofType(rows,['One-to-One'])},
  'OP1.2.1': {mode:'records',    sel:rows=>compOnly(ofCat(rows,'ER1: Psychosocial Support'))},
  'OP2.1.2': {mode:'activities', sel:rows=>ofType(rows,['Conduct awareness sessions in schools and universities'])},
  'OP2.1.3': {mode:'activities', sel:rows=>ofType(rows,['Organize corporate inclusion programs'])},
  'OP2.1.4': {mode:'people',     sel:rows=>survOnly(ofType(rows,[...AWARENESS,'Events']))},
  'OP2.2.1': {mode:'activities', sel:rows=>ofType(rows,['Monthly support group'])},
  'OP2.2.2': {mode:'people',     sel:rows=>survOnly(ofType(rows,['Monthly support group']))},
  'OP2.2.3': {mode:'activities', sel:rows=>ofType(rows,['Peer-to-Peer Mentorship'])},
  'OP2.2.4': {mode:'activities', sel:rows=>ofType(rows,['Monthly resilience workshops'])},
  'OP2.3.1': {mode:'activities', sel:rows=>ofType(rows,['Trips'])},
  'OP2.3.2': {mode:'activities', sel:rows=>ofType(rows,['Camps'])},
  'OP2.3.3': {mode:'activities', sel:rows=>ofType(rows,SOCIAL)},
  'OP2.3.4': {mode:'people',     sel:rows=>survOnly(ofType(rows,SOCIAL))},
  'OP2.3.5': {mode:'records',    sel:rows=>compOnly(ofType(rows,SOCIAL))},
  'OP3.1.1': {mode:'people',     sel:rows=>survOnly(ofCat(rows,'ER6: Skills Development'))},
  'OP3.1.2': {mode:'activities', sel:rows=>ofCat(rows,'ER6: Skills Development')},
  'OP4.1.1': {mode:'people',     sel:rows=>survOnly(ofType(rows,['Career Readiness Camps','Employability skills training','Other Professional trainings']))},
  'OP4.1.2': {mode:'people',     sel:rows=>survOnly(ofType(rows,['Vocational Training']))},
  'OP4.1.3': {mode:'people',     sel:rows=>survOnly(ofType(rows,['Digital Literacy']))},
  'OP4.2.1': {mode:'people',     sel:rows=>survOnly(ofType(rows,['Job Placement']))},
  'OP4.2.2': {mode:'people',     sel:rows=>survOnly(ofType(rows,['Job interviews']))},
  'OP4.3.1': {mode:'people',     sel:rows=>survOnly(ofType(rows,['Entrepreneurship Training']))},
  'OP4.3.3': {mode:'people',     sel:rows=>survOnly(ofType(rows,['Business plan submission']))}
};
const MODE_AR = {people:'أشخاص فريدون', records:'سجلات حضور', activities:'أنشطة مختلفة', groups:'مجموعات'};
const MODE_EN = {people:'unique people', records:'attendance records', activities:'distinct activities', groups:'groups'};
const modeLabel = m => EN() ? (MODE_EN[m]||'') : (MODE_AR[m]||'');
/* what each computed indicator reads, so the card can name it */
const RULE_SOURCE = {
  'OP1.1.1': {types:['Group therapy','One-to-One','Monthly support group']},
  'OP1.1.2': {types:['Group therapy']},
  'OP1.1.3': {types:['One-to-One']},
  'OP1.1.4': {types:['Group therapy']},
  'OP1.1.5': {types:['One-to-One']},
  'OP1.2.1': {cat:'ER1: Psychosocial Support', who:'companions'},
  'OP2.1.2': {types:['Conduct awareness sessions in schools and universities']},
  'OP2.1.3': {types:['Organize corporate inclusion programs']},
  'OP2.1.4': {types:[...AWARENESS,'Events']},
  'OP2.2.1': {types:['Monthly support group']},
  'OP2.2.2': {types:['Monthly support group']},
  'OP2.2.3': {types:['Peer-to-Peer Mentorship']},
  'OP2.2.4': {types:['Monthly resilience workshops']},
  'OP2.3.1': {types:['Trips']},
  'OP2.3.2': {types:['Camps']},
  'OP2.3.3': {types:SOCIAL},
  'OP2.3.4': {types:SOCIAL},
  'OP2.3.5': {types:SOCIAL, who:'companions'},
  'OP3.1.1': {cat:'ER6: Skills Development'},
  'OP3.1.2': {cat:'ER6: Skills Development'},
  'OP4.1.1': {types:['Career Readiness Camps','Employability skills training','Other Professional trainings']},
  'OP4.1.2': {types:['Vocational Training']},
  'OP4.1.3': {types:['Digital Literacy']},
  'OP4.2.1': {types:['Job Placement']},
  'OP4.2.2': {types:['Job interviews']},
  'OP4.3.1': {types:['Entrepreneurship Training']},
  'OP4.3.3': {types:['Business plan submission']}
};
function actsLine(code, allRows){
  const src=RULE_SOURCE[code]; if(!src) return '';
  if(src.cat){
    const has=allRows.some(r=>catOf(r)===src.cat);
    const nm = EN() ? (CAT_EN[src.cat]||src.cat) : (CAT_SHORT[src.cat]||src.cat);
    return `<div class="indacts">${T('يُحسب من فئة','Counted from category')}: ${nm}${has?'':T(' · لا صفوف بهذه الفئة في الشيت بعد',' · no rows of this category in the sheet yet')}</div>`;
  }
  const names=src.types.map(t=>typeLabel(t)).join(' · ');
  const absent=src.types.every(t=>!allRows.some(r=>typeOf(r)===t));
  const note=absent?`<em>${T(' · هذا النشاط غير مسجَّل في تبويب الأنشطة بعد، لذلك الرقم صفر',' · this activity is not logged in the activities tab yet, so the number is zero')}</em>`:'';
  return `<div class="indacts">${T('النشاط المقاس','Activity measured')}: ${names}${note}</div>`;
}

function computeDerived(code, rows){
  const rule=DERIVED_RULES[code];
  if(!rule) return {value:null, used:[], mode:null};
  const used=rule.sel(rows);
  let value=0;
  if(rule.mode==='people') value=uniqCount(used);
  else if(rule.mode==='records') value=used.length;
  else if(rule.mode==='activities') value=new Set(used.map(r=>r[F.ACT]).filter(Boolean)).size;
  else if(rule.mode==='groups') value=groupCodes(used).size;
  return {value, used, mode:rule.mode};
}
const STORE = {
  get(k,d){ try{ const v=localStorage.getItem(k); return v===null?d:(JSON.parse(v)??d); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
};
const manKey = c => 'drosos.man.'+c;
const tgtKey = c => 'drosos.tgt.'+c;

function indicatorValue(ind, allRows){
  if((ind.basis||'').startsWith('Derived')){
    const r=computeDerived(ind.code, allRows);
    return {...r, derived:true};
  }
  const v=STORE.get(manKey(ind.code), null);
  return {value: v===null?null:Number(v), used:[], mode:'manual', derived:false};
}
function outcomeTargetsHTML(){
  const targets=DATA.meta.targets||{};
  const order=Object.keys(targets).filter(k=>!k.startsWith('_'));
  const rows=DATA.rows;
  const items=order.map(c=>{
    const s=new Set(), comp=new Set();
    for(const r of rows){ if(catOf(r)!==c) continue; const k=r[F.KEY]; if(!k) continue; (isCompanion(r)?comp:s).add(k); }
    return {c, surv:s.size, comp:comp.size, got:s.size+comp.size, tgt:n(targets[c])};
  });
  return `<div class="outtgt"><div class="ft">${T('أهداف النتائج (معتمدة · تشمل المرافقين · تراكمي على كل البيانات)','Outcome targets (approved · include companions · cumulative over all data)')}</div>
    ${items.map(it=>{
      const pc=Math.min(100,Math.round(1000*it.got/(it.tgt||1))/10);
      return `<div class="otrow"><span class="otname">${catName(it.c)}</span>
        <span class="otbar"><i style="width:${pc}%;background:${catColor(it.c)}"></i></span>
        <span class="otval">${fmt(it.surv)}+${fmt(it.comp)} / ${fmt(it.tgt)}</span></div>`;
    }).join('')}
    <div class="othint">${T('الرقم الأول ناجون، والثاني مرافقون. المجموع هو ما يُحتسب داخل الهدف.','The first number is survivors, the second companions. Their total is what counts toward the target.')}</div></div>`;
}
function renderIndicators(){
  const host=$('#indList'), sum=$('#indSummary');
  if(!host || !INDICATORS.length) return;
  /* the date filter and the dropdowns apply here too: derived indicators are
     computed over the rows of the chosen period and filters */
  const {from:scFrom,to:scTo}=periodBounds(state.period,state.anchor,state.custom);
  const scopeLabel=periodLabel(state.period,scFrom,scTo);
  const allRows=rowsIn(scFrom,scTo);
  const derivedCount=INDICATORS.filter(i=>(i.basis||'').startsWith('Derived')).length;
  const manualCount=INDICATORS.length-derivedCount;
  let withTarget=0;
  for(const ind of INDICATORS){
    const t=STORE.get(tgtKey(ind.code), ind.target);
    if(typeof t==='number') withTarget++;
  }
  sum.innerHTML=`<div class="card">
    <div class="cardhead"><h3>${T('مؤشرات الإطار المنطقي','Logframe indicators')}</h3><span class="hint">${scopeLabel}</span></div>
    <div class="indstats">
      <div><b>${INDICATORS.length}</b><span>${T('مؤشرًا','indicators')}</span></div>
      <div><b>${derivedCount}</b><span>${T('محسوب من البيانات','calculated from the data')}</span></div>
      <div><b>${manualCount}</b><span>${T('يُدخل يدويًا','entered manually')}</span></div>
      <div><b>${withTarget}</b><span>${T('له هدف بالمؤشر','with a target')}</span></div>
    </div>
    <p class="scopeline">${T('محسوبة على','Calculated over')} <b>${scopeLabel}</b> · ${fmt(allRows.length)} ${T('سجل','records')}${filtersActive()?` · ${T('بالفلاتر المختارة','with the selected filters')}`:''}</p>
    <p class="foot">${T('المحسوبة تُقرأ من تبويب «Data of Activites» مباشرة (العمود الأصلي للفئة)، وتتبع فترة التاريخ والفلاتر المختارة. المؤشرات التي تصف «ناجين» تُحسب للناجين فقط؛ المرافقون يُحتسبون داخل أهداف النتائج ويظهرون منفصلين. القيم اليدوية والأهداف تُحفظ على هذا الجهاز حتى يتم ربطها بالشيت.','Calculated indicators read the “Data of Activites” tab directly (the original category column) and follow the selected date period and filters. Indicators that describe survivors are counted for survivors only; companions count toward the outcome targets and are shown separately. Manual values and targets are stored on this device until they are linked to the sheet.')}</p>
    ${outcomeTargetsHTML()}
    <div class="indfilters">
      ${['all','1','2','3','4','5'].map(k=>`<button class="fchip ${state.indOutcome===k?'on':''}" data-io="${k}">${k==='all'?T('كل النتائج','All outcomes'):T('نتيجة '+k,'Outcome '+k)}</button>`).join('')}
      ${['all','derived','manual'].map(k=>`<button class="fchip ${state.indBasis===k?'on':''}" data-ib="${k}">${k==='all'?T('الكل','All'):(k==='derived'?T('محسوب','Calculated'):T('يدوي','Manual'))}</button>`).join('')}
    </div>
  </div>`;

  sum.querySelectorAll('[data-io]').forEach(b=>b.onclick=()=>{ state.indOutcome=b.dataset.io; renderIndicators(); });
  sum.querySelectorAll('[data-ib]').forEach(b=>b.onclick=()=>{ state.indBasis=b.dataset.ib; renderIndicators(); });

  let html='', lastOutcome='', lastOutput='';
  const shown=INDICATORS.filter(ind=>{
    if(state.indOutcome!=='all' && !ind.outcome.includes('Outcome '+state.indOutcome+':')) return false;
    const isDer=(ind.basis||'').startsWith('Derived');
    if(state.indBasis==='derived' && !isDer) return false;
    if(state.indBasis==='manual' && isDer) return false;
    return true;
  });
  for(const ind of shown){
    if(ind.outcome!==lastOutcome){
      html+=`<div class="indsec"><h3>${EN() ? ind.outcome : (OUTCOME_AR[ind.outcome]||ind.outcome)}</h3></div>`;
      lastOutcome=ind.outcome; lastOutput='';
    }
    if(ind.output!==lastOutput){
      html+=EN()
        ? `<div class="indout"><b>${ind.output}</b></div>`
        : `<div class="indout"><b>${ind.output_ar||ind.output}</b></div>`;
      lastOutput=ind.output;
    }
    const r=indicatorValue(ind, allRows);
    const targetRaw=STORE.get(tgtKey(ind.code), ind.target);
    const target=typeof targetRaw==='number'?targetRaw:null;
    const val=r.value;
    const pctv = (target && val!==null) ? Math.min(100,Math.round(1000*val/target)/10) : null;
    const basisTag=(ind.basis||'').includes('proxy')
      ? `<span class="tag proxy">${T('تقريبي','proxy')}</span>`
      : (r.derived ? `<span class="tag calc">${T('محسوب','calculated')}</span>` : `<span class="tag man">${T('يدوي','manual')}</span>`);
    const valueHTML = r.derived
      ? `<span class="indval">${fmt(val)}</span><span class="indunit">${modeLabel(r.mode)}</span>`
      : `<input class="indinput" type="number" inputmode="numeric" data-man="${ind.code}" value="${val===null?'':val}" placeholder="—"><span class="indunit">${T('قيمة يدوية','manual value')}</span>`;
    const barHTML = target!==null
      ? `<div class="indbar"><div class="indbarfill" style="width:${pctv}%"></div></div><div class="indbarmeta"><span>${fmt(val??0)} / ${fmt(target)}</span><span>${pctv}%</span></div>`
      : `<div class="indbarmeta muted">${T('الهدف غير محدد','No target set')} · <input class="tgtinput" type="number" inputmode="numeric" data-tgt="${ind.code}" value="" placeholder="${T('أدخل الهدف','Enter target')}"></div>`;
    html+=`<div class="indcard" data-code="${ind.code}">
      <div class="indtop"><span class="code">${ind.code}</span>${basisTag}${valueHTML}</div>
      ${EN()
        ? `<div class="indtext en">${ind.indicator}</div>`
        : `<div class="indtext ar">${ind.indicator_ar||ind.indicator}</div>`}
      ${r.derived?actsLine(ind.code, allRows):''}
      ${barHTML}
      ${r.derived?`<button class="indtrace" data-trace="${ind.code}">${T('من أين جاء الرقم؟','Where did the number come from?')}</button>`:''}
    </div>`;
  }
  host.innerHTML=html;

  host.querySelectorAll('[data-man]').forEach(inp=>inp.onchange=()=>{
    const v=inp.value===''?null:Number(inp.value);
    if(v===null) localStorage.removeItem(manKey(inp.dataset.man)); else STORE.set(manKey(inp.dataset.man), v);
    renderIndicators();
  });
  host.querySelectorAll('[data-tgt]').forEach(inp=>inp.onchange=()=>{
    const v=inp.value===''?null:Number(inp.value);
    if(v===null||isNaN(v)) localStorage.removeItem(tgtKey(inp.dataset.tgt)); else STORE.set(tgtKey(inp.dataset.tgt), v);
    renderIndicators();
  });
  host.querySelectorAll('[data-trace]').forEach(b=>b.onclick=()=>openTrace(b.dataset.trace));

  /* deep link: #indicators&focus=OP2.1.2 jumps to one indicator */
  const m=(location.hash||'').match(/focus=([A-Za-z0-9.]+)/);
  if(m){
    const el=host.querySelector(`[data-code="${m[1]}"]`);
    if(el){ el.classList.add('focus'); el.scrollIntoView({block:'center'}); }
  }
}
function openTrace(code){
  const ind=INDICATORS.find(i=>i.code===code); if(!ind) return;
  const {from:trFrom,to:trTo}=periodBounds(state.period,state.anchor,state.custom);
  const r=computeDerived(code, rowsIn(trFrom,trTo));
  const keys=uniqCount(r.used);
  const dFull = d => EN() ? `${d.getDate()} ${MONTHS_EN[d.getMonth()]} ${d.getFullYear()}` : `${d.getDate()} ${AR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  const rowsHtml = r.used.slice(0,60).map(x=>{
    const d=parseISO(x[F.DATE]);
    return `<tr><td>${dFull(d)}</td><td>${x[F.KEY]||'—'}</td><td>${x[F.ACT]}</td><td>${typeLabel(typeOf(x))}</td></tr>`;
  }).join('');
  $('#traceTitle').textContent = code+' · '+T('من أين جاء الرقم','where the number came from');
  let extracted='';
  if(r.mode==='groups'){
    const codes=[...groupCodes(r.used)].sort();
    extracted=`<div class="exlist"><div class="ft">${T('المجموعات المستخرجة','Groups found')} (${codes.length})</div><div class="exchips">${codes.map(c=>`<span class="fchip">${c}</span>`).join('')}</div></div>`;
  } else if(r.mode==='activities'){
    const acts=[...new Set(r.used.map(x=>x[F.ACT]).filter(Boolean))].sort();
    extracted=`<div class="exlist"><div class="ft">${T('الأنشطة المستخرجة','Activities found')} (${acts.length})</div><div class="exchips">${acts.map(a=>`<span class="fchip">${a}</span>`).join('')}</div></div>`;
  }
  const how = EN() ? ind.how : (window.I18N ? I18N.howAr(ind.how) : ind.how);
  $('#traceBody').innerHTML=`
    <div class="tracehead"><b>${fmt(r.value)}</b> ${modeLabel(r.mode)}</div>
    <p class="foot">${how}</p>
    ${extracted}
    <p class="foot">${T('الصفوف المطابقة','Matching rows')}: ${fmt(r.used.length)} · ${T('المفاتيح الفريدة','unique keys')}: ${fmt(keys)}${r.used.length>60?T(' · تُعرض أول 60 صفًا',' · showing the first 60 rows'):''}</p>
    <table class="rpttable"><thead><tr><th>${T('التاريخ','Date')}</th><th>${T('المفتاح','Key')}</th><th>${T('النشاط','Activity')}</th><th>${T('النوع','Type')}</th></tr></thead><tbody>${rowsHtml}</tbody></table>`;
  $('#traceSheet').classList.remove('hidden');
  $('#scrim').classList.remove('hidden');
}


/* ---------- live data: the app reads the sheet through the data service ---------- */
let liveTimer=null, lastLiveCheck=0, liveNote='';

function liveWhen(d){
  if(!d) return '—';
  return EN() ? `${d.getDate()} ${MONTHS_EN[d.getMonth()]} ${d.getFullYear()}`
              : `${d.getDate()} ${AR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function liveBar(){
  const el=$('#livebar'); if(!el) return;
  const live=window.__LIVE__||{};
  const d=DATA.meta.date_max?parseISO(DATA.meta.date_max):null;
  const rows=fmt(DATA.meta.rows_used||0);
  const stamp=live.generated?new Date(live.generated):null;
  const hhmm=(stamp && !isNaN(stamp.getTime()))
    ? stamp.toLocaleTimeString(EN()?'en-GB':'ar-EG',{hour:'2-digit',minute:'2-digit'}) : '';
  el.className='livebar'+(live.offline?' offline':'');
  const left = live.offline
    ? `${T('نسخة محفوظة على الجهاز','Saved copy on this device')} · ${T('حتى','through')} ${liveWhen(d)}`
    : `${T('مباشر من الشيت','Live from the sheet')} · ${T('حتى','through')} ${liveWhen(d)} · ${rows} ${T('سجل','records')}${hhmm?` · ${T('آخر قراءة','read at')} ${hhmm}`:''}`;
  el.innerHTML=`<span>${left}${liveNote?` · <b>${liveNote}</b>`:''}</span><button id="liveRefresh">${T('تحديث','Refresh')}</button>`;
  const b=$('#liveRefresh'); if(b) b.onclick=()=>refreshLive(true);
}

function liveFlash(msg){
  liveNote=msg; liveBar();
  setTimeout(()=>{ liveNote=''; liveBar(); }, 6000);
}

async function refreshLive(manual){
  if(!window.__REFRESH__) return;
  if(!manual && Date.now()-lastLiveCheck < 60000) return;
  lastLiveCheck=Date.now();
  const btn=$('#liveRefresh');
  if(btn&&manual){ btn.disabled=true; btn.textContent=T('…','…'); }
  let r=null;
  try{ r=await window.__REFRESH__(); }catch(e){ r={ok:false,error:'offline'}; }
  if(r&&r.ok&&r.changed){
    DATA=window.__PAYLOAD__;
    renderAll(); renderReport();
    liveFlash(T('تم التحديث','Updated'));
  } else {
    liveBar();
    if(manual) liveFlash(r&&r.ok ? T('مفيش جديد','Nothing new') : T('تعذّر التحديث','Could not refresh'));
  }
}

function initLive(){
  liveBar();
  if(liveTimer) clearInterval(liveTimer);
  liveTimer=setInterval(()=>{ if(document.visibilityState==='visible') refreshLive(false); }, 5*60*1000);
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') refreshLive(false); });
  window.addEventListener('focus',()=>refreshLive(false));
  window.addEventListener('online',()=>refreshLive(false));
}

/* ---------- boot ---------- */
async function boot(){
  DATA=window.__PAYLOAD__;
  INDICATORS=window.__INDICATORS__||[];
  const max=parseISO(DATA.meta.date_max);
  state.anchor=new Date(max.getFullYear(),max.getMonth(),1);
  state.custom={from:new Date(2025,0,1), to:max};

  $$('#periodSeg button').forEach(b=>b.onclick=()=>{
    state.period=b.dataset.p;
    if(state.period==='custom' && !state.custom.from) state.custom={from:new Date(2025,0,1),to:max};
    renderAll();
  });
  $('#prevP').onclick=()=>{ state.anchor=shiftAnchor(state.period,state.anchor,-1); renderAll(); };
  $('#nextP').onclick=()=>{ state.anchor=shiftAnchor(state.period,state.anchor,1); renderAll(); };
  $('#fromD').onchange=e=>{ state.custom.from=parseISO(e.target.value); renderAll(); };
  $('#toD').onchange=e=>{ state.custom.to=parseISO(e.target.value); renderAll(); };

  /* compact cascading dropdowns: each one writes a single value into the same filters */
  $('#catSel').onchange=e=>setSingleFilter('cat', e.target.value);
  $('#typeSel').onchange=e=>setSingleFilter('type', e.target.value);
  $('#actSel').onchange=e=>setSingleFilter('act', e.target.value);

  $('#openFilters').onclick=()=>{ renderFilterSheet(); $('#filterSheet').classList.remove('hidden'); $('#scrim').classList.remove('hidden'); };
  $('#closeFilters').onclick=closeSheet; $('#scrim').onclick=()=>{closeSheet(); $('#traceSheet').classList.add('hidden');};
  $('#closeTrace').onclick=()=>{ $('#traceSheet').classList.add('hidden'); $('#scrim').classList.add('hidden'); };
  $('#resetFilters').onclick=()=>{ Object.values(state.filters).forEach(s=>s.clear()); renderFilterSheet(); renderAll(); };
  $('#clearFilters').onclick=()=>{ Object.values(state.filters).forEach(s=>s.clear()); renderFilterSheet(); renderAll(); };

  $$('.tabbar button').forEach(b=>b.onclick=()=>{
    state.view=b.dataset.v;
    $$('.tabbar button').forEach(x=>x.classList.toggle('on',x===b));
    ['dash','reports','indicators'].forEach(v=>$('#view-'+v).classList.toggle('hidden', v!==state.view));
    renderAll();
  });
  /* one date filter for the whole app: the report card's presets set the same period */
  $$('#reportSeg button').forEach(b=>b.onclick=()=>{ state.period=b.dataset.r; renderAll(); });
  $('#copyReport').onclick=async()=>{
    const txt=reportText();
    const back=T('نسخ النص','Copy text');
    try{ await navigator.clipboard.writeText(txt); $('#copyReport').textContent='✓';
      setTimeout(()=>$('#copyReport').textContent=back,1600); }catch(e){ alert(txt); }
  };
  $('#printReport').onclick=async()=>{
    const m=reportModel();
    const label=reportLabel(EN(),state.period,m.from,m.to);
    /* iOS home-screen app: window.print() does nothing there, so hand the report to Safari.
       Built inside the tap so the gesture is kept; iOS 17+ only (older iOS ignores the scheme). */
    if(IS_IOS_STANDALONE && IOS_MAJOR >= 17){
      const url = await printHandoffURL(label);
      if(url){ location.href = url; return; }
    }
    const prevTitle=document.title;
    document.title=`Drosos-${EN()?'report':'تقرير'}-${label.replace(/\s+/g,'-')}`;
    window.print();
    setTimeout(()=>{ document.title=prevTitle; },1200);
  };
  /* deep link: #reports / #indicators, optional &period=quarter&report=month */
  const h=(location.hash||'').replace('#','');
  const params=new URLSearchParams(h.replace(/^[a-z]+/,''));
  const view=h.split('&')[0];
  if(['reports','indicators'].includes(view)){
    state.view=view;
    $$('.tabbar button').forEach(x=>x.classList.toggle('on',x.dataset.v===view));
    ['dash','reports','indicators'].forEach(v=>$('#view-'+v).classList.toggle('hidden', v!==view));
  }
  if(params.get('cat')) params.get('cat').split('|').forEach(v=>state.filters.cat.add(v));
  if(params.get('type')) params.get('type').split('|').forEach(v=>state.filters.type.add(v));
  if(params.get('anchor')){ const a=params.get('anchor'); const [y,m]=a.split('-').map(Number); if(y&&m) state.anchor=new Date(y,m-1,1); }
  if(params.get('period')){ state.period=params.get('period'); $$('#periodSeg button').forEach(b=>b.classList.toggle('on',b.dataset.p===state.period)); }
  if(params.get('report')){ state.period=params.get('report'); }
  const qLang = (() => { try { return new URLSearchParams(location.search).get('lang'); } catch(e) { return null; } })();
  if(qLang && window.I18N) I18N.setLang(qLang);
  if(params.get('lang') && window.I18N) I18N.setLang(params.get('lang'));
  state.lang = window.I18N ? I18N.lang() : 'ar';
  state.reportLang = state.lang;

  renderAll();
  renderReport();
  initLive();
  window.__APP_READY__ = true;
  if(params.get('trace')){ setTimeout(()=>openTrace(params.get('trace')), 300); }
  if(params.get('filters')==='1'){ renderFilterSheet(); $('#filterSheet').classList.remove('hidden'); $('#scrim').classList.remove('hidden'); }
}
function closeSheet(){ $('#filterSheet').classList.add('hidden'); $('#scrim').classList.add('hidden'); }
if('serviceWorker' in navigator){ window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{})); }
window.__startApp=boot;   /* started by gate.js after unlock */

/* one switch for the whole app: relabel the static chrome and redraw every view */
document.addEventListener('drosos:lang', () => {
  state.lang = window.I18N ? I18N.lang() : 'ar';
  state.reportLang = state.lang;
  if (!window.__APP_READY__) return;
  renderAll();
  renderReport();
  liveBar();
  if (!$('#filterSheet').classList.contains('hidden')) renderFilterSheet();
  if (!$('#traceSheet').classList.contains('hidden')){
    const m=(location.hash||'').match(/focus=([A-Za-z0-9.]+)/);
    if (m) openTrace(m[1]); else $('#traceSheet').classList.add('hidden');
  }
});
