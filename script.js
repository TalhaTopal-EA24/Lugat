'use strict';

const STORE = { learned: 'lugat-v2-learned', saved: 'lugat-v2-saved' };
const $ = (id) => document.getElementById(id);
const state = { words: [], current: null, learned: new Set(), saved: new Set(), activeLetter: 'all', archiveLimit: 18, quiz: null, modalWord: null };
const LETTERS = ['all','A','B','C','Ç','D','E','F','G','H','I','İ','J','K','L','M','N','O','Ö','P','R','S','Ş','T','U','Ü','V','Y','Z'];
const normalize = (value) => String(value ?? '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').trim();
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const readSet = (key) => { try { return new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch { return new Set(); } };
const writeSet = (key, set) => localStorage.setItem(key, JSON.stringify([...set]));

async function init(){
  try {
    const response = await fetch('data/words.json');
    if (!response.ok) throw new Error('Sözlük dosyası okunamadı.');
    state.words = await response.json();
  } catch (error) {
    document.querySelector('main').innerHTML = `<section class="py-24 text-center"><h1 class="serif text-4xl">Sözlük verisi yüklenemedi.</h1><p class="mt-4 text-stone-500">Siteyi bir yerel sunucu üzerinden açın. Örneğin VS Code Live Server kullanabilirsiniz.</p></section>`;
    console.error(error); return;
  }
  state.learned = readSet(STORE.learned); state.saved = readSet(STORE.saved);
  $('heroCount').textContent = state.words.length;
  $('categoryFilter').innerHTML += [...new Set(state.words.map(w=>w.category))].sort((a,b)=>a.localeCompare(b,'tr')).map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join('');
  renderLetters(); renderDaily(); renderRandomCard(); renderArchive(); updateStats(); bindEvents();
}
function todayIndex(){ const d=new Date(); const key=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; let n=0; for(const c of key)n=(n*31+c.charCodeAt(0))>>>0; return n % state.words.length; }
function renderDaily(){const w=state.words[todayIndex()]; $('dailyWord').textContent=w.word;$('dailyOttoman').textContent=w.ottoman;$('dailyCategory').textContent=w.category;$('dailyMeaning').textContent=w.meaning;$('dailyOpen').onclick=()=>openDetail(w);}
function pickWord(excludeCurrent=true){let pool=state.words.filter(w=>!state.learned.has(w.word)); if(!pool.length)pool=state.words; if(excludeCurrent&&pool.length>1)pool=pool.filter(w=>w.word!==state.current?.word);return pool[Math.floor(Math.random()*pool.length)];}
function renderRandomCard(word){state.current=word||pickWord(false);const w=state.current;$('learnCard').classList.remove('is-open');$('learnCat').textContent=w.category;$('learnWord').textContent=w.word;$('learnOttoman').textContent=w.ottoman;$('answerCat').textContent=w.category;$('answerWord').textContent=w.word;$('answerMeaning').textContent=w.meaning;$('answerMeta').textContent=`${w.origin} · ${w.type}`;$('answerExample').textContent=w.example?`“${w.example}”`:'';$('answerPron').textContent=w.pronunciation?`okunuşu: ${w.pronunciation}`:'';$('cardNumber').textContent=state.words.findIndex(x=>x.word===w.word)+1;$('saveCurrent').textContent=state.saved.has(w.word)?'★ Kaydedildi':'☆ Kelimeyi kaydet';}
function updateStats(){const n=state.learned.size,s=state.saved.size,total=state.words.length;$('heroLearned').textContent=n;$('heroSaved').textContent=s;$('learnedCount').textContent=n;$('savedCount').textContent=s;$('progressText').textContent=`${n} / ${total}`;$('progressBar').style.width=`${Math.min(100,n/total*100)}%`;}
function toggleSaved(word){if(state.saved.has(word.word)){state.saved.delete(word.word);toast('Kelime kaydedilenlerden çıkarıldı.');}else{state.saved.add(word.word);toast('Kelime kişisel defterine eklendi.');}writeSet(STORE.saved,state.saved);updateStats();if(state.current?.word===word.word)$('saveCurrent').textContent=state.saved.has(word.word)?'★ Kaydedildi':'☆ Kelimeyi kaydet';if(state.modalWord?.word===word.word)$('modalSave').textContent=state.saved.has(word.word)?'★ Kaydedildi':'☆ Kelimeyi kaydet';renderSaved();}
function markLearned(){if(!state.current)return;state.learned.add(state.current.word);writeSet(STORE.learned,state.learned);updateStats();toast('Öğrenildi olarak işaretlendi.');renderRandomCard();}
function renderLetters(){ $('letterFilters').innerHTML=LETTERS.map(l=>`<button data-letter="${l}" class="letter-btn ${state.activeLetter===l?'bg-forest text-white':'bg-paper text-stone-600 hover:bg-[#e9e4d8]'} rounded-full min-w-9 px-3 py-2 text-xs">${l==='all'?'Tümü':l}</button>`).join('');$('letterFilters').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{state.activeLetter=b.dataset.letter;state.archiveLimit=18;renderLetters();renderArchive();}));}
function cardHTML(w){return `<div class="relative"><button class="card w-full h-full text-left bg-white border border-[#e4e0d5] rounded-2xl p-5" data-entry="${escapeHTML(w.word)}"><div class="flex justify-between gap-2"><span class="text-[10px] uppercase tracking-[.14em] text-moss font-bold">${escapeHTML(w.category)}</span><span class="text-[10px] text-stone-400">${escapeHTML(w.origin)}</span></div><div class="serif text-3xl mt-5">${escapeHTML(w.word)}</div><div class="arabic text-xl text-stone-400 mt-1">${escapeHTML(w.ottoman)}</div><p class="text-sm text-stone-600 leading-6 mt-4">${escapeHTML(w.meaning)}</p><div class="mt-5 pt-4 border-t border-[#eeeae1] flex justify-between text-xs"><span class="text-stone-400">${escapeHTML(w.type)}</span><span class="text-moss font-semibold">İncele ↗</span></div></button><button data-speak="${escapeHTML(w.word)}" class="absolute right-4 top-14 rounded-full border border-[#d8d3c6] bg-paper w-10 h-10 hover:bg-white" aria-label="${escapeHTML(w.word)} kelimesini dinle">🔊</button></div>`;}
function renderArchive(){const q=normalize($('searchInput').value);const cat=$('categoryFilter').value;const list=state.words.filter(w=>{const hay=normalize([w.word,w.ottoman,w.meaning,w.origin,w.type,w.category].join(' '));return(!q||hay.includes(q))&&(cat==='all'||w.category===cat)&&(state.activeLetter==='all'||w.word.toLocaleUpperCase('tr-TR').replace(/Â/g,'A').replace(/Û/g,'U').replace(/Î/g,'İ').startsWith(state.activeLetter));}).sort((a,b)=>a.word.localeCompare(b.word,'tr'));$('resultCount').textContent=list.length;$('archivePageLabel').textContent=`${Math.min(list.length,state.archiveLimit)} / ${list.length} gösteriliyor`;$('wordGrid').innerHTML=list.slice(0,state.archiveLimit).map(cardHTML).join('');$('emptyArchive').classList.toggle('hidden',list.length!==0);$('loadMore').classList.toggle('hidden',list.length<=state.archiveLimit);bindEntryButtons($('wordGrid'));}
function renderSaved(){const list=state.words.filter(w=>state.saved.has(w.word));$('savedGrid').innerHTML=list.map(cardHTML).join('');$('emptySaved').classList.toggle('hidden',list.length>0);bindEntryButtons($('savedGrid'));}
function bindEntryButtons(root){root.querySelectorAll('[data-entry]').forEach(b=>b.addEventListener('click',()=>openDetail(state.words.find(w=>w.word===b.dataset.entry))));}
function openDetail(w){if(!w)return;state.modalWord=w;$('modalCategory').textContent=w.category;$('modalWord').textContent=w.word;$('modalOttoman').textContent=w.ottoman;$('modalMeaning').textContent=w.meaning;$('modalOrigin').textContent=w.origin;$('modalType').textContent=w.type;$('modalExample').textContent=w.example?`“${w.example}”`:'';$('modalPron').textContent=w.pronunciation?`okunuşu: ${w.pronunciation}`:'';$('modalSave').textContent=state.saved.has(w.word)?'★ Kaydedildi':'☆ Kelimeyi kaydet';$('detailModal').classList.remove('hidden');$('detailModal').classList.add('flex');document.body.style.overflow='hidden';}
function closeDetail(){$('detailModal').classList.add('hidden');$('detailModal').classList.remove('flex');document.body.style.overflow='';}
let toastTimer;function toast(message){const el=$('toast');el.textContent=message;el.classList.remove('opacity-0');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.add('opacity-0'),1900);}
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.add('hidden'));const map={learn:'learnView',archive:'archiveView',quiz:'quizView',saved:'savedView'};$(map[name]).classList.remove('hidden');document.querySelectorAll('.tab[data-view]').forEach(b=>b.classList.toggle('tab-active',b.dataset.view===name));$('mobileNav').classList.add('hidden');if(name==='saved')renderSaved();$(map[name]).scrollIntoView({behavior:'smooth',block:'start'});}
function bindEvents(){
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
  $('mobileMenu').addEventListener('click',()=>$('mobileNav').classList.toggle('hidden'));
  $('revealBtn').addEventListener('click',()=>$('learnCard').classList.add('is-open'));
  $('againBtn').addEventListener('click',()=>$('learnCard').classList.remove('is-open'));
  $('learnedBtn').addEventListener('click',markLearned);
  $('nextBtn').addEventListener('click',()=>renderRandomCard());$('shuffleBtn').addEventListener('click',()=>renderRandomCard());
  $('saveCurrent').addEventListener('click',()=>state.current&&toggleSaved(state.current));
  $('searchInput').addEventListener('input',()=>{state.archiveLimit=18;renderArchive();});$('categoryFilter').addEventListener('change',()=>{state.archiveLimit=18;renderArchive();});
  $('loadMore').addEventListener('click',()=>{state.archiveLimit+=18;renderArchive();});
  $('closeModal').addEventListener('click',closeDetail);$('detailModal').addEventListener('click',e=>{if(e.target===$('detailModal'))closeDetail();});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDetail();});
  $('modalSave').addEventListener('click',()=>state.modalWord&&toggleSaved(state.modalWord));
  $('startQuiz').addEventListener('click',startQuiz);$('quizNext').addEventListener('click',nextQuestion);$('retryQuiz').addEventListener('click',startQuiz);
}
function startQuiz(){const shuffled=[...state.words].sort(()=>Math.random()-.5).slice(0,10);state.quiz={questions:shuffled,index:0,score:0,answered:false};$('quizStart').classList.add('hidden');$('quizResult').classList.add('hidden');$('quizPanel').classList.remove('hidden');renderQuestion();}
function renderQuestion(){const q=state.quiz.questions[state.quiz.index];state.quiz.answered=false;$('quizProgress').textContent=`Soru ${state.quiz.index+1} / 10`;$('quizScore').textContent=`Doğru: ${state.quiz.score}`;$('quizBar').style.width=`${(state.quiz.index+1)*10}%`;$('quizWord').textContent=q.word;$('quizOttoman').textContent=q.ottoman;$('quizFeedback').classList.add('hidden');$('quizNext').classList.add('hidden');const wrong=state.words.filter(w=>w.word!==q.word).sort(()=>Math.random()-.5).slice(0,3);const options=[q,...wrong].sort(()=>Math.random()-.5);$('quizOptions').innerHTML=options.map(o=>`<button class="quiz-option border border-[#e4e0d5] rounded-xl p-4 text-sm text-left hover:bg-paper">${escapeHTML(o.meaning)}</button>`).join('');$('quizOptions').querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>answerQuestion(b,options[i],q)));}
function answerQuestion(button,chosen,correct){if(state.quiz.answered)return;state.quiz.answered=true;const good=chosen.word===correct.word;if(good)state.quiz.score++;$('quizOptions').querySelectorAll('button').forEach(b=>{b.disabled=true;b.classList.add('opacity-70');});button.classList.remove('opacity-70');button.classList.add(good?'border-green-600':'border-red-500',good?'bg-green-50':'bg-red-50');$('quizFeedback').textContent=good?'Doğru cevap!':'Bu kez olmadı. Doğru anlam: '+correct.meaning;$('quizFeedback').className=`mt-5 rounded-xl p-4 text-sm ${good?'bg-green-50 text-green-800':'bg-red-50 text-red-800'}`;$('quizNext').textContent=state.quiz.index===9?'Sonucu gör':'Sonraki soru →';$('quizNext').classList.remove('hidden');$('quizScore').textContent=`Doğru: ${state.quiz.score}`;}
function nextQuestion(){if(state.quiz.index<9){state.quiz.index++;renderQuestion();return;}$('quizPanel').classList.add('hidden');$('quizResult').classList.remove('hidden');$('finalScore').textContent=`${state.quiz.score} / 10`;$('finalMessage').textContent=state.quiz.score>=8?'Harika! Kelimelere oldukça hâkimsin.':state.quiz.score>=5?'Güzel başlangıç. Biraz tekrar ile daha da iyi olacaksın.':'Öğrenmeye devam et; her tekrar seni ileri taşır.';}
function speak(text){
  if(!('speechSynthesis' in window)){toast('Tarayıcın sesli okumayı desteklemiyor.');return;}
  speechSynthesis.cancel();
  const found=state.words.find(w=>w.word===text);
  const u=new SpeechSynthesisUtterance(found&&found.pronunciation?found.pronunciation:text);
  u.lang='tr-TR';u.rate=0.85;speechSynthesis.speak(u);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-speak]'); if(!b)return;
  const ids={daily:'dailyWord',card:'learnWord',modal:'modalWord'};
  speak(ids[b.dataset.speak]?$(ids[b.dataset.speak]).textContent:b.dataset.speak);
});
init();
