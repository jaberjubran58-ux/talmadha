'use strict';
/* دروس التلمذة — دخول بالاسم، آيات فاندايك، استنتاج وجواب مكتوب.
   المزامنة عبر Supabase (دوال tal_)، وإن لم يُشغَّل ملف SQL بعد
   يعمل التطبيق بوضع تجريبي محلي على الهاتف نفسه حتى التجربة تتم فوراً. */
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.style.display='block'; setTimeout(()=>t.style.display='none',3200); }
function norm(t){
  return String(t||'')
    .replace(/[ً-ْٰـ]/g,'')
    .replace(/[إأآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
    .replace(/[^a-z0-9ء-ي]+/gi,' ').trim().toLowerCase();
}
function answerMatches(input, accepted){
  const n = norm(input); if(!n) return false;
  return (accepted||[]).some(a=>{
    const na = norm(a); if(!na) return false;
    return n.includes(na) || (n.length>=3 && na.includes(n));
  });
}
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-'+Date.now()+'-'+Math.random().toString(16).slice(2));

/* ---------- الدرس التجريبي المدمج (للوضع المحلي) ---------- */
const SAMPLE_LESSON = {
  id:'sample-khalas', title:'الخلاص', is_sample:true, published:true, sort:1,
  intro:'درس تجريبي: اقرأ الآية في كل فقرة، واستنتج الجواب منها، واكتبه بيدك. إن أصبت تتابع، وإن أخطأت ترجع إلى الآية وتحاول من جديد.',
  content:[
   {heading:'١ ـ كلنا أخطأنا',body:'قبل أن نعرف الخلاص، علينا أن نعرف حالتنا أمام الله. اقرأ الآية واستنتج.',verse:'إِذِ ٱلْجَمِيعُ أَخْطَأُوا وَأَعْوَزَهُمْ مَجْدُ ٱللهِ،',ref:'رومية ٣: ٢٣',question:'بحسب الآية، مَن أخطأ؟',answers:['الجميع','كل الناس','كل البشر','الجميع اخطاوا','كلنا','كل انسان'],hint:'ركّز على أول كلمة في الآية.'},
   {heading:'٢ ـ أجرة الخطية',body:'للخطية نتيجة، ولله عطية. اقرأ الآية واستنتج النتيجة.',verse:'لِأَنَّ أُجْرَةَ ٱلْخَطِيَّةِ هِيَ مَوْتٌ، وَأَمَّا هِبَةُ ٱللهِ فَهِيَ حَيَاةٌ أَبَدِيَّةٌ بِٱلْمَسِيحِ يَسُوعَ رَبِّنَا.',ref:'رومية ٦: ٢٣',question:'ما أجرة الخطية بحسب الآية؟',answers:['موت','الموت'],hint:'الجواب كلمة واحدة في أول الآية.'},
   {heading:'٣ ـ محبة الله',body:'الله لم يتركنا في خطيتنا، بل أظهر محبته بفعل عظيم.',verse:'لِأَنَّهُ هَكَذَا أَحَبَّ ٱللهُ ٱلْعَالَمَ حَتَّى بَذَلَ ٱبْنَهُ ٱلْوَحِيدَ، لِكَيْ لَا يَهْلِكَ كُلُّ مَنْ يُؤْمِنُ بِهِ، بَلْ تَكُونُ لَهُ ٱلْحَيَاةُ ٱلْأَبَدِيَّةُ.',ref:'يوحنا ٣: ١٦',question:'ماذا فعل الله لأنه أحب العالم؟',answers:['بذل ابنه الوحيد','بذل ابنه','اعطى ابنه الوحيد','ارسل ابنه'],hint:'ابحث في الآية عن الفعل بعد كلمة «حتى».'},
   {heading:'٤ ـ بالنعمة بالإيمان',body:'هل نخلص بأعمالنا الصالحة أم بطريق آخر؟ الآية تجيب بوضوح.',verse:'لِأَنَّكُمْ بِٱلنِّعْمَةِ مُخَلَّصُونَ، بِٱلْإِيمَانِ، وَذَلِكَ لَيْسَ مِنْكُمْ. هُوَ عَطِيَّةُ ٱللهِ. لَيْسَ مِنْ أَعْمَالٍ كَيْلَا يَفْتَخِرَ أَحَدٌ.',ref:'أفسس ٢: ٨-٩',question:'بماذا نحن مخلَّصون بحسب الآية؟',answers:['بالنعمة بالايمان','بالنعمة','بالايمان','بالنعمة لا بالاعمال','عطية الله'],hint:'أول كلمات الآية تحمل الجواب.'},
   {heading:'٥ ـ ماذا أفعل لأخلص؟',body:'سأل سجّان فيلبي بولس وسيلا هذا السؤال نفسه، فجاءه الجواب قصيراً وواضحاً.',verse:'فَقَالَا: «آمِنْ بِٱلرَّبِّ يَسُوعَ ٱلْمَسِيحِ فَتَخْلُصَ أَنْتَ وَأَهْلُ بَيْتِكَ».',ref:'أعمال الرسل ١٦: ٣١',question:'ماذا قالا للسجّان لكي يخلص؟',answers:['امن بالرب يسوع المسيح','امن بالرب يسوع','الايمان بالرب يسوع','ان يؤمن بالرب يسوع المسيح'],hint:'الجواب يبدأ بفعل أمر في الآية.'},
   {heading:'٦ ـ الاعتراف والغفران',body:'من آمن يعترف بخطاياه، والله أمين في وعده.',verse:'إِنِ ٱعْتَرَفْنَا بِخَطَايَانَا فَهُوَ أَمِينٌ وَعَادِلٌ، حَتَّى يَغْفِرَ لَنَا خَطَايَانَا وَيُطَهِّرَنَا مِنْ كُلِّ إِثْمٍ.',ref:'١ يوحنا ١: ٩',question:'ماذا يفعل الله إن اعترفنا بخطايانا؟',answers:['يغفر لنا خطايانا ويطهرنا','يغفر لنا','يغفر ويطهر','يطهرنا من كل اثم','يغفر خطايانا'],hint:'في الآية فعلان: واحد للغفران وواحد للتطهير.'},
   {heading:'٧ ـ أولاد الله',body:'الخلاص ليس غفراناً فقط، بل بنوّة جديدة لله.',verse:'وَأَمَّا كُلُّ ٱلَّذِينَ قَبِلُوهُ فَأَعْطَاهُمْ سُلْطَانًا أَنْ يَصِيرُوا أَوْلَادَ ٱللهِ، أَيِ ٱلْمُؤْمِنُونَ بِٱسْمِهِ.',ref:'يوحنا ١: ١٢',question:'ماذا أعطى الله الذين قبلوه؟',answers:['سلطانا ان يصيروا اولاد الله','ان يصيروا اولاد الله','اولاد الله','سلطان البنوة'],hint:'ابحث عن كلمة «سلطاناً» وما بعدها.'}
  ]
};

/* ---------- طبقة البيانات: Supabase أو محلي ---------- */
let MODE = 'remote'; // أو 'local'
async function rpc(fn, args){
  const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn, {
    method:'POST',
    headers:{'apikey':SUPABASE_ANON_KEY,'Authorization':'Bearer '+SUPABASE_ANON_KEY,'Content-Type':'application/json'},
    body: JSON.stringify(args||{})
  });
  if(!r.ok) throw new Error('rpc '+fn+' '+r.status);
  return r.json();
}
const LKEY='talmadha_local_v1';
function localDB(){
  try{ const d=JSON.parse(localStorage.getItem(LKEY)); if(d) return d; }catch(e){}
  const d={adminHash:'',students:[],lessons:[JSON.parse(JSON.stringify(SAMPLE_LESSON))],answers:[],materials:[]};
  localStorage.setItem(LKEY,JSON.stringify(d)); return d;
}
function saveLocal(d){ localStorage.setItem(LKEY,JSON.stringify(d)); }
function hashCode(c){ let h=5381; for(const ch of String(c)) h=((h<<5)+h+ch.charCodeAt(0))>>>0; return 'h'+h; }

const api = {
  async status(){
    if(MODE==='local') return {setup_done: !!localDB().adminHash};
    return rpc('tal_status');
  },
  async join(name){
    if(MODE==='local'){
      const d=localDB(); let s=d.students.find(x=>norm(x.name)===norm(name));
      if(!s){ s={id:uid(),name:name.trim(),created_at:new Date().toISOString(),last_seen:new Date().toISOString()}; d.students.push(s); }
      s.last_seen=new Date().toISOString(); saveLocal(d);
      return {ok:true,student_id:s.id,name:s.name};
    }
    return rpc('tal_join',{p_name:name});
  },
  async lessons(studentId){
    if(MODE==='local'){
      const d=localDB();
      return d.lessons.filter(l=>l.published).map(l=>({
        ...l, content:l.content.map(({answers,...rest})=>rest),
        my_answers:d.answers.filter(a=>a.student_id===studentId&&a.lesson_id===l.id)
      }));
    }
    return rpc('tal_lessons',{p_student:studentId||null});
  },
  async answer(studentId,lessonId,idx,text){
    if(MODE==='local'){
      const d=localDB(); const lesson=d.lessons.find(l=>l.id===lessonId);
      const sec=lesson.content[idx];
      const correct=answerMatches(text,sec.answers);
      let a=d.answers.find(x=>x.student_id===studentId&&x.lesson_id===lessonId&&x.section_idx===idx);
      if(!a){ a={id:uid(),student_id:studentId,lesson_id:lessonId,section_idx:idx,answer_text:'',history:[],is_correct:false,revealed:false,attempts:0,updated_at:''}; d.answers.push(a); }
      a.answer_text=text; a.attempts++; a.is_correct=a.is_correct||correct; a.updated_at=new Date().toISOString();
      (a.history=a.history||[]).push({text,correct,at:a.updated_at});
      saveLocal(d);
      return {ok:true,correct,attempts:a.attempts,hint:sec.hint||'',reveal:(!correct&&a.attempts>=3)?sec.answers[0]:null};
    }
    return rpc('tal_answer',{p_student:studentId,p_lesson:lessonId,p_idx:idx,p_text:text});
  },
  async reveal(studentId,lessonId,idx){
    if(MODE==='local'){
      const d=localDB(); const lesson=d.lessons.find(l=>l.id===lessonId);
      const a=d.answers.find(x=>x.student_id===studentId&&x.lesson_id===lessonId&&x.section_idx===idx);
      if(!a||a.attempts<2) return {ok:false,error:'حاول أولاً مرتين على الأقل'};
      a.revealed=true; a.updated_at=new Date().toISOString(); saveLocal(d);
      return {ok:true,reveal:lesson.content[idx].answers[0]};
    }
    return rpc('tal_reveal',{p_student:studentId,p_lesson:lessonId,p_idx:idx});
  },
  async adminSetup(code){
    if(MODE==='local'){
      const d=localDB();
      if(d.adminHash) return {ok:false,error:'رمز المشرف منشأ أصلاً، الإنشاء مغلق'};
      if(code.length<6) return {ok:false,error:'الرمز قصير، اختر 6 أحرف أو أرقام على الأقل'};
      d.adminHash=hashCode(code); saveLocal(d); return {ok:true};
    }
    return rpc('tal_admin_setup',{p_code:code});
  },
  async adminLogin(code){
    if(MODE==='local') return {ok: localDB().adminHash===hashCode(code)};
    return rpc('tal_admin_login',{p_code:code});
  },
  async adminData(code){
    if(MODE==='local'){
      const d=localDB();
      if(d.adminHash!==hashCode(code)) return {ok:false,error:'الرمز غير صحيح'};
      return {ok:true,students:d.students,lessons:d.lessons,answers:[...d.answers].sort((a,b)=>String(b.updated_at).localeCompare(String(a.updated_at))),materials:d.materials};
    }
    return rpc('tal_admin_data',{p_code:code});
  },
  async lessonSave(code,lesson){
    if(MODE==='local'){
      const d=localDB();
      if(d.adminHash!==hashCode(code)) return {ok:false,error:'الرمز غير صحيح'};
      if(lesson.id){ const i=d.lessons.findIndex(l=>l.id===lesson.id); if(i>=0) d.lessons[i]={...d.lessons[i],...lesson}; }
      else { lesson.id=uid(); lesson.created_at=new Date().toISOString(); d.lessons.push(lesson); }
      saveLocal(d); return {ok:true,id:lesson.id};
    }
    return rpc('tal_lesson_save',{p_code:code,p_id:lesson.id||null,p_title:lesson.title,p_intro:lesson.intro||'',p_content:lesson.content,p_published:!!lesson.published,p_is_sample:!!lesson.is_sample});
  },
  async adminDelete(code,what,id){
    if(MODE==='local'){
      const d=localDB();
      if(d.adminHash!==hashCode(code)) return {ok:false,error:'الرمز غير صحيح'};
      if(what==='lesson'){ d.lessons=d.lessons.filter(l=>l.id!==id); d.answers=d.answers.filter(a=>a.lesson_id!==id); }
      if(what==='student'){ d.students=d.students.filter(s=>s.id!==id); d.answers=d.answers.filter(a=>a.student_id!==id); }
      if(what==='material'){ d.materials=d.materials.filter(m=>m.id!==id); }
      if(what==='sample'){
        const sids=d.lessons.filter(l=>l.is_sample).map(l=>l.id);
        d.lessons=d.lessons.filter(l=>!l.is_sample);
        d.answers=d.answers.filter(a=>!sids.includes(a.lesson_id));
        const st=d.students.filter(s=>norm(s.name).includes('تجريبي')).map(s=>s.id);
        d.students=d.students.filter(s=>!st.includes(s.id));
        d.answers=d.answers.filter(a=>!st.includes(a.student_id));
      }
      saveLocal(d); return {ok:true};
    }
    return rpc('tal_admin_delete',{p_code:code,p_what:what,p_id:id||null});
  },
  async materialAdd(code,m){
    if(MODE==='local'){
      const d=localDB();
      if(d.adminHash!==hashCode(code)) return {ok:false,error:'الرمز غير صحيح'};
      if((m.file_data||'').length>4000000) return {ok:false,error:'الملف كبير، اختر ملفاً أصغر من 3 ميغا تقريباً'};
      d.materials.unshift({id:uid(),...m,status:'بانتظار تحويل سما',created_at:new Date().toISOString()});
      saveLocal(d); return {ok:true};
    }
    return rpc('tal_material_add',{p_code:code,p_title:m.title,p_kind:m.kind,p_body:m.body||'',p_file_name:m.file_name||'',p_file_data:m.file_data||''});
  }
};

/* ---------- الحالة ---------- */
let student = null;         // {id,name}
let lessonsCache = [];
let adminCode = sessionStorage.getItem('tal_admin_code') || '';
let adminDataCache = null;
let pollTimer = null;
try{ student = JSON.parse(localStorage.getItem('tal_student')||'null'); }catch(e){}

function localBanner(){
  return MODE==='local' ? `<div class="banner">⚠️ <b>وضع تجريبي محلي:</b> المزامنة بين الهواتف لم تُفعَّل بعد (ملف SQL لم يُشغَّل مرة واحدة في Supabase). كل شيء يعمل هنا على هذا الهاتف للتجربة، وبعد تشغيل الملف تصير الإجابات تظهر عند المشرف من أي هاتف.</div>` : '';
}
function backBar(label, fn){
  return `<div class="row" style="margin:4px 0"><button class="btn light small" onclick="${fn}">→ رجوع${label?' — '+esc(label):''}</button></div>`;
}

/* ---------- واجهة التلميذ ---------- */
async function viewHome(){
  clearInterval(pollTimer);
  $('#adminBtn').textContent = adminCode ? 'لوحة المشرف' : 'المشرف';
  let lessons=[];
  try{ lessons = await api.lessons(student?student.id:null); lessonsCache=lessons; }
  catch(e){ toast('تعذّر تحميل الدروس، تحقق من الإنترنت'); }
  const nameCard = student
    ? `<div class="card"><div class="row between"><div>أهلاً بك، <b>${esc(student.name)}</b> 👋</div>
       <button class="btn light small" onclick="switchStudent()">تغيير الاسم</button></div>
       <p class="muted">اختر درساً وابدأ: اقرأ الآية، استنتج الجواب منها، واكتبه بيدك.</p></div>`
    : `<div class="card"><h2>ادخل باسمك فقط</h2>
       <p class="muted">بلا كلمة سر. اكتب اسمك الكامل كما يعرفه المشرف، حتى تظهر إجاباتك عنده باسمك.</p>
       <label>الاسم الكامل</label>
       <input id="nameInput" placeholder="مثال: جورج حداد" autocomplete="name">
       <button class="btn gold" style="width:100%" onclick="joinStudent()">دخول وبدء الدروس</button></div>`;
  const cards = lessons.map(l=>{
    const total=l.content.length;
    const done=(l.my_answers||[]).filter(a=>a.is_correct||a.revealed).length;
    const correct=(l.my_answers||[]).filter(a=>a.is_correct).length;
    const pct=total?Math.round(done/total*100):0;
    return `<div class="card lessoncard" onclick="viewLesson('${l.id}')">
      <div class="row between"><h3>${esc(l.title)}</h3>
      <span>${l.is_sample?'<span class="tag">تجريبي</span>':''}${done===total&&total?'<span class="tag green">مكتمل ✓</span>':''}</span></div>
      <p class="muted">${esc(l.intro||'')}</p>
      <div class="progress"><div style="width:${pct}%"></div></div>
      <div class="muted">${total} فقرات — أنجزت ${done} — الصحيحة ${correct} من ${total}</div>
    </div>`;
  }).join('') || '<div class="card"><p class="muted">لا دروس منشورة بعد.</p></div>';
  app.innerHTML = localBanner() + `
    <div class="hero"><div class="verse">«اِحْمِلُوا نِيرِي عَلَيْكُمْ وَتَعَلَّمُوا مِنِّي، لِأَنِّي وَدِيعٌ وَمُتَوَاضِعُ ٱلْقَلْبِ، فَتَجِدُوا رَاحَةً لِنُفُوسِكُمْ.»</div>
    <div class="ref">متى ١١: ٢٩</div></div>` + nameCard + '<h2 style="margin-top:16px">الدروس</h2>' + cards;
  const ni=$('#nameInput'); if(ni) ni.addEventListener('keydown',e=>{if(e.key==='Enter')joinStudent();});
}
async function joinStudent(){
  const name=$('#nameInput').value.trim();
  if(name.length<2){ toast('اكتب اسمك الكامل'); return; }
  try{
    const r=await api.join(name);
    if(!r.ok){ toast(r.error||'تعذّر الدخول'); return; }
    student={id:r.student_id,name:r.name};
    localStorage.setItem('tal_student',JSON.stringify(student));
    toast('أهلاً بك '+student.name);
    viewHome();
  }catch(e){ toast('تعذّر الدخول، تحقق من الإنترنت'); }
}
function switchStudent(){ student=null; localStorage.removeItem('tal_student'); viewHome(); }

async function viewLesson(id){
  if(!student){ toast('ادخل باسمك أولاً'); viewHome(); return; }
  let lesson=lessonsCache.find(l=>l.id===id);
  try{ const ls=await api.lessons(student.id); lessonsCache=ls; lesson=ls.find(l=>l.id===id)||lesson; }catch(e){}
  if(!lesson){ toast('الدرس غير موجود'); return; }
  renderLesson(lesson);
}
function renderLesson(lesson){
  const mine={}; (lesson.my_answers||[]).forEach(a=>mine[a.section_idx]=a);
  const total=lesson.content.length;
  const done=lesson.content.filter((_,i)=>mine[i]&&(mine[i].is_correct||mine[i].revealed)).length;
  const correct=lesson.content.filter((_,i)=>mine[i]&&mine[i].is_correct).length;
  let firstOpen=lesson.content.findIndex((_,i)=>!(mine[i]&&(mine[i].is_correct||mine[i].revealed)));
  if(firstOpen<0) firstOpen=total;
  const sections=lesson.content.map((s,i)=>{
    const a=mine[i]; const finished=a&&(a.is_correct||a.revealed);
    const locked=i>firstOpen;
    let inner='';
    if(finished){
      inner=`<div class="feedback ${a.is_correct?'ok':'bad'}" style="display:block">
        ${a.is_correct?'✅ أحسنت، جوابك صحيح!':'ℹ️ أُظهر لك الجواب بعد المحاولات.'}
        <div>جوابك: <b>${esc(a.answer_text)}</b>${a.attempts>1?` <span class="muted">(بعد ${a.attempts} محاولات)</span>`:''}</div></div>`;
    } else if(locked){
      inner=`<p class="muted">🔒 أكمل الفقرة السابقة أولاً لتفتح هذه.</p>`;
    } else {
      inner=`<div class="q">❓ ${esc(s.question)}</div>
        <p class="muted">استنتج الجواب من الآية أعلاه واكتبه بيدك:</p>
        <textarea id="ans-${i}" rows="2" placeholder="اكتب جوابك هنا…">${esc(a?a.answer_text:'')}</textarea>
        <div class="row">
          <button class="btn gold" onclick="submitAnswer('${lesson.id}',${i})">أرسل الجواب</button>
          ${a&&a.attempts>=2?`<button class="btn light" onclick="revealAnswer('${lesson.id}',${i})">أظهر الجواب</button>`:''}
        </div>
        <div class="feedback" id="fb-${i}"></div>`;
    }
    return `<div class="card ${locked?'locked':''}" id="sec-${i}">
      <div class="row between"><h3>${esc(s.heading||('فقرة '+(i+1)))}</h3>
      ${finished?'<span class="tag green">✓ منجزة</span>':''}</div>
      ${s.body?`<p style="line-height:1.9">${esc(s.body)}</p>`:''}
      <div class="versebox"><div class="v">«${esc(s.verse)}»</div><div class="r">${esc(s.ref)}</div></div>
      ${inner}</div>`;
  }).join('');
  const finish = done===total && total>0 ? `
    <div class="card center"><div style="font-size:44px">🎉</div>
    <h2>أكملت درس «${esc(lesson.title)}»</h2>
    <div class="big">${correct} / ${total}</div>
    <p class="muted">علامتك: ${correct} إجابات صحيحة من ${total}. وصلت نتيجتك إلى المشرف.</p>
    <button class="btn gold" onclick="viewHome()">عودة إلى الدروس</button></div>` : '';
  app.innerHTML = backBar('الدروس','viewHome()') + localBanner() + `
    <div class="card"><h2>${esc(lesson.title)} ${lesson.is_sample?'<span class="tag">تجريبي</span>':''}</h2>
    <p class="muted">${esc(lesson.intro||'')}</p>
    <div class="progress"><div style="width:${total?Math.round(done/total*100):0}%"></div></div>
    <div class="muted">أنجزت ${done} من ${total} فقرات — الصحيحة ${correct}</div></div>`
    + sections + finish;
  const cur=$('#sec-'+firstOpen);
  if(cur && done<total) cur.scrollIntoView({behavior:'smooth',block:'start'});
}
async function submitAnswer(lessonId,idx){
  const text=$('#ans-'+idx).value.trim();
  if(!text){ toast('اكتب جوابك أولاً'); return; }
  try{
    const r=await api.answer(student.id,lessonId,idx,text);
    if(!r.ok){ toast(r.error||'تعذّر الإرسال'); return; }
    if(r.correct){
      toast('✅ صحيح، أحسنت!');
      const ls=await api.lessons(student.id); lessonsCache=ls;
      renderLesson(ls.find(l=>l.id===lessonId));
    } else {
      const fb=$('#fb-'+idx);
      fb.className='feedback bad';
      fb.innerHTML=`❌ <b>خطأ.</b> ارجع إلى الآية أعلاه واقرأها من جديد، الجواب فيها.${r.hint?`<div>💡 تلميح: ${esc(r.hint)}</div>`:''}
        ${r.reveal?`<div style="margin-top:6px">الجواب الصحيح: <b>${esc(r.reveal)}</b> — اكتبه بيدك الآن لتتابع.</div>`:''}
        <div class="muted">المحاولة ${r.attempts}${r.attempts>=2?' — صار بإمكانك إظهار الجواب إن أردت':''}</div>`;
      if(r.attempts>=2){
        const ls=await api.lessons(student.id); lessonsCache=ls;
        const lesson=ls.find(l=>l.id===lessonId);
        const keep=text;
        renderLesson(lesson);
        const ta=$('#ans-'+idx); if(ta) ta.value=keep;
        const fb2=$('#fb-'+idx);
        if(fb2){ fb2.className='feedback bad'; fb2.innerHTML=fb.innerHTML; }
      }
    }
  }catch(e){ toast('تعذّر الإرسال، تحقق من الإنترنت'); }
}
async function revealAnswer(lessonId,idx){
  if(!confirm('إظهار الجواب الصحيح؟ ستُحسب هذه الفقرة غير صحيحة في علامتك.')) return;
  try{
    const r=await api.reveal(student.id,lessonId,idx);
    if(!r.ok){ toast(r.error||'تعذّر الإظهار'); return; }
    toast('الجواب الصحيح: '+r.reveal);
    const ls=await api.lessons(student.id); lessonsCache=ls;
    renderLesson(ls.find(l=>l.id===lessonId));
  }catch(e){ toast('تعذّر الإظهار'); }
}

/* ---------- لوحة المشرف ---------- */
let adminTab='students';
async function viewAdmin(){
  clearInterval(pollTimer);
  if(!adminCode){
    let setupDone=true;
    try{ setupDone=(await api.status()).setup_done; }catch(e){}
    app.innerHTML = backBar('الدروس','viewHome()') + localBanner() + `
    <div class="card"><h2>${setupDone?'دخول المشرف':'إنشاء رمز المشرف'}</h2>
    <p class="muted">${setupDone?'أدخل رمزك لترى التلاميذ وإجاباتهم وتدير الدروس والمادة.':'أنت أول من يدخل: اختر رمزاً خاصاً بك (6 أحرف أو أرقام على الأقل) واحفظه عندك، به تدخل لوحتك دائماً. التلاميذ لا يحتاجون رمزاً، يدخلون بأساميهم فقط.'}</p>
    <label>رمز المشرف</label>
    <input id="codeInput" type="password" autocomplete="current-password" placeholder="••••••">
    ${setupDone?'':'<label>أعد كتابة الرمز</label><input id="codeInput2" type="password" autocomplete="new-password" placeholder="••••••">'}
    <button class="btn gold" style="width:100%" onclick="${setupDone?'adminLogin()':'adminSetup()'}">${setupDone?'دخول اللوحة':'إنشاء الرمز والدخول'}</button></div>`;
    const ci=$('#codeInput'); ci.addEventListener('keydown',e=>{if(e.key==='Enter')(setupDone?adminLogin:adminSetup)();});
    return;
  }
  await refreshAdmin(true);
}
async function adminSetup(){
  const c=$('#codeInput').value, c2=$('#codeInput2').value;
  if(c!==c2){ toast('الرمزان غير متطابقين'); return; }
  const r=await api.adminSetup(c);
  if(!r.ok){ toast(r.error); return; }
  adminCode=c; sessionStorage.setItem('tal_admin_code',c);
  toast('تم إنشاء رمز المشرف'); viewAdmin();
}
async function adminLogin(){
  const c=$('#codeInput').value;
  const r=await api.adminLogin(c);
  if(!r.ok){ toast('الرمز غير صحيح'); return; }
  adminCode=c; sessionStorage.setItem('tal_admin_code',c);
  viewAdmin();
}
function adminLogout(){ adminCode=''; sessionStorage.removeItem('tal_admin_code'); clearInterval(pollTimer); viewHome(); }

async function refreshAdmin(first){
  try{
    const r=await api.adminData(adminCode);
    if(!r.ok){ adminLogout(); toast('انتهت الجلسة، ادخل من جديد'); return; }
    const prevCount = adminDataCache ? adminDataCache.answers.length : null;
    adminDataCache=r;
    if(!first && prevCount!==null && r.answers.length>prevCount){
      const newest=r.answers[0];
      const st=r.students.find(s=>s.id===newest.student_id);
      toast('🔔 إجابة جديدة من '+(st?st.name:'تلميذ'));
    }
    renderAdmin();
    clearInterval(pollTimer);
    pollTimer=setInterval(()=>{ if(adminCode) refreshAdmin(false); },20000);
  }catch(e){ if(first) toast('تعذّر تحميل اللوحة'); }
}
function newAnswersCount(){
  const seen=localStorage.getItem('tal_admin_seen')||'';
  return adminDataCache.answers.filter(a=>String(a.updated_at)>seen).length;
}
function renderAdmin(){
  const d=adminDataCache;
  const fresh=newAnswersCount();
  const tabs=[['students','👥 التلاميذ'],['lessons','📚 الدروس'],['material','📥 إضافة مادة'],['materials','🗂 المواد']];
  let body='';
  if(adminTab==='students') body=adminStudents(d);
  if(adminTab==='lessons') body=adminLessons(d);
  if(adminTab==='material') body=adminAddMaterial();
  if(adminTab==='materials') body=adminMaterials(d);
  app.innerHTML = backBar('الدروس','viewHome()') + localBanner() + `
    <div class="row between"><h2 style="margin:0">لوحة المشرف</h2>
    <button class="btn light small" onclick="adminLogout()">قفل 🔒</button></div>
    <p class="muted">${d.students.length} تلميذاً — ${d.lessons.length} دروساً — ${d.answers.length} إجابة${fresh?` — <b style="color:#b3261e">${fresh} جديدة</b>`:''}. اللوحة تتحدث وحدها كل 20 ثانية.</p>
    <div class="tabs">${tabs.map(([k,label])=>`<button class="${adminTab===k?'on':''}" onclick="setAdminTab('${k}')">${label}${k==='students'&&fresh?`<span class="badge">${fresh}</span>`:''}</button>`).join('')}</div>`
    + body;
}
function setAdminTab(k){
  adminTab=k;
  if(k==='students') localStorage.setItem('tal_admin_seen',new Date().toISOString());
  renderAdmin();
}
function fmtDate(s){ try{ return new Date(s).toLocaleString('ar',{dateStyle:'medium',timeStyle:'short'}); }catch(e){ return s||''; } }

function adminStudents(d){
  if(!d.students.length) return '<div class="card"><p class="muted">لا تلاميذ بعد. أعطِ رابط التطبيق للأشخاص، يدخلون بأساميهم فقط وتبدأ إجاباتهم بالظهور هنا.</p></div>';
  return d.students.map(st=>{
    const my=d.answers.filter(a=>a.student_id===st.id);
    const perLesson=d.lessons.map(l=>{
      const la=my.filter(a=>a.lesson_id===l.id);
      if(!la.length) return '';
      const correct=la.filter(a=>a.is_correct).length;
      const done=la.filter(a=>a.is_correct||a.revealed).length;
      const rows=l.content.map((sec,i)=>{
        const a=la.find(x=>x.section_idx===i);
        if(!a) return `<div class="ans"><span class="tag grey">لم يجب بعد</span> ${esc(sec.question)}</div>`;
        return `<div class="ans">${a.is_correct?'<span class="tag green">صح ✓</span>':a.revealed?'<span class="tag">أُظهر له الجواب</span>':'<span class="tag red">خطأ ✗</span>'}
          <b>${esc(sec.question)}</b><br>جوابه: «${esc(a.answer_text)}»
          <span class="muted">(${a.attempts} ${a.attempts===1?'محاولة':'محاولات'} — ${fmtDate(a.updated_at)})</span>
          ${(a.history&&a.history.length>1)?'<br><span class="muted">كل محاولاته: '+a.history.map(h=>(h.correct?'✓ ':'✗ ')+'«'+esc(h.text)+'»').join(' ← ')+'</span>':''}</div>`;
      }).join('');
      return `<details><summary>${esc(l.title)} — أنجز ${done}/${l.content.length} — العلامة ${correct}/${l.content.length}</summary>${rows}</details>`;
    }).join('');
    const totalCorrect=my.filter(a=>a.is_correct).length;
    return `<div class="card">
      <div class="row between"><h3>${esc(st.name)}</h3>
      <button class="btn danger small" onclick="deleteStudent('${st.id}','${esc(st.name)}')">حذف</button></div>
      <p class="muted">دخل أول مرة: ${fmtDate(st.created_at)} — آخر نشاط: ${fmtDate(st.last_seen)} — إجابات صحيحة: ${totalCorrect}</p>
      ${perLesson||'<p class="muted">لم يجب على أي درس بعد.</p>'}</div>`;
  }).join('');
}
async function deleteStudent(id,name){
  if(!confirm('حذف التلميذ «'+name+'» وكل إجاباته؟')) return;
  await api.adminDelete(adminCode,'student',id); refreshAdmin(true);
}

function adminLessons(d){
  const list=d.lessons.map(l=>`<div class="card">
    <div class="row between"><h3>${esc(l.title)}</h3>
    <span>${l.is_sample?'<span class="tag">تجريبي</span>':''}${l.published?'<span class="tag green">منشور</span>':'<span class="tag grey">مخفي</span>'}</span></div>
    <p class="muted">${l.content.length} فقرات — ${esc(l.intro||'')}</p>
    <div class="row">
      <button class="btn light small" onclick="editLesson('${l.id}')">✏️ تحرير</button>
      <button class="btn light small" onclick="togglePublish('${l.id}')">${l.published?'إخفاء عن التلاميذ':'نشر للتلاميذ'}</button>
      <button class="btn danger small" onclick="deleteLesson('${l.id}','${esc(l.title)}')">حذف</button>
    </div></div>`).join('');
  const hasSample=d.lessons.some(l=>l.is_sample);
  return `<div class="row" style="margin-bottom:6px">
      <button class="btn gold" onclick="editLesson(null)">➕ درس جديد</button>
      <button class="btn light" onclick="importLesson()">استيراد درس (JSON)</button>
      ${hasSample?'<button class="btn danger" onclick="clearSample()">حذف البيانات التجريبية</button>':''}
    </div>` + (list||'<div class="card"><p class="muted">لا دروس بعد.</p></div>');
}
async function togglePublish(id){
  const l=adminDataCache.lessons.find(x=>x.id===id);
  await api.lessonSave(adminCode,{...l,published:!l.published});
  toast(l.published?'أُخفي الدرس':'نُشر الدرس للتلاميذ'); refreshAdmin(true);
}
async function deleteLesson(id,title){
  if(!confirm('حذف درس «'+title+'» وإجابات التلاميذ عليه؟')) return;
  await api.adminDelete(adminCode,'lesson',id); refreshAdmin(true);
}
async function clearSample(){
  if(!confirm('حذف الدرس التجريبي والتلاميذ التجريبيين وإجاباتهم؟')) return;
  await api.adminDelete(adminCode,'sample',null); toast('حُذفت البيانات التجريبية'); refreshAdmin(true);
}
function importLesson(){
  app.innerHTML = backBar('الدروس','setAdminTab(\'lessons\')') + `
  <div class="card"><h2>استيراد درس جاهز</h2>
  <p class="muted">الصق نص الدرس بصيغة JSON كما تجهّزه سما من مادتك، فيُحفظ درساً جاهزاً للنشر.</p>
  <textarea id="importText" rows="10" placeholder='{"title":"...","intro":"...","published":true,"content":[{"heading":"...","body":"...","verse":"...","ref":"...","question":"...","answers":["..."],"hint":"..."}]}'></textarea>
  <button class="btn gold" style="width:100%" onclick="doImportLesson()">استيراد وحفظ</button></div>`;
}
async function doImportLesson(){
  try{
    const l=JSON.parse($('#importText').value);
    if(!l.title||!Array.isArray(l.content)||!l.content.length) throw new Error('bad');
    const r=await api.lessonSave(adminCode,{title:l.title,intro:l.intro||'',content:l.content,published:!!l.published,is_sample:false});
    if(!r.ok){ toast(r.error); return; }
    toast('تم استيراد الدرس'); adminTab='lessons'; refreshAdmin(true);
  }catch(e){ toast('النص غير صالح، تأكد أنه JSON كامل'); }
}

/* محرر الدروس */
let editing=null;
function editLesson(id){
  clearInterval(pollTimer);
  editing = id ? JSON.parse(JSON.stringify(adminDataCache.lessons.find(l=>l.id===id)))
               : {id:null,title:'',intro:'',published:false,is_sample:false,content:[{heading:'',body:'',verse:'',ref:'',question:'',answers:[''],hint:''}]};
  renderEditor();
}
function renderEditor(){
  const secs=editing.content.map((s,i)=>`
  <div class="card">
    <div class="row between"><h3>فقرة ${i+1}</h3>
    <span class="row">
      <button class="btn light small" onclick="moveSection(${i},-1)" ${i===0?'disabled':''}>↑</button>
      <button class="btn light small" onclick="moveSection(${i},1)" ${i===editing.content.length-1?'disabled':''}>↓</button>
      <button class="btn danger small" onclick="removeSection(${i})">حذف الفقرة</button>
    </span></div>
    <label>عنوان الفقرة</label><input id="s${i}-heading" value="${esc(s.heading||'')}">
    <label>شرح قصير قبل الآية</label><textarea id="s${i}-body" rows="2">${esc(s.body||'')}</textarea>
    <label>نص الآية حرفياً (فاندايك)</label><textarea id="s${i}-verse" rows="3">${esc(s.verse||'')}</textarea>
    <label>الشاهد</label><input id="s${i}-ref" value="${esc(s.ref||'')}" placeholder="مثال: يوحنا ٣: ١٦">
    <label>السؤال (يستنتج التلميذ جوابه من الآية)</label><input id="s${i}-question" value="${esc(s.question||'')}">
    <label>الإجابات المقبولة — كل إجابة في سطر، بصيغ مختلفة</label>
    <textarea id="s${i}-answers" rows="3" placeholder="بذل ابنه الوحيد&#10;بذل ابنه">${esc((s.answers||[]).join('\n'))}</textarea>
    <label>تلميح عند الخطأ (اختياري)</label><input id="s${i}-hint" value="${esc(s.hint||'')}">
  </div>`).join('');
  app.innerHTML = backBar('دروس المشرف','adminTab=\'lessons\';refreshAdmin(true)') + `
  <div class="card"><h2>${editing.id?'تحرير درس':'درس جديد'}</h2>
    <label>عنوان الدرس</label><input id="l-title" value="${esc(editing.title)}" placeholder="مثال: الخلاص">
    <label>مقدمة الدرس</label><textarea id="l-intro" rows="2">${esc(editing.intro||'')}</textarea>
    <label class="row" style="font-size:16px;color:#182240"><input type="checkbox" id="l-published" style="width:auto;margin:0" ${editing.published?'checked':''}> منشور — يظهر للتلاميذ</label>
  </div>` + secs + `
  <div class="row" style="margin:12px 0">
    <button class="btn light" onclick="addSection()">➕ فقرة جديدة</button>
    <button class="btn gold" style="flex:1" onclick="saveLesson()">💾 حفظ الدرس</button>
  </div>`;
}
function collectEditor(){
  editing.title=$('#l-title').value.trim();
  editing.intro=$('#l-intro').value.trim();
  editing.published=$('#l-published').checked;
  editing.content=editing.content.map((s,i)=>({
    heading:$('#s'+i+'-heading').value.trim(),
    body:$('#s'+i+'-body').value.trim(),
    verse:$('#s'+i+'-verse').value.trim(),
    ref:$('#s'+i+'-ref').value.trim(),
    question:$('#s'+i+'-question').value.trim(),
    answers:$('#s'+i+'-answers').value.split('\n').map(x=>x.trim()).filter(Boolean),
    hint:$('#s'+i+'-hint').value.trim()
  }));
}
function addSection(){ collectEditor(); editing.content.push({heading:'',body:'',verse:'',ref:'',question:'',answers:[''],hint:''}); renderEditor(); }
function removeSection(i){ collectEditor(); editing.content.splice(i,1); renderEditor(); }
function moveSection(i,dir){ collectEditor(); const j=i+dir; [editing.content[i],editing.content[j]]=[editing.content[j],editing.content[i]]; renderEditor(); }
async function saveLesson(){
  collectEditor();
  if(!editing.title){ toast('اكتب عنوان الدرس'); return; }
  const bad=editing.content.findIndex(s=>!s.verse||!s.question||!s.answers.length);
  if(bad>=0){ toast('الفقرة '+(bad+1)+' ناقصة: الآية والسؤال وإجابة مقبولة على الأقل'); return; }
  const r=await api.lessonSave(adminCode,editing);
  if(!r.ok){ toast(r.error); return; }
  toast(editing.published?'حُفظ الدرس ونُشر للتلاميذ':'حُفظ الدرس مخفياً');
  adminTab='lessons'; refreshAdmin(true);
}

/* إضافة المادة ورفعها */
function adminAddMaterial(){
  return `<div class="card"><h2>إضافة مادة التلمذة</h2>
  <p class="muted">حط هنا مادتك: نسخة كتابية أو درساً نصاً، أو صورة، أو ملفاً. تُحفظ المادة مسودةً في التطبيق، و<b>سما تحوّلها إلى درس تفاعلي</b> بفقرات وآيات وأسئلة، ثم يظهر الدرس للتلاميذ هنا ليحلّوه.</p>
  <label>عنوان المادة</label><input id="m-title" placeholder="مثال: درس الخلاص">
  <label>النص (إن كانت المادة نصاً، الصقه هنا)</label>
  <textarea id="m-body" rows="8" placeholder="الصق نص الدرس مع آياته هنا…"></textarea>
  <label>أو صورة / ملف (PDF أو Word أو صورة صفحة)</label>
  <input type="file" id="m-file" accept="image/*,.pdf,.doc,.docx,.txt">
  <p class="muted">الصور تُضغط تلقائياً. الملفات حتى 3 ميغا تقريباً.</p>
  <button class="btn gold" style="width:100%" onclick="submitMaterial()">حفظ المادة مسودة</button></div>`;
}
async function fileToData(file){
  if(file.type.startsWith('image/')){
    const bmp=await createImageBitmap(file);
    const scale=Math.min(1,1400/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');
    c.width=Math.round(bmp.width*scale); c.height=Math.round(bmp.height*scale);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',0.82);
  }
  return new Promise((res,rej)=>{
    const r=new FileReader();
    r.onload=()=>res(r.result); r.onerror=rej;
    r.readAsDataURL(file);
  });
}
async function submitMaterial(){
  const title=$('#m-title').value.trim();
  const body=$('#m-body').value.trim();
  const file=$('#m-file').files[0];
  if(!title){ toast('اكتب عنوان المادة'); return; }
  if(!body&&!file){ toast('الصق النص أو اختر صورة/ملفاً'); return; }
  try{
    let file_data='',file_name='',kind='نص';
    if(file){
      file_data=await fileToData(file); file_name=file.name;
      kind=file.type.startsWith('image/')?'صورة':'ملف';
      if(body) kind='نص + '+kind;
    }
    const r=await api.materialAdd(adminCode,{title,kind,body,file_name,file_data});
    if(!r.ok){ toast(r.error); return; }
    toast('حُفظت المادة مسودة بانتظار تحويل سما');
    adminTab='materials'; refreshAdmin(true);
  }catch(e){ toast('تعذّر حفظ المادة'); }
}
function adminMaterials(d){
  if(!d.materials.length) return '<div class="card"><p class="muted">لا مواد بعد. أضف مادتك من تبويب «إضافة مادة».</p></div>';
  return d.materials.map(m=>`<div class="card">
    <div class="row between"><h3>${esc(m.title)}</h3><span class="tag">${esc(m.status||'بانتظار تحويل سما')}</span></div>
    <p class="muted">${esc(m.kind)} — ${fmtDate(m.created_at)}${m.file_name?' — '+esc(m.file_name):''}</p>
    ${m.body?`<details><summary>عرض النص</summary><p style="white-space:pre-wrap;line-height:1.9">${esc(m.body)}</p>
      <button class="btn light small" onclick="copyText(this)" data-text="${esc(m.body)}">نسخ النص</button></details>`:''}
    ${m.file_data&&m.file_data.startsWith('data:image')?`<img class="mat" src="${m.file_data}" alt="">`:''}
    <div class="row">
      ${m.file_data?`<a class="btn light small" style="text-decoration:none" href="${m.file_data}" download="${esc(m.file_name||'material')}">تنزيل الملف</a>`:''}
      <button class="btn danger small" onclick="deleteMaterial('${m.id}')">حذف</button>
    </div></div>`).join('');
}
function copyText(btn){ navigator.clipboard.writeText(btn.dataset.text).then(()=>toast('نُسخ النص')); }
async function deleteMaterial(id){
  if(!confirm('حذف هذه المادة؟')) return;
  await api.adminDelete(adminCode,'material',id); refreshAdmin(true);
}

/* ---------- البدء ---------- */
$('#adminBtn').addEventListener('click',viewAdmin);
(async function init(){
  try{
    const st=await rpc('tal_status');
    MODE='remote';
  }catch(e){
    MODE='local';
  }
  viewHome();
})();
