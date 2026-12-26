const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-'),valid=d=>/^\d{4}-\d{2}-\d{2}$/.test(d);let params=new URLSearchParams(location.search),saved=[];try{saved=JSON.parse(localStorage.getItem('tdb-saved')||'[]');if(localStorage.getItem('tdb-theme')==='dark')document.body.classList.add('dark')}catch{};if($('#theme')){$('#theme').setAttribute('aria-pressed',String(document.body.classList.contains('dark')));$('#theme').onclick=()=>{document.body.classList.toggle('dark');$('#theme').setAttribute('aria-pressed',String(document.body.classList.contains('dark')));try{localStorage.setItem('tdb-theme',document.body.classList.contains('dark')?'dark':'light')}catch{}}};const desks=["AI Desk","Technology","Science & Research","Model Watch","Feature Watch","Future","The Lab","Personal Edge"],art="<svg class=\"art\" viewBox=\"0 0 640 250\" role=\"img\" aria-label=\"Editorial illustration of newspaper typesetting and printed columns\"><rect width=\"640\" height=\"250\" fill=\"#292825\"/><g transform=\"translate(25 17)\" fill=\"#e7d9bc\"><path d=\"M0 0H590V2H0ZM0 34H590V36H0ZM0 213H590V215H0Z\"/><text x=\"0\" y=\"25\" font-family=\"Georgia,serif\" font-size=\"21\" letter-spacing=\"4\">THE DAILY BRIEF</text><g opacity=\".55\"><rect x=\"0\" y=\"54\" width=\"182\" height=\"8\"/><rect x=\"0\" y=\"70\" width=\"182\" height=\"3\"/><rect x=\"0\" y=\"86\" width=\"182\" height=\"3\"/><rect x=\"0\" y=\"102\" width=\"182\" height=\"3\"/><rect x=\"0\" y=\"118\" width=\"182\" height=\"3\"/><rect x=\"0\" y=\"134\" width=\"182\" height=\"3\"/><rect x=\"0\" y=\"150\" width=\"182\" height=\"3\"/><rect x=\"0\" y=\"166\" width=\"182\" height=\"3\"/><rect x=\"0\" y=\"182\" width=\"120\" height=\"3\"/><rect x=\"202\" y=\"54\" width=\"182\" height=\"8\"/><rect x=\"202\" y=\"70\" width=\"182\" height=\"3\"/><rect x=\"202\" y=\"86\" width=\"182\" height=\"3\"/><rect x=\"202\" y=\"102\" width=\"182\" height=\"3\"/><rect x=\"202\" y=\"118\" width=\"182\" height=\"3\"/><rect x=\"202\" y=\"134\" width=\"182\" height=\"3\"/><rect x=\"202\" y=\"150\" width=\"182\" height=\"3\"/><rect x=\"202\" y=\"166\" width=\"182\" height=\"3\"/><rect x=\"202\" y=\"182\" width=\"120\" height=\"3\"/><rect x=\"404\" y=\"54\" width=\"182\" height=\"8\"/><rect x=\"404\" y=\"70\" width=\"182\" height=\"3\"/><rect x=\"404\" y=\"86\" width=\"182\" height=\"3\"/><rect x=\"404\" y=\"102\" width=\"182\" height=\"3\"/><rect x=\"404\" y=\"118\" width=\"182\" height=\"3\"/><rect x=\"404\" y=\"134\" width=\"182\" height=\"3\"/><rect x=\"404\" y=\"150\" width=\"182\" height=\"3\"/><rect x=\"404\" y=\"166\" width=\"182\" height=\"3\"/><rect x=\"404\" y=\"182\" width=\"120\" height=\"3\"/></g><path d=\"M194 51V200M396 51V200\" stroke=\"#e7d9bc\" opacity=\".45\"/></g></svg>";function persist(){try{localStorage.setItem('tdb-saved',JSON.stringify(saved))}catch{}}const link=(a,e)=>'reader.html?date='+encodeURIComponent(e.date)+'&id='+encodeURIComponent(a.id);function card(a,e){return '<article data-story="'+E(a.title+' '+a.desk+' '+a.dek)+'" data-id="'+E(a.id)+'"><div class="label">'+E(a.desk)+'</div><h3 class="headline"><a href="'+link(a,e)+'">'+E(a.title)+'</a></h3><p class="dek">'+E(a.dek)+'</p><div class="meta">'+E(a.kind)+' · '+E(a.date)+'</div></article>'}
let dispatchController=null,dispatchKey=null;
function audio(e){
const p=$('#player'),status=$('#audio-status'),play=$('#play'),pause=$('#pause'),stop=$('#stop'),rate=$('#rate');if(!p||!play||!pause||!stop||!rate)return;
const script=String(e.script||'').trim(),key=JSON.stringify([e.date,e.audio||null,script]);if(dispatchKey===key&&dispatchController)return;
if(dispatchController)dispatchController.stop();dispatchKey=key;
$('#transcript').innerHTML=(script||'No transcript supplied.').split('\n\n').map(x=>'<p>'+E(x)+'</p>').join('');
let playing=false,paused=false,session=0,utterances=[],started=false,timer=null,kind='speech'; const audioHeading=$('#podcasts h2');if(audioHeading)audioHeading.textContent='Listen to this edition';
const synth=window.speechSynthesis,Speech=window.SpeechSynthesisUtterance;
function sayStatus(t){status.textContent=t}function revealTranscript(){const details=$('#transcript')?.closest('details');if(details)details.open=true}
function controls(){play.disabled=false;play.textContent=paused?'▶ Resume':playing?'Playing…':'▶ Listen';play.disabled=playing&&!paused;pause.disabled=!playing;pause.textContent=paused?'Resume':'Pause';stop.disabled=!playing}
function clearTimer(){if(timer!==null){clearTimeout(timer);timer=null}}
function finish(message){clearTimer();playing=false;paused=false;started=false;utterances=[];controls();if(message)sayStatus(message)}
function halt(message='Stopped · tap Listen to restart'){
session++;clearTimer();if(kind==='recording'){p.pause();try{p.currentTime=0}catch{}}else if(playing||paused||synth?.speaking||synth?.pending){try{synth?.cancel()}catch{}}
finish(message)}
dispatchController={stop:()=>halt('')};
function chunks(text){let out=[],part='';const sentences=text.match(/[^.!?\n]+(?:[.!?]+|$)|[.!?]+/g)||[text];for(let sentence of sentences){sentence=sentence.trim();if(!sentence)continue;const words=sentence.split(/\s+/);for(let w of words){if(part.length+w.length>175&&part){out.push(part);part=''}part+=(part?' ':'')+w}}if(part)out.push(part);return out}
function prepareSpeech(message){kind='speech';p.hidden=true;p.removeAttribute('src');p.load();p.onplay=p.onpause=p.onended=p.onerror=null;play.disabled=!script||!synth||!Speech;pause.disabled=true;stop.disabled=true;play.textContent='▶ Listen';pause.textContent='Pause';if(!script)sayStatus('No audio or transcript is available for this edition.');else if(!synth||!Speech){sayStatus('This browser cannot play device narration. Read the transcript below.');revealTranscript();}else sayStatus(message||'Device narration of this edition · tap Listen to start (not a recorded podcast).');}
function speechPlay(){
if(!script||!synth||!Speech){sayStatus('Narration is unavailable. Read the transcript below.');revealTranscript();return}
if(paused){try{synth.resume();paused=false;controls();sayStatus('Playing device narration')}catch{halt('Could not resume. Tap Listen to try again.')}return}
if(playing)return;
const id=++session;playing=true;paused=false;started=false;controls();sayStatus('Starting device narration…');
try{
const parts=chunks(script),speed=Number(rate.value)||1;utterances=parts.map(text=>{let u=new Speech(text);u.lang='en-GB';u.rate=speed;return u});
if(!utterances.length){finish('No transcript available');return}
let count=0;
for(let u of utterances){
u.onstart=()=>{if(id!==session)return;started=true;clearTimer();sayStatus('Playing device narration · '+Math.min(count+1,utterances.length)+' / '+utterances.length);};
u.onend=()=>{if(id!==session)return;count++;if(count===utterances.length)finish('Bulletin finished · tap Listen to replay');};
u.onerror=ev=>{if(id!==session)return;session++;try{synth.cancel()}catch{}finish('Device narration is unavailable on this browser. You can retry Listen, or read the transcript below.');revealTranscript();};
}
timer=setTimeout(()=>{if(id===session&&!started&&!paused){halt('Your device did not start narration. Try Listen again or read the transcript below.');revealTranscript()}},7000);
// Keep references to all utterances and enqueue inside the direct tap.
// Avoid cancel() immediately before speak() and asynchronous voice discovery.
if(synth.paused)synth.resume();
for(let u of utterances){if(id!==session)break;synth.speak(u)}
}catch(err){halt('Unable to start narration. Tap Listen to retry or read the transcript below.');revealTranscript()}
}
function recordedPlay(){if(paused||!playing){p.play().catch(()=>{halt('Recording could not start. Tap Listen to retry.');});}}
play.onclick=()=>kind==='recording'?recordedPlay():speechPlay();
pause.onclick=()=>{if(!playing)return;if(kind==='recording'){if(paused)recordedPlay();else p.pause();return}try{if(paused){synth.resume();paused=false;sayStatus('Playing device narration')}else{synth.pause();paused=true;sayStatus('Paused')}controls()}catch{halt('Playback interrupted. Tap Listen again.')}};
stop.onclick=()=>halt();
rate.onchange=()=>{if(kind==='recording')p.playbackRate=Number(rate.value)||1;else if(playing)sayStatus('Speed change applies the next time you start playback.');};
if(e.audio&&/^(https:\/\/|audio\/)/.test(e.audio)){
kind='recording';p.hidden=false;p.preload='none';p.src=e.audio;p.playbackRate=Number(rate.value)||1;
p.onplay=()=>{playing=true;paused=false;controls();sayStatus('Playing recorded bulletin')};p.onpause=()=>{if(!playing)return;paused=true;controls();sayStatus('Paused')};p.onended=()=>finish('Bulletin finished · tap Listen to replay');p.onerror=()=>{halt('');prepareSpeech('Recording unavailable · tap Listen for device narration')};
controls();sayStatus('Recorded bulletin · tap Listen to start');
}else prepareSpeech();
}
// Reading state is stored only on this device, by edition and story.
const progressKey='tdb-reading-v1';let reading={};try{reading=JSON.parse(localStorage.getItem(progressKey)||'{}')||{}}catch{}
const saveReading=()=>{try{localStorage.setItem(progressKey,JSON.stringify(reading))}catch{}};
function readState(date){return reading[date]||(reading[date]={read:[],last:null})}
function editionProgress(e){const n=$('#reading-progress');if(!n)return;try{reading=JSON.parse(localStorage.getItem(progressKey)||'{}')||{}}catch{}const p=readState(e.date),ids=new Set(e.articles.map(x=>x.id)),count=(p.read||[]).filter(x=>ids.has(x)).length;
n.innerHTML='<span><strong>'+count+' / '+e.articles.length+'</strong> stories read on this device</span>'+(p.last&&ids.has(p.last.id)&&!p.read.includes(p.last.id)?'<a href="'+link({id:p.last.id},e)+'&amp;continue=1">Continue reading →</a>':'');}
let readingTimer=null,readingBound=false,readerRestored=false;
function readerProgress(e,a){const p=readState(e.date),btn=$('#mark-read');if(!btn)return;const updateButton=()=>{let yes=p.read.includes(a.id);btn.textContent=yes?'✓ Read · mark unread':'Mark as read';btn.setAttribute('aria-pressed',String(yes))};updateButton();btn.onclick=()=>{p.read=p.read.includes(a.id)?p.read.filter(x=>x!==a.id):[...p.read,a.id];saveReading();updateButton()};
if(!readerRestored){readerRestored=true;const y=params.get('continue')==='1'&&p.last?.id===a.id?Number(p.last.y)||0:0;if(y>0)requestAnimationFrame(()=>window.scrollTo(0,y))}
function record(){if(currentEdition?.date!==e.date)return;p.last={id:a.id,y:Math.max(0,Math.round(window.scrollY))};saveReading()}
if(!readingBound){readingBound=true;window.addEventListener('scroll',()=>{clearTimeout(readingTimer);readingTimer=setTimeout(record,180)},{passive:true});window.addEventListener('pagehide',record)}
if(!p.last||p.last.id!==a.id){p.last={id:a.id,y:0};saveReading()}}
const cacheKey='tdb-offline-v4:';function stored(key){try{return JSON.parse(localStorage.getItem(cacheKey+key)||'null')}catch{return null}}function store(key,data){try{localStorage.setItem(cacheKey+key,JSON.stringify(data))}catch{}}const issuePath=d=>'editions/'+d+'.json';let currentEdition=null;async function fetchJSON(path){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);try{const url=new URL(path,location.href);url.searchParams.set('_fresh',Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8));const response=await fetch(url.href,{cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('Edition unavailable ('+response.status+')');const data=await response.json();if(path==='editions.json'){if(!valid(data.latest)||!Array.isArray(data.editions)||!data.editions.some(e=>e?.date===data.latest))throw Error('Invalid edition index')}else{if(data.date!==path.slice(9,-5)||!Array.isArray(data.articles)||!data.articles.length)throw Error('Invalid edition data');store(path,data)}return data}finally{clearTimeout(timer)}}function render(e,list,keepStatic=false){currentEdition=e;let date=e.date;if($('#reader-content')){let a=e.articles.find(x=>x.id===params.get('id'));if(!a){$('#reader-content').innerHTML='<h1>Article unavailable</h1><p>This article is not in the selected edition. Return to the newspaper and choose another story.</p>';configureBack(date);return}configureBack(date);document.title=a.title+' | The Daily Brief';let key=date+'/'+a.id;$('#reader-content').innerHTML='<div class="label" style="margin-top:24px">'+E(a.desk)+' · '+E(a.kind)+'</div><h1>'+E(a.title)+'</h1><p class="dek">'+E(a.dek)+'</p><p class="meta">'+E(a.date)+' · The Daily Brief</p><button id="bookmark" class="small">'+(saved.includes(key)?'Remove bookmark':'Save article')+'</button><button id="mark-read" class="small mark-read" type="button">Mark as read</button><div class="body">'+a.body.map(x=>'<p>'+E(x)+'</p>').join('')+'</div><div class="sources"><div class="label">Original sources</div>'+(Array.isArray(a.sources)?a.sources:[]).filter(x=>Array.isArray(x)&&/^https?:\/\//.test(x[1])).map(([n,u])=>'<a href="'+E(u)+'" target="_blank" rel="noopener noreferrer">'+E(n)+' <span aria-hidden="true">↗</span></a>').join('')+(!a.sources?.length?'<p>Original editorial guidance.</p>':'')+'</div>';$('#bookmark').onclick=()=>{saved=saved.includes(key)?saved.filter(x=>x!==key):[...saved,key];persist();$('#bookmark').textContent=saved.includes(key)?'Remove bookmark':'Save article'};readerProgress(e,a);return}$('#issue-date').textContent=e.label+' · No. '+e.number;editionProgress(e);let a=e.articles[0],rest=e.articles.slice(1);if(a&&!keepStatic)$('.hero').innerHTML='<div><div class="label">The Big Story · '+E(a.kind)+'</div><h2><a href="'+link(a,e)+'">'+E(a.title)+'</a></h2><p class="dek">'+E(a.dek)+'</p>'+art+'<a href="'+link(a,e)+'">Read the full story →</a></div><div>'+rest.slice(0,2).map(x=>card(x,e)).join('')+'</div><div class="wire"><div class="label">The News Wire</div>'+rest.slice(2,7).map(x=>'<article><div class="meta">'+E(x.desk)+'</div><h3><a href="'+link(x,e)+'">'+E(x.title)+'</a></h3></article>').join('')+'</div>';if(!keepStatic)$('#stories').innerHTML=desks.map(d=>'<section id="'+slug(d)+'"><h2 class="section-title">'+E(d)+'</h2><div class="grid">'+(e.articles.filter(x=>x.desk===d).map(x=>card(x,e)).join('')||'<p class="note">No material update verified.</p>')+'</div></section>').join('');if(list)$('#issues').innerHTML=list.editions.filter(x=>valid(x.date)).map(x=>'<a href="?date='+E(x.date)+'">'+E(x.label)+' · No. '+E(x.number)+'</a>').join('');let only=$('#saved').textContent==='Show all stories';function filter(){let term=$('#search').value.toLowerCase();let visible=0;document.querySelectorAll('#stories article').forEach(el=>{el.hidden=!el.dataset.story.toLowerCase().includes(term)||(only&&!saved.includes(date+'/'+el.dataset.id));if(!el.hidden)visible++});const hint=$('#filter-status');if(hint)hint.textContent=term||only?(visible?visible+' matching '+(visible===1?'story':'stories'):'No stories match this filter. Clear the search or choose Show all stories.'):' ';$('#saved').setAttribute('aria-pressed',String(only))}$('#search').oninput=filter;$('#saved').onclick=()=>{only=!only;$('#saved').textContent=only?'Show all stories':'Saved stories';filter()};filter();if(!keepStatic||!window.tdbAudioReady){audio(e);window.tdbAudioReady=true}}let checking=null,firstLoad=true;const isReader=!!$('#reader-content');
const returnPrefix='tdb-return-v5:';
const frontURL=()=>new URL('./',location.href);
function getRecord(token){if(!token||!/^[-a-z0-9]{1,80}$/.test(token))return null;try{return JSON.parse(sessionStorage.getItem(returnPrefix+token)||'null')}catch{return null}}
function safeFront(href){try{const u=new URL(href,location.href),base=frontURL();return u.origin===base.origin&&(u.pathname===base.pathname||u.pathname===base.pathname+'index.html')?u:null}catch{return null}}
function articleLinks(date,id){return Array.from(document.querySelectorAll('a[href]')).filter(a=>{try{let u=new URL(a.href,location.href);return u.origin===location.origin&&u.pathname===frontURL().pathname+'reader.html'&&u.searchParams.get('date')===date&&u.searchParams.get('id')===id}catch{return false}})}
function readReturn(){if(isReader)return null;let token=params.get('resume'),record=token?getRecord(token):history.state?.tdbReturn;if(record&&safeFront(record.origin))return record;if(token&&/^[-a-z0-9]{1,80}$/.test(token)){let y=Number(params.get('returnY'));if(Number.isFinite(y)&&y>=0)return {token,y,origin:location.href,date:params.get('date'),id:null,index:0,offset:0,search:'',savedOnly:false}}return null}
function applyReturnControls(record){if(!record||isReader)return;try{saved=JSON.parse(localStorage.getItem('tdb-saved')||'[]')}catch{}const search=$('#search'),button=$('#saved');if(search)search.value=record.search||'';if(button)button.textContent=record.savedOnly?'Show all stories':'Saved stories'}
function restoreReturn(record){if(!record||isReader)return;let y=Number(record.y)||0;if(record.id&&currentEdition?.date===record.date){let anchor=articleLinks(record.date,record.id)[record.index];if(anchor&&anchor.getClientRects().length)y=window.scrollY+anchor.getBoundingClientRect().top-Number(record.offset||0)}window.scrollTo(0,Math.max(0,y));try{const state={...(history.state||{})};delete state.tdbReturn;let u=new URL(location.href);u.searchParams.delete('resume');u.searchParams.delete('returnY');history.replaceState(state,'',u.href)}catch{}params=new URLSearchParams(location.search);try{sessionStorage.removeItem(returnPrefix+record.token)}catch{}}
function configureBack(date){const back=$('#back');if(!back)return;const token=params.get('from'),record=getRecord(token);let origin=record&&safeFront(record.origin);let fallback=origin?new URL(origin.href):frontURL();if(!origin&&valid(date||'')&&params.get('fromLatest')!=='1')fallback.searchParams.set('date',date);if(token&&/^[-a-z0-9]{1,80}$/.test(token)){fallback.searchParams.set('resume',token);fallback.searchParams.set('returnY',String(Math.max(0,Number(record?.y??params.get('y'))||0)))}back.href=fallback.href;back.textContent='← Back to newspaper';back.onclick=event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;let previous=safeFront(document.referrer);if(record&&origin&&previous&&previous.pathname===origin.pathname&&previous.search===origin.search&&history.length>1){event.preventDefault();history.back()}}}
function setupReturnNavigation(){if(isReader){configureBack(params.get('date'));return}if(readReturn())try{history.scrollRestoration='manual'}catch{}document.addEventListener('click',event=>{if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const a=event.target.closest?.('a[href]');if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;let u;try{u=new URL(a.href,location.href)}catch{return}const date=u.searchParams.get('date'),id=u.searchParams.get('id');if(u.origin!==location.origin||u.pathname!==frontURL().pathname+'reader.html'||!valid(date||'')||!id)return;const token=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),record={token,origin:location.href,date,id,index:articleLinks(date,id).indexOf(a),offset:a.getBoundingClientRect().top,y:window.scrollY,search:$('#search')?.value||'',savedOnly:$('#saved')?.textContent==='Show all stories'};try{sessionStorage.setItem(returnPrefix+token,JSON.stringify(record))}catch{}try{history.scrollRestoration='manual';history.replaceState({...history.state,tdbReturn:record},'',location.href)}catch{}u.searchParams.set('from',token);u.searchParams.set('y',String(Math.round(record.y)));if(!valid(params.get('date')||''))u.searchParams.set('fromLatest','1');event.preventDefault();location.assign(u.href)})}
function status(message){const n=$('#freshness');if(n)n.textContent=message}
function reveal(){document.documentElement.classList.remove('tdb-checking')}
function archiveLinks(list){if($('#issues')&&list)$('#issues').innerHTML=list.editions.filter(x=>valid(x.date)).map(x=>'<a href="?date='+E(x.date)+'">'+E(x.label)+' · No. '+E(x.number)+'</a>').join('')}
const londonDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).reduce((o,p)=>(o[p.type]=p.value,o),{});function localDate(){const d=londonDay();return d.year+'-'+d.month+'-'+d.day}
const checkedAt=()=>new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/London'})+' UK time';
const shellReturnKey='tdb-shell-refresh-position-v7';let lastCheck=0,lastWorkerCheck=0,registration=null,workerUpdating=null,reloading=false;
function preserveShellPosition(){try{sessionStorage.setItem(shellReturnKey,JSON.stringify({url:location.pathname+location.search+location.hash,y:window.scrollY,search:$('#search')?.value||'',savedOnly:$('#saved')?.textContent==='Show all stories'}))}catch{}}
function readShellPosition(){try{const r=JSON.parse(sessionStorage.getItem(shellReturnKey)||'null');if(r&&r.url===location.pathname+location.search+location.hash)return r}catch{}return null}
function clearShellPosition(){try{sessionStorage.removeItem(shellReturnKey)}catch{}}
function refreshControl(active){const b=$('#refresh');if(b){b.disabled=active;b.setAttribute('aria-busy',String(active));b.textContent=active?'Checking…':'Refresh'}}
function setPageStatus(list,e,explicitDate){if(isReader){status('Article checked online · '+checkedAt());return}if(explicitDate){status('Archive edition · checked online '+checkedAt());return}if(list.latest<localDate()){status('Latest published: '+e.label+' · No. '+e.number+' · today’s edition not yet published. Checked '+checkedAt());return}status('Latest published: '+e.label+' · No. '+e.number+' · checked '+checkedAt())}
async function refreshEdition(){
const returnRecord=readReturn(),shellRecord=firstLoad?readShellPosition():null;applyReturnControls(returnRecord||shellRecord);
const requested=params.get('date'),date=valid(requested||'')?requested:null;
const previousList=stored('editions.json');let list=null,target=date;
 // Start the known-date fetch immediately; the archive list is independent.
 const parallelEdition=target?fetchJSON(issuePath(target)):null;
 if(parallelEdition)parallelEdition.catch(()=>{});
 // A checked copy is available synchronously from the same device. Open the
 // article at once and still check for corrections in the background.
 const cachedTarget=target||previousList?.latest;
 const initialCache=valid(cachedTarget||'')?stored(issuePath(cachedTarget)):null;
 if(firstLoad&&initialCache&&!currentEdition){try{render(initialCache,previousList,false);reveal();if(returnRecord){applyReturnControls(returnRecord);$('#search')?.oninput?.();window.scrollTo(0,Math.max(0,Number(returnRecord.y)||0))}else if(shellRecord)window.scrollTo(0,Math.max(0,Number(shellRecord.y)||0))}catch{currentEdition=null}}
status(currentEdition?'Checking for updates · showing saved edition '+currentEdition.label:'Checking for the latest edition…');if(firstLoad&&!isReader&&!currentEdition)document.documentElement.classList.add('tdb-checking');
try{
 if(!isReader||!target){try{list=await fetchJSON('editions.json');target=target||list.latest}catch(err){if(!target)throw err;list=previousList}}
 if(!valid(target||''))throw Error('Invalid edition');
 const edition=parallelEdition?await parallelEdition:await fetchJSON(issuePath(target));
 if(!currentEdition||JSON.stringify(currentEdition)!==JSON.stringify(edition))render(edition,list,false);else if(!isReader){archiveLinks(list);editionProgress(edition)}
 if(list)store('editions.json',list);
 setPageStatus(list||{latest:target},edition,date)
}catch(error){
 const tryCached=d=>valid(d||'')?stored(issuePath(d)):null;
 // Never replace a requested article or archive edition with another date.
 let fallback=tryCached(target);
 if(!fallback&&!date&&!isReader){fallback=tryCached(previousList?.latest);if(!fallback)for(const x of previousList?.editions||[]){fallback=tryCached(x.date);if(fallback)break}}
 if(fallback){if(!currentEdition||JSON.stringify(currentEdition)!==JSON.stringify(fallback))render(fallback,previousList||list,false);status('Offline copy · '+fallback.label+' · latest could not be checked')}
 else if(currentEdition){status('Connection unavailable · showing last checked edition')}
 else if(isReader){$('#reader-content').innerHTML='<p>The article could not be retrieved. Reconnect and tap Refresh to try again.</p><a href="./">Return to front page</a>';status('Connection unavailable')}
 else{status('Connection unavailable · showing the original launch edition, not necessarily the latest');$('#audio-status').textContent='Online edition unavailable; audio may be unavailable.'}
}finally{
 firstLoad=false;lastCheck=Date.now();reveal();
 if(returnRecord){applyReturnControls(returnRecord);$('#search')?.oninput?.();restoreReturn(returnRecord);clearShellPosition()}
 else if(shellRecord){applyReturnControls(shellRecord);$('#search')?.oninput?.();window.scrollTo(0,Math.max(0,Number(shellRecord.y)||0));clearShellPosition()}
}
}
function updateWorker(force=false){
 if(!registration||workerUpdating||(!force&&Date.now()-lastWorkerCheck<300000))return workerUpdating;
 lastWorkerCheck=Date.now();workerUpdating=registration.update().catch(()=>{}).finally(()=>workerUpdating=null);return workerUpdating;
}
function refresh({manual=false}={}){
 if(manual)updateWorker(true);if(checking)return checking;
 refreshControl(true);checking=refreshEdition().finally(()=>{checking=null;refreshControl(false)});return checking;
}
const foreground=()=>{if(document.visibilityState==='visible'){if(!isReader&&currentEdition)editionProgress(currentEdition);updateWorker();refresh()}};
setupReturnNavigation();
const mobileSections=$('#mobile-sections');if(mobileSections)mobileSections.addEventListener('click',event=>{
 const a=event.target.closest?.('a[href^="#"]');if(!a||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const target=document.getElementById(a.getAttribute('href').slice(1));if(!target)return;
 mobileSections.open=false;target.tabIndex=-1;setTimeout(()=>target.focus({preventScroll:true}),0);
});if($('#refresh'))$('#refresh').addEventListener('click',()=>refresh({manual:true}));
refresh();document.addEventListener('visibilitychange',foreground);window.addEventListener('pageshow',e=>{if(e.persisted)foreground()});
window.addEventListener('focus',()=>{if(document.visibilityState==='visible'&&Date.now()-lastCheck>3000)foreground()});window.addEventListener('online',foreground);
// iOS standalone apps may be suspended without a normal navigation; a foreground
// timer catches a missed resume event without network polling while hidden.
setInterval(()=>{if(document.visibilityState==='visible'&&Date.now()-lastCheck>=60000)foreground()},60000);
if('serviceWorker'in navigator&&location.protocol==='https:'){
 let previous=navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
 const next=navigator.serviceWorker.controller;
 if(previous&&next&&next!==previous&&!reloading){reloading=true;preserveShellPosition();location.reload()}previous=next
 });
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{registration=r;updateWorker(true)}).catch(()=>{})
}
