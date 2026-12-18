
'use strict';
// Dữ liệu bài học và hồ sơ cục bộ
const {esc:e,store:S,imgHtml,shuffle}=EB,$=s=>document.querySelector(s),main=$('main');
const demo=new URLSearchParams(location.search).get('preview')==='1';
if(demo)document.getElementById("oldSite").href="classic.html?preview=1";
const draft=(demo||S.get('eb_use_draft',false))&&S.get('eb_draft',null);
const topics=(draft||LESSONS).topics.filter(t=>t.words.some(w=>w.en.trim()&&w.vi.trim())).map(t=>({...t,words:t.words.filter(w=>w.en.trim()&&w.vi.trim())}));
const cards=topics.flatMap((t,i)=>t.words.map((w,j)=>({...w,t:i,j,id:JSON.stringify([t.id,w.en])})));
const batches=topics.flatMap((t,i)=>Array.from({length:Math.ceil(t.words.length/5)},(_,n)=>cards.filter(w=>w.t===i&&Math.floor(w.j/5)===n)));
const active=demo?'_demo':S.get('eb_active_v2',''),key='eb_learn_v2'+active;
const profile=S.get('eb_profile'+active,{} )||{},legacy=S.get('eb_progress_v1'+active,{}),wrong=S.get('eb_wrong_v1'+active,{});
const state=S.get(key,{memory:{},days:{},xp:0,listens:0,done:[],batch:0,step:0,i:0,marks:{},errors:[],log:[]});
if(!batches[state.batch]||state.i>=batches[state.batch].length){state.batch=state.step=state.i=0;state.errors=[];state.marks={}}
const mem=w=>state.memory[w.id]??={};
for(const w of cards)if(wrong[topics[w.t].id]?.includes(w.en)&&!mem(w).due)Object.assign(mem(w),{due:1,miss:1});
const day=(back=0)=>{let d=new Date();d.setDate(d.getDate()-back);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const mastered=w=>mem(w).level>=2&&mem(w).checked, count=()=>cards.filter(mastered).length;
const due=()=>cards.filter(w=>mem(w).due<=Date.now()).sort((a,b)=>(mem(b).miss||0)-(mem(a).miss||0)||mem(a).due-mem(b).due);
function streak(){let n=0,k=state.days[day()]?0:1;while(state.days[day(n+k)])n++;return n}
function save(){if(!S.set(key,state))notice('Máy chặn lưu hoặc đã đầy. Hãy giữ trang này mở.')}
function notice(s=''){$('#notice').textContent=[draft?'Đang dùng bản nháp': '',navigator.onLine?'':'Ngoại tuyến · Giọng đọc có thể không khả dụng',s].filter(Boolean).join(' · ')}
onoffline=ononline=()=>notice();
const periods=[10,1440,4320,10080,20160,43200];
function mark(w,ok,practice=true){
 const m=mem(w),now=Date.now();
 if(ok&&practice){
   if(!m.due||m.due<=now||!m.checked&&!m.miss&&!m.problem){
     m.level=Math.min(5,(m.level||0)+1);m.due=now+60000*periods[m.level];
   }
   m.checked=true;if(m.level>0)m.problem=false;
 }else if(!ok){
   m.level=0;m.due=now+600000;m.problem=true;if(practice)m.miss=(m.miss||0)+1;
 }else if(!m.due)m.due=now+600000;
 if(ok&&practice){state.xp+=5;const d=state.days[day()]??=[];if(!d.includes(w.id))d.push(w.id)}
 save()
}
// Giao diện chung
const btn=(a,label,c='')=>`<button type="button" class="${c}" data-a="${e(a)}">${label}</button>`;
const tile=(a,icon,label,note='')=>btn(a,`<i>${icon}</i><span class="grow">${label}<small>${note}</small></span>`,'tile');
const bar=(v,max=100)=>`<progress aria-label="Tiến độ" max="${max}" value="${v}"></progress>`;
const mascot=`<svg viewBox="0 0 340 236" aria-hidden="true">
<circle cx="177" cy="158" r="141" fill="#ffffff72"/><circle cx="270" cy="57" r="28" fill="#ffcf52"/>
<path fill="#75d8bc" d="M0 236Q65 158 173 212Q275 151 340 236"/>
<g fill="#fff"><path d="M16 93q0-17 17-17a25 25 0 0 1 49 5q16 0 16 12Z"/><path d="M231 87q0-12 19-13a20 20 0 0 1 39-1q21-5 23 14Z"/></g>
<g fill="#183951"><ellipse cx="169" cy="153" rx="76" ry="85"/><circle cx="169" cy="108" r="66"/></g>
<ellipse cx="169" cy="165" rx="61" ry="70" fill="white"/>
<g fill="white"><circle cx="143" cy="115" r="36"/><circle cx="195" cy="115" r="36"/></g>
<g fill="#123047"><ellipse cx="141" cy="111" rx="7" ry="10"/><ellipse cx="197" cy="111" rx="7" ry="10"/></g>
<path d="M155 125Q169 111 183 125Q169 145 155 125" fill="#ffab31"/>
<path d="M99 113C90 12 247 10 239 113" stroke="#008e82" stroke-width="13" fill="none"/>
<g fill="#0cb19a" stroke="#06766e" stroke-width="5"><rect x="86" y="92" width="28" height="50" rx="14"/><rect x="224" y="92" width="28" height="50" rx="14"/></g>
<path fill="#fff" stroke="#5594fc" stroke-width="5" d="M96 150l73 16 73-16-8 61H103Z"/>
<path fill="#2563eb" d="M89 154l80 17 80-17-12 67-68 14-68-14Z"/><path stroke="#163b91" stroke-width="4" d="M169 172v61"/>
<g fill="#183951"><ellipse cx="100" cy="184" rx="18" ry="24"/><ellipse cx="238" cy="184" rx="18" ry="24"/></g>
<path fill="#ffb629" d="M66 114l5 12 12 5-12 5-5 13-5-13-12-5 12-5Z"/><path stroke="#0d9488" stroke-width="5" fill="none" d="M274 145v-27l22-6v25"/><g fill="#0d9488"><ellipse cx="268" cy="145" rx="9" ry="6"/><ellipse cx="290" cy="137" rx="9" ry="6"/></g></svg>`;
const tabs=[['home','Trang chủ','M3 10L12 3L21 10V21H15V14H9V21H3Z'],['map','Bài học','M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21'],['review','Ôn tập','M4 10a8 8 0 1 1 1 7M4 4V10H10'],['stats','Thành tích','M7 4H17V11a5 5 0 0 1-10 0ZM7 6H3Q3 13 7 13M17 6H21Q21 13 17 13M12 16V21M8 21H16'],['me','Cá nhân','M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21a8 7 0 1 1 16 0']];
let screen,rec,url,token=0,timer,session,question,game,voice=S.get('eb_accent',SITE_CONFIG.defaultAccent),slow=S.get('eb_rate',false);
function show(page,html){
 cleanup();screen=page;notice();
 $('nav').innerHTML=tabs.map(([k,l,d])=>btn(k,`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="${d}"/></svg>${l}`,page===k?'on':'')).join('');
 $('#me').textContent=profile.name?.slice(0,1).toUpperCase()||'👤';$('#me').ariaLabel='Cá nhân';
 main.innerHTML=html;main.focus({preventScroll:true});scrollTo(0,0)
}
const batch=()=>batches[state.batch]||batches[0],current=()=>batch()[state.i]||batch()[0];
const label=b=>`${e(topics[b[0].t].vi)} · ${b[0].j+1}–${b.at(-1).j+1}`;
function stats(){
 return `<div class="stats">${[['🔥',streak(),'Ngày liên tiếp'],['⚡',state.xp,'Điểm XP'],['📘',count(),'Từ đã thuộc'],['🏅',state.done.length,'Lượt hoàn tất']].map(([i,n,s])=>`<div>${i} <b>${n}</b><small>${s}</small></div>`).join('')}</div>`
}
const steps=['Khám phá','Ghi nhớ','Luyện nghe','Luyện nói','Thực hành','Củng cố'];
function path(){
 return topics.map((t,i)=>{
 const bs=batches.filter(b=>b[0].t===i),n=bs.filter(b=>state.done.includes(b[0].id)).length;
 return btn('topic:'+i,`<i>${e(t.icon)}</i><span class="grow"><small>Chặng ${i+1} · ${e(t.level)} ${n===bs.length?'✓ Hoàn tất':''}</small><strong>${e(t.title)} · ${e(t.vi)}</strong>${bar(n,bs.length)}<small>${n}/${bs.length} lượt · ${legacy[t.id]?.seen?.length||0} từ đã xem ở bản cơ bản</small></span>›`,'tile')
 }).join('')
}
function home(){
 if(!demo&&S.get('eb_active_v2','')!==active)return location.reload();
 if(!cards.length)return show('home','<p>Chưa có từ hợp lệ. Cô hãy thêm từ và nghĩa trong trang giáo viên.</p>');
 const n=state.days[day()]?.length||0,started=!!(state.step||state.i||state.done.length),b=batch();
 show('home',`<div class="stack"><section class="hero">${mascot}<span class="tag">✦ ${label(b)}</span><h1>Chào ${e(profile.name?.split(' ').at(-1)||'em')}!</h1><p>${started?`Cùng Mây học tiếp nhé!<br>Bước ${state.step+1} · ${steps[state.step]}`:`Cùng Mây khám phá ${b.length} từ tiếng Anh hôm nay nhé!`}</p>${btn('resume',started?'▶ Tiếp tục học':'▶ Bắt đầu học','primary')}</section>${stats()}
 <div class="split"><section class="stack"><div class="row spread"><h2>Góc luyện tập</h2>${btn('games','Trò chơi →','soft')}</div><div class="grid shortcuts">${tile('map','📚','Học bài mới')}${tile('review','🧠','Ôn hôm nay',due().length+' từ đến hạn')}${tile('listen','🎧','Luyện nghe')}${tile('speak','🎙️','Luyện phát âm')}${tile('race','⏱️','Thử thách 60 giây')}${tile('fav','💛','Từ yêu thích')}</div>
 <div class="goal"><b>🎯 Mục tiêu hôm nay · ${n}/5</b>${bar(Math.min(n,5),5)}${n>=5?'Em đã đạt mục tiêu hôm nay!':'Trả lời đúng 5 từ khác nhau.'}</div></section><section class="stack"><h2>Lộ trình của em</h2>${path()}</section></div></div>`)
}
function panel(page,title,html){show(page,`<div class="lesson stack"><h1>${title}</h1>${html}</div>`)}
function classic(i,part){return 'classic.html'+(demo?'?preview=1':'')+'#/t/'+encodeURIComponent(topics[i].id)+'/'+part}
function topic(i){
 const t=topics[i];
 panel('map',e(t.icon+' '+t.vi),batches.map((b,k)=>b[0].t!==i?'':tile('start:'+k,state.done.includes(b[0].id)?'✅':'📘',label(b),'6 bước · 5–10 phút')).join('')+`<h2>Bài gốc của cô</h2><div class="row">${[['vocab','Thẻ từ'],['pron','Đọc nhại'],['listen','Nghe hiểu'],['quiz','Kiểm tra']].map(([k,l])=>`<a class="btn" href="${e(classic(i,k))}">${l}</a>`).join('')}</div>`)
}


// Nghe mẫu và thu âm tạm thời
function cleanup(){
 token++;EB.stop();if(rec){if(rec.state==='recording')rec.stop();rec.stream.getTracks().forEach(t=>t.stop());rec=null}
 if(url)URL.revokeObjectURL(url);url=null;clearInterval(timer)
}
function say(text,rate=slow ? .65 : .92){
 if(!text)return notice('Chưa có câu mẫu cho từ này.');
 EB.stop();
 if(!EB.supportsSpeech||!EB.hasAccent(voice)&&!speechSynthesis.getVoices().some(v=>/^en/i.test(v.lang)))return notice('Chưa có giọng tiếng Anh. Hãy bật giọng Anh trên máy hoặc dùng gợi ý chữ.');
 notice(EB.hasAccent(voice)?'':'Máy đang dùng giọng tiếng Anh khác.');
 const u=new SpeechSynthesisUtterance(text);u.lang=voice;u.rate=rate;
 u.voice=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-')===voice)||speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang));
 u.onerror=x=>{if(!['interrupted','canceled'].includes(x.error))notice('Không phát được âm thanh. Hãy thử giọng khác hoặc xem chữ.')};speechSynthesis.speak(u)
}
async function record(b){
 if(rec?.state==='recording'){rec.stop();return}
 const n=token;let stream;EB.stop();b.disabled=true;
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:true});
 if(n!==token){stream.getTracks().forEach(t=>t.stop());return}
 const r=rec=new MediaRecorder(stream),parts=[];
 r.ondataavailable=x=>parts.push(x.data);
 r.onstop=()=>{
 stream.getTracks().forEach(t=>t.stop());if(n!==token)return;
 if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(parts,{type:r.mimeType}));
 $('#mine').src=url;$('#mine').hidden=false;b.textContent='Ghi lại';b.className='soft';rec=null
 };
 r.start();b.textContent='● Dừng ghi';b.className='rec';setTimeout(()=>{if(r.state==='recording')r.stop()},30000)
 }catch{stream?.getTracks().forEach(t=>t.stop());rec=null;notice('Không mở được micro. Em vẫn có thể đọc theo mẫu. Hãy kiểm tra quyền micro và kết nối HTTPS.')}
 finally{b.disabled=false}
}
function voiceBar(){return `<div class="row center">${btn('voice',voice==='en-GB'?'Anh-Anh ⇄':'Anh-Mỹ ⇄')}${btn('speed',slow?'0,65× · Chậm':'0,92× · Thường')}${btn('stop','Dừng')}</div>`}
function desk(title,html){
 const s=state.step,b=batch();
 show('map',`<div class="lesson stack"><div class="row spread">${btn('back','← Quay lại')}<b>${title}</b></div>${session?bar(session.i+1,session.list.length):`<div class="steps">${steps.map((l,i)=>`<span class="${i===s?'now':i<s?'past':''}"></span>`).join('')}</div><div class="row spread"><b>${s+1}. ${steps[s]}</b><span class="tag">${state.i+1} / ${b.length} từ</span></div>`}<div class="card stack center">${html}</div>${voiceBar()}</div>`);
 if(session?.end)clock()
}
function study(){
 session=null;save();
 const w=current(),s=state.step;
 if([0,2,4,5].includes(s))return ask(w,s===0?'guess':s===2?['earpic','sentence','blank','hear','dict'][state.i]:s===4?['cloze','letters','order','dialog','translate'][state.i]:'test');
 question={w};
 const example=w.example?`<div><div lang="en">${e(w.example)}</div><small>${e(w.exampleVi)}</small>${btn('example','🔊 Nghe câu')}</div>`:'';
 const type=w.type||(topics[w.t].id==='greetings'?(['hello','hi','goodbye'].includes(w.en)?'Thán từ':w.en==='please'?'Trạng từ':w.en==='sorry'?'Tính từ · lời xin lỗi':'Cụm giao tiếp'):['family','school','animals'].includes(topics[w.t].id)?'Danh từ':'');
 const hint=({hello:'Hello dùng được cả khi mới gặp. Hi thân mật hơn.',hi:'Dùng Hi với bạn bè.', 'good morning':'Morning là buổi sáng. Hãy liên tưởng đến mặt trời mọc.', 'good afternoon':'After + noon là sau buổi trưa.','good evening':'Evening dùng để chào khi gặp nhau buổi tối.',notebook:'Note là ghi chú, book là sách.',grandmother:'Grand đứng trước mother để chỉ thế hệ bà.'})[w.en];
 desk(label(batch()),`<div class="row spread"><span class="tag">${e(type||'Từ vựng')}</span>${btn('heart',mem(w).fav?'♥ Đã thích':'♡ Yêu thích')}</div><div><div class="art">${imgHtml(w.img,w.en)}</div><div class="word" lang="en">${e(w.en)}</div><span class="ipa">${e(w.ipa)}</span></div><div class="row center">${btn('hear','🔊 Nghe','soft')}${btn('slow','🐢 Nghe chậm')}</div>`+
 (s===1?`${btn('flip','Lật thẻ · Xem nghĩa','primary')}<div id="face" hidden><h2>${e(w.vi)}</h2>${example}${hint?`<p class="goal">${e(hint)}</p>`:''}<p>Em tự nhớ được đến đâu?</p><div class="row center">${btn('rate:0','Chưa nhớ','bad')}${btn('rate:1','Phân vân')}${btn('rate:2','Đã nhớ','good')}</div></div>`:
 `${example}<p>Nghe mẫu, đọc nhại rồi so sánh nhịp và âm cuối. Bản thu chỉ ở trang này, tối đa 30 giây.</p><div class="row center">${btn('record','🎙 Ghi âm','soft')}<audio hidden id="mine" controls></audio></div>${btn('next','Đã luyện · Tiếp tục →','primary')}`))
}
// Bài luyện theo nhiệm vụ
const modes={pic:'Nhìn hình chọn từ',image:'Chọn hình',test:'Chọn nghĩa',hear:'Nghe và chọn từ',dict:'Nghe và viết',letters:'Xếp chữ cái',order:'Xếp từ thành câu',cloze:'Điền từ còn thiếu',dialog:'Hoàn thành hội thoại',translate:'Dịch sang tiếng Anh theo mẫu',pair:'Ghép từ và nghĩa',memory:'Lật thẻ tìm cặp'};
const normalize=s=>s.toLowerCase().replace(/[’]/g,"'").replace(/[.,!?;:]/g,'').trim().replace(/\s+/g,' ');
function ask(w,mode){
 const t=topics[w.t],pool=cards.filter(x=>x.t===w.t),list=shuffle([w,...shuffle(pool.filter(x=>x!==w&&x.vi!==w.vi&&x.en!==w.en)).slice(0,3)]);
 if(list.length<2&&['test','image','guess','pic','hear','earpic','sentence'].includes(mode))mode='dict';
 if(['translate','sentence','order','cloze','blank'].includes(mode)&&(!w.example||!w.exampleVi))mode='test';
 if(['cloze','blank'].includes(mode)&&!w.example.toLowerCase().includes(w.en.toLowerCase()))mode='dict';
 if(['pic','image','earpic'].includes(mode)&&(!w.img||list.some(x=>x!==w&&x.img===w.img)))mode=mode==='earpic'?'hear':'test';
 const audio=['hear','earpic','dict','sentence','blank'].includes(mode),sentence=['sentence','blank'].includes(mode);
 let prompt=modes[mode]||({guess:'Đoán nghĩa trước khi lật thẻ',earpic:'Nghe và chọn hình',sentence:'Nghe câu và chọn nghĩa',blank:'Nghe rồi điền từ'})[mode];
 const q=question={w,mode,list,audio:sentence?w.example:w.en,attempt:0,answer:['order','translate'].includes(mode)?w.example:w.en};
 let body=audio?`${btn('hear','🔊 Nghe mẫu','primary')}${btn('hint','Gợi ý chữ')}<div id="hint" hidden>${e(sentence?w.example:w.en)}</div>`:'';
 if(['guess','pic'].includes(mode))body+=`<div class="art">${imgHtml(w.img,'Hình gợi ý')}</div>`;
 if(['guess','image','test'].includes(mode))body+=`<div lang="en" class="word">${e(w.en)}</div>${btn('hear','🔊 Nghe')}`;
 if(['cloze','blank'].includes(mode)){
 const pos=w.example.toLowerCase().indexOf(w.en.toLowerCase());
 body+=`<div lang="en">${e(w.example.slice(0,pos))} ___ ${e(w.example.slice(pos+w.en.length))}</div><small>${e(w.exampleVi)}</small>`
 }
 if(mode==='dialog'){
 const cues={
 "good afternoon":["It's 2 p.m. How do you greet Mr Brown?","___, Mr Brown!"],
 "please":["How do you ask politely?","Can I sit here, ___?"],
 sister:["Who is that girl?","She’s my ___."], uncle:["Who is your mother’s brother?","He’s my ___."],
 notebook:["Where do you write your notes?","In my ___."],classroom:["Where do we have lessons?","In the ___."],
 fish:["What swims in the pond and has fins?","A ___."],tiger:["Which big cat has black stripes?","A ___."]
 };
 const cue=cues[w.en]||['How do you say “'+w.vi+'” in English?','___'];
 body+='<p lang="en">A · '+e(cue[0])+'<br>B · '+e(cue[1])+'</p><small>Gợi ý tình huống · '+e(w.vi)+'</small>'
 }
 if(['order','letters','translate'].includes(mode))body+=`<b>${e(mode==='letters'?w.vi:w.exampleVi)}</b>`;
 if(['letters','order'].includes(mode)){
 q.chunks=shuffle(mode==='letters'?Array.from(w.en):w.example.split(' '));q.picked=[];
 body+=`<div id="built" lang="en">…</div><div class="row center">${q.chunks.map((c,i)=>btn('pick:'+i,e(c===' '?'␣':c))).join('')}</div><div class="row center">${btn('undo','Xếp lại')}${btn('check','Kiểm tra','primary')}</div>`
 }else if(['cloze','blank','dict','translate','dialog'].includes(mode)){
 body+=`<form id="write" class="stack"><input aria-label="Câu trả lời" placeholder="Gõ tiếng Anh…" required autocomplete="off" spellcheck="false"><button class="primary">Kiểm tra</button></form>`
 }else{
 body+=`<div class="grid options">${list.map((x,i)=>btn('opt:'+i,['image','earpic'].includes(mode)?imgHtml(x.img,x.vi):mode==='sentence'?e(x.exampleVi||x.vi):['test','guess'].includes(mode)?e(x.vi):`<span lang="en">${e(x.en)}</span>`)).join('')}</div>`
 }
 desk(session?`${session.i+1}/${session.list.length} · ${session.score} đúng <span id="clock"></span>`:label(batch()),`<h2>${e(prompt)}</h2><div class="stack" id="task">${body}</div><div id="feedback" role="status"></div>`)
}
function answer(ok,other){
 const q=question,w=q.w;if(q.lock)return;if(session?.end&&Date.now()>=session.end)return endSession();
 const first=!q.attempt&&!q.help;
 if(!q.attempt&&q.help){mem(w).last=q.mode;if(session)session.errors.push(w);else if(!state.errors.includes(w.id))state.errors.push(w.id)}
 if(!q.attempt&&q.help)mark(w,false,false);
 if(first){
 mark(w,ok);
 if(!ok){if(session)session.errors.push(w);else if(!state.errors.includes(w.id))state.errors.push(w.id);mem(w).last=q.mode}
 if(ok&&session)session.score++;
 if(ok&&['hear','earpic','sentence','blank','dict'].includes(q.mode))state.listens++;
 if(!session&&state.step===5&&!(w.id in state.marks))state.marks[w.id]=ok;
 save()
 }
 q.attempt++;
 const fb=$('#feedback');
 if(!ok&&q.attempt===1){
 fb.innerHTML=`<div class="bad">Gần đúng rồi! ${other?`“${e(other.en)}” nghĩa là ${e(other.vi)}. `:''}Thử lại nhé. Gợi ý: ${e(q.mode==='sentence'?w.exampleVi:w.vi)} · bắt đầu bằng ${e(q.answer[0])}…</div>${btn('hear','Nghe lại')}`;
 if(q.chunks)resetChunks();$('input')?.focus();fb.scrollIntoView({block:'nearest'});return
 }
 q.lock=true;$('#task').hidden=true;$('#task').style.display='none';
 fb.innerHTML=`<div class="${ok?'good':'bad'}"><b>${ok?(first?'Chính xác! +5 XP':'Đúng rồi, em đã sửa được!'):'Cùng xem lại mẫu nhé'}</b><div lang="en">${e(w.en)}</div>${e(w.vi)}<p lang="en">${e(w.example)}</p>${e(w.exampleVi)}${!first?'<small>Lần luyện có hỗ trợ không cộng điểm.</small>':''}</div><div class="row center">${btn('hear','Nghe lại')}${btn('next','Tiếp tục →','primary')}</div>`;
 say(['order','translate'].includes(q.mode)?w.example:q.audio);$('#feedback .primary').focus()
}
function resetChunks(){question.picked=[];$('#built').textContent='…';document.querySelectorAll('[data-a^="pick:"]').forEach(b=>b.disabled=false)}


// Phiên học, ôn tập và trò chơi
function remember(){
 state.saved??={};state.saved[batch()[0].id]={step:state.step,i:state.i,errors:state.errors,marks:state.marks}
}
function restore(i){
 state.batch=i;Object.assign(state,state.saved?.[batch()[0].id]||{step:0,i:0,errors:[],marks:{}})
}
function advance(){
 if(session){if(++session.i<session.list.length)return run();return endSession()}
 if(++state.i>=batch().length){state.i=0;state.step++}
 if(state.step<6)return study();
 const b=batch(),score=b.filter(w=>state.marks[w.id]).length;
 const errors=cards.filter(w=>state.errors.includes(w.id));
 const first=!state.done.includes(b[0].id);
 if(first){state.done.push(b[0].id);state.xp+=10}
 const complete=batches.filter(x=>x[0].t===b[0].t).every(x=>state.done.includes(x[0].id));
 state.log.unshift({title:topics[b[0].t].vi+" · "+(b[0].j+1)+"–"+(b.at(-1).j+1),score,n:b.length,date:day()});state.log.length=Math.min(60,state.log.length);
 if(state.saved)delete state.saved[b[0].id];restore((state.batch+1)%batches.length);save();
 summary(score,b.length,errors,`${complete?'🏆 Hoàn thành chủ đề':'✨ Hoàn thành lượt học'}${first?' · +10 XP':''}`)
}
function summary(score,n,errors,title){
 const list=[...new Set(errors)];game={list};
 const nearest=Math.min(...cards.filter(w=>mem(w).due).map(w=>mem(w).due));
 panel('stats',title,`<div class="card stack"><h2>${score}/${n} đúng ngay lần đầu ở phần kiểm tra</h2>${bar(score,n||1)}<div class="goal">Lịch ôn gần nhất · ${!isFinite(nearest)?"Chưa có":nearest<=Date.now()?"Ngay bây giờ":new Date(nearest).toLocaleString("vi-VN",{dateStyle:"short",timeStyle:"short"})}</div><p>${list.length?'Các từ cần luyện lại trong lượt này':'Em đã luyện xong. Hãy quay lại theo lịch ôn nhé!'}</p>${list.map(w=>`<div><b lang="en">${e(w.en)}</b> · ${e(w.vi)}<small>${e(w.example)} · ${e(w.exampleVi)}</small></div>`).join('')}${list.length?btn('retry','Ôn các câu sai','primary'):''}${btn('review','Xem lịch ôn')}${btn('home','Về trang chủ')}</div>`)
}
function start(list,mode,seconds=false){
 if(!list.length)return notice('Chưa có từ để luyện.');
 session={list,mode,i:0,score:0,errors:[],end:seconds?Date.now()+60000:0};run()
}
function run(){
 const w=session.list[session.i];
 if(session.mode==='shadow'){
 question={w};return desk('Đọc nhại · '+(session.i+1)+'/'+session.list.length,
 '<div lang="en" class="word">'+e(w.en)+'</div><div>'+e(w.ipa)+' · '+e(w.vi)+'</div><div lang="en">'+e(w.example)+'</div>'+btn('hear','Nghe từ')+btn('example','Nghe câu')+'<p>Đọc theo rồi nghe lại. Bản thu tạm tối đa 30 giây.</p>'+btn('record','🎙 Ghi âm','soft')+'<audio hidden id="mine" controls></audio>'+btn('next','Tiếp tục →','primary'))
 }
 ask(w,session.mode==='retry'?mem(w).last||'test':session.mode)
}
function clock(){
 function tick(){const n=Math.ceil((session.end-Date.now())/1000);if(n<=0)return endSession();$('#clock').textContent=' · '+n+'s'}
 timer=setInterval(tick,200);tick()
}
function endSession(){const s=session;session=null;if(s.mode==='shadow')return panel('stats','Đã luyện đọc nhại',btn('home','Về trang chủ'));summary(s.score,Math.min(s.list.length,s.i+(question.lock||question.attempt?1:0)),s.errors,'Kết quả luyện tập')}
function review(fav=false){
 const list=fav?cards.filter(w=>mem(w).fav):cards.filter(w=>mem(w).due).sort((a,b)=>mem(a).due-mem(b).due);
 const queue=fav?list:due(),weak=cards.filter(w=>mem(w).problem);
 game={list:queue,weak};
 panel('review',fav?'💛 Từ yêu thích':'Những từ em cần ôn hôm nay',`<div class="card stack"><h2>${queue.length} từ · khoảng ${Math.ceil(queue.length/3)} phút</h2>${queue.length?btn('queue','Bắt đầu ôn','primary'):'<p>Chưa có từ trong lượt này.</p>'}${!fav&&weak.length?btn('weak',`Luyện lại ${weak.length} từ chưa vững`):''}${btn('map','Chọn bài học')}</div>${list.map(w=>tile('word:'+cards.indexOf(w),'🔊',e(w.en),`${e(w.vi)} · ${mem(w).due?(mem(w).due<=Date.now()?'Đến hạn':new Date(mem(w).due).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'})):'Chưa hẹn'}`)).join('')}`)
}
function pairs(mode){
 const deck=shuffle(batch().flatMap(w=>[{w,v:w.en},{w,v:w.vi}]));
 game={deck,mode,done:0,matched:[],miss:new Set()};
 panel('games',modes[mode],`<p>Chọn một từ tiếng Anh và nghĩa tiếng Việt tương ứng.</p><div class="grid">${deck.map((x,i)=>btn('pair:'+i,mode==='memory'?'? '+(i+1):e(x.v))).join('')}</div><p id="match" role="status"></p>${btn('games','Chọn trò khác')}`)
}
function pair(i,b){
 const g=game,x=g.deck[i];if(g.busy)return;b.textContent=x.v;b.disabled=true;b.className='on';
 if(!g.first){g.first={b,x,i};return}
 const one=g.first;g.first=null;
 if(one.x.w===x.w){
 g.done++;const fresh=!g.miss.has(x.w);if(fresh)mark(x.w,true);say(x.w.en);
 $('#match').textContent=`Đúng rồi! ${fresh?'+5 XP':''} · ${g.done}/${batch().length} cặp`;
 if(g.done===batch().length)$('#match').textContent+=' · Hoàn tất!';return
 }
 g.busy=true;for(const w of [one.x.w,x.w]){g.miss.add(w);mark(w,false);mem(w).last='test'}save();
 $('#match').textContent=`Thử lại nhé. ${one.x.w.en} nghĩa là ${one.x.w.vi}.`;
 setTimeout(()=>{for(const item of [one,{b,i}]){item.b.disabled=false;item.b.className='';if(g.mode==='memory')item.b.textContent='? '+(item.i+1)}g.busy=false},1200)
}
function achievements(){
 const badges=[['🌱','Bắt đầu học',state.xp>0],['⭐','Thuộc 10 từ',count()>=10],['🔥','7 ngày liên tục',streak()>=7],['🎧','10 câu nghe đúng',state.listens>=10],['📚','Thuộc 100 từ',count()>=100],['🏆','Xong một chủ đề',topics.some((t,i)=>batches.filter(b=>b[0].t===i).every(b=>state.done.includes(b[0].id)))]];
 panel('stats','Thành tích của em',stats()+`<p>“Đã thuộc” cần trả lời đúng độc lập và nhớ lại khi đến hạn. XP ghi nhận cả việc luyện tập thêm.</p><div class="grid">${badges.map(([i,l,ok])=>`<div class="card">${i} ${e(l)}<small>${ok?'✓ Đã đạt':'Đang luyện'}</small></div>`).join('')}</div><h2>Kiểm tra cuối lượt</h2>${state.log.map(x=>`<div>${e(x.title)} · ${e(x.score)}/${e(x.n)}<small>${e(x.date)}</small></div>`).join('')}<a class="btn" href="classic.html${demo?'?preview=1':''}#/progress">Điểm và lịch sử bản cơ bản</a>`)
}
function personal(){
 const ids=['',...S.get('eb_ids_v2',[])];
 panel('me','Cá nhân',`<form id="person" class="card stack"><p>Chỉ lưu trên trình duyệt này. Dùng biệt danh nếu dùng chung máy. Hồ sơ không có mật khẩu.</p><label>Tên gọi<input required maxlength="40" name="nickname" value="${e(profile.name)}"></label><label>Lớp (không bắt buộc)<input maxlength="20" name="group" value="${e(profile.className)}"></label>${btn('profile','Lưu hồ sơ','primary')}${demo?'':btn('create','Tạo hồ sơ riêng với tên trên')}<small>Đổi tên giữ lại kết quả. Tạo mới bắt đầu với tiến độ riêng.</small></form>${demo?'':`<h2>Chuyển hồ sơ</h2>${ids.map((id,i)=>btn('switch:'+i,e(S.get('eb_profile'+id,null)?.name||'Hồ sơ gốc')+(id===active?' ✓':''))).join('')}`}${voiceBar()}${btn('report','Tải báo cáo ẩn tên cho cô')}<a href="teacher.html">Trang giáo viên →</a>${SITE_CONFIG.references.filter(x=>/^https:/.test(x.url)).map(x=>`<a href="${e(x.url)}">${e(x.title)} →</a>`).join('')}`)
}
function exportReport(){
 const data={format:'eb2',mastered:count(),rounds:state.done.length,errors:cards.filter(w=>mem(w).miss).map(w=>[w.en,mem(w).miss])};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='ket-qua-an-danh.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function act(a,i,b){
 const q=question,w=q?.w;
 if(!cards.length&&!['me','profile','create','switch','voice','speed','stop','report'].includes(a))return home();
 if(['home','map','me','review','stats','games','fav'].includes(a))session=null;
 switch(a){
 case 'home':return home();
 case 'map':return panel('map','Chọn bài học',path());
 case 'topic':return topic(i);
 case 'start':if(i!==state.batch){remember();restore(i)}return study();
 case 'resume':return study();
 case 'back':if(session||!state.step&&!state.i){session=null;return home()}if(--state.i<0){state.step--;state.i=batch().length-1}return study();
 case 'next':return advance();
 case 'voice':voice=voice==='en-GB'?'en-US':'en-GB';S.set('eb_accent',voice);b.textContent=voice==='en-US'?'Anh-Mỹ ⇄':'Anh-Anh ⇄';return say('Hello');
 case 'speed':slow=!slow;S.set('eb_rate',slow);b.textContent=slow?'0,65× · Chậm':'0,92× · Thường';return;
 case 'stop':EB.stop();$('#mine')?.pause();return;
 case 'record':return record(b);
 case 'hear':return say(q.audio||w.en);
 case 'slow':return say(w.en,.6);
 case 'example':return say(w.example);
 case 'word':return say(cards[i].en);
 case 'heart':mem(w).fav=!mem(w).fav;b.textContent=mem(w).fav?'♥ Đã thích':'♡ Yêu thích';save();return;
 case 'flip':$('#face').hidden=!$('#face').hidden;b.setAttribute('aria-expanded',String(!$('#face').hidden));b.textContent=$('#face').hidden?'Lật thẻ · Xem nghĩa':'Ẩn nghĩa';return;
 case 'rate':mem(w).rating=i;mark(w,i===2,false);if(i===1){mem(w).due=Date.now()+1200000;save()}return advance();
 case 'hint':q.help=true;$('#hint').hidden=false;return;
 case 'opt':return answer(q.list[i]===w,q.list[i]);
 case 'pick':q.picked.push(q.chunks[i]);b.disabled=true;$('#built').textContent=q.picked.join(q.mode==='letters'?'':' ');return;
 case 'undo':return resetChunks();
 case 'check':return answer(normalize($('#built').textContent)===normalize(q.answer));
 case 'review':case 'fav':return review(a==='fav');
 case 'queue':return start(game.list,'test');
 case 'weak':return start(game.weak,'retry');
 case 'retry':return start(game.list,'retry');
 case 'stats':return achievements();
 case 'listen':return panel('map','Luyện nghe',tile('mode:3','🎧','Nghe từ trong lượt hiện tại')+topics.map((t,i)=>`<a class="btn" href="${e(classic(i,'listen'))}">${e(t.vi)} · Nghe hiểu</a>`).join(''));
 case 'speak':return start(batch(),'shadow');
 case 'race':return start(shuffle(cards),'test',true);
 case 'games':return panel('games','Trò chơi & thực hành',`<p>${label(batch())}</p><div class="grid">${Object.values(modes).map((l,i)=>btn('mode:'+i,e(l))).join('')}</div>${btn('race','Thử thách 60 giây','primary')}`);
 case 'mode':{const mode=Object.keys(modes)[i];return ['pair','memory'].includes(mode)?pairs(mode):start(shuffle(batch()),mode)}
 case 'pair':return pair(i,b);
 case 'me':return personal();
 case 'report':return exportReport();
 case 'profile':case 'create':case 'switch':{
 const ids=S.get('eb_ids_v2',[]),id=a==='switch'?['',...ids][i]:a==='create'?'_'+Date.now():active;
 if(a!=='switch'){
 const f=$('#person'),name=f.elements.nickname.value.trim();if(!f.reportValidity()||!name)return;
 if(!S.set('eb_profile'+id,{name,className:f.elements.group.value.trim()}))return notice('Không lưu được hồ sơ');
 if(a==='create')S.set('eb_ids_v2',[...ids,id])
 }
 if(!demo&&!S.set('eb_active_v2',id))return notice('Trình duyệt không lưu được hồ sơ');location.reload();return
 }
 }
}
window.addEventListener('storage',ev=>{if(ev.key==='eb_active_v2'&&!demo)location.reload()});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-a]');if(!b)return;
 const [a,i]=b.dataset.a.split(':');act(a,+i,b)
});
document.addEventListener('submit',ev=>{
 ev.preventDefault();if(ev.target.id==='person')return act('profile');
 if(ev.target.id==='write')answer(normalize($('#write input').value)===normalize(question.answer))
});
window.addEventListener('pagehide',cleanup);
if(/^#\/(t\/|progress|review)/.test(location.hash))location.replace('classic.html'+location.search+location.hash);else home()

