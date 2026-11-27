(function(){
"use strict";
var KEY="keeprising-v1";
var BND="০১২৩৪৫৬৭৮৯";
var MONTHS={bn:["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"],
  en:["January","February","March","April","May","June","July","August","September","October","November","December"]};
var WD={bn:["রবি","সোম","মঙ্গল","বুধ","বৃহ","শুক্র","শনি"],en:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]};
var WDF={bn:["রবিবার","সোমবার","মঙ্গলবার","বুধবার","বৃহস্পতিবার","শুক্রবার","শনিবার"],en:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]};
var QUOTES=[
 ["ছোট ছোট পদক্ষেপই বড় পথ পার করে।","Small steps carry you a long way."],
 ["আজকের টিক কালকের অভ্যাস।","Today's tick is tomorrow's habit."],
 ["পারফেক্ট হতে হবে না, শুধু থামলে চলবে না।","You don't have to be perfect. Just don't stop."],
 ["একদিন মিস হলে ক্ষতি নেই, দুইদিন হতে দিও না।","Miss one day, fine. Never miss two."],
 ["তুমি গতকালের চেয়ে একটু এগিয়ে থাকলেই যথেষ্ট।","Be a little ahead of yesterday. That is enough."],
 ["প্রতিদিন ১% বাড়লে বছর শেষে তুমি অন্য মানুষ।","Improve 1% daily and you are a new person in a year."],
 ["শুরু করাটাই অর্ধেক কাজ। আজই শুরু করো।","Starting is half the work. Start now."],
 ["ধারাবাহিকতা মোটিভেশনের চেয়ে বড়।","Consistency beats motivation."],
 ["কঠিন দিনেই অভ্যাস তৈরি হয়।","Habits are built on the hard days."],
 ["৩৬৫টি ছোট জয় মিলে একটি বড় বছর।","365 small wins make one great year."]
];

function seed(lang){
  var t=today();
  return {v:1,updatedAt:0,sample:true,lang:lang||"bn",threshold:80,
    tasks:sampleNames(lang||"bn").map(function(n){return {id:uid(),name:n,created:t}}),
    log:{},challenges:[]};
}
function sampleNames(l){return l==="en"?["Walk for 30 minutes","Read 10 pages","Drink 8 glasses of water","Write today's to-do list","Sleep before 11 PM"]:["সকালে ৩০ মিনিট হাঁটা","১০ পাতা বই পড়া","৮ গ্লাস পানি পান","আজকের কাজের তালিকা লেখা","রাত ১১টার আগে ঘুম"]}
function uid(){return Math.random().toString(36).slice(2,9)}
function pad(n){return n<10?"0"+n:""+n}
function key(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function parse(k){var p=k.split("-");return new Date(+p[0],+p[1]-1,+p[2])}
function addDays(k,n){var d=parse(k);d.setDate(d.getDate()+n);return key(d)}
function today(){return key(new Date())}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}

var S=load();
function L(b,e){return S.lang==="en"?e:b}
function n(x){x=String(x);return S.lang==="bn"?x.replace(/[0-9]/g,function(d){return BND[d]}):x}
function M(){return MONTHS[S.lang]}
function fmtDate(k){var d=parse(k);return n(d.getDate())+" "+M()[d.getMonth()]+" "+n(d.getFullYear())}

var ui={tab:"today",date:today(),edit:false,calY:+today().slice(0,4),calM:+today().slice(5,7)-1,statY:+today().slice(0,4),focusNew:false,chId:null,newCh:false};
var cloud={on:false,user:null,ref:null,unsub:null,dirty:false,saving:false,state:"off",timer:null,err:""};

function load(){
  try{var r=localStorage.getItem(KEY);if(r){var o=JSON.parse(r);if(o&&o.tasks){if(!o.lang)o.lang="bn";return o}}}catch(e){}
  return seed("bn");
}
function persistLocal(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function save(){S.updatedAt=Date.now();persistLocal();if(cloud.user){cloud.dirty=true;clearTimeout(cloud.timer);cloud.timer=setTimeout(flush,700);setSync()}}

/* ---------- cloud sync (Firebase) ---------- */
function configured(){var c=window.FIREBASE_CONFIG;return !!(c&&c.apiKey&&c.apiKey!=="PASTE_HERE"&&c.projectId&&c.projectId!=="PASTE_HERE"&&window.firebase)}
function setSync(){
  var el=document.getElementById("sync"),s="";
  if(cloud.user){s=cloud.dirty||cloud.saving?(navigator.onLine?L("সিঙ্ক হচ্ছে…","Syncing…"):L("অফলাইন, পরে সিঙ্ক হবে","Offline, will sync later")):L("✓ সিঙ্ক হয়েছে","✓ Synced")}
  else s=L("এই ডিভাইসে সেভ","Saved on this device");
  el.textContent=s;
}
function flush(){
  if(!cloud.ref||cloud.saving||!cloud.dirty)return;
  cloud.saving=true;cloud.dirty=false;
  var payload={json:JSON.stringify(S),updatedAt:S.updatedAt};
  cloud.ref.set(payload).then(function(){cloud.saving=false;setSync();if(cloud.dirty)flush()}).catch(function(){cloud.saving=false;cloud.dirty=true;setSync()});
  setSync();
}
function startCloud(){
  if(!configured())return;
  cloud.on=true;
  try{
    firebase.initializeApp(window.FIREBASE_CONFIG);
    firebase.auth().onAuthStateChanged(function(u){
      if(cloud.unsub){cloud.unsub();cloud.unsub=null}
      cloud.user=u||null;cloud.ref=null;
      if(u){
        cloud.ref=firebase.firestore().collection("users").doc(u.uid);
        cloud.unsub=cloud.ref.onSnapshot(function(snap){
          if(snap.metadata.hasPendingWrites)return;
          if(snap.exists){
            try{
              var remote=JSON.parse(snap.data().json);
              if(remote&&remote.tasks&&(remote.updatedAt||0)>(S.updatedAt||0)){
                S=remote;if(!S.lang)S.lang="bn";persistLocal();
                var a=document.activeElement;
                if(!(a&&a.tagName==="INPUT"&&a.type==="text"))render();
              }else if((remote.updatedAt||0)<(S.updatedAt||0)){cloud.dirty=true;flush()}
            }catch(e){cloud.dirty=true;flush()}
          }else{cloud.dirty=true;flush()}
          setSync();
        },function(){setSync()});
      }
      setSync();if(ui.tab==="settings")render();
    });
  }catch(e){cloud.on=false}
}
window.addEventListener("online",function(){flush();setSync()});
window.addEventListener("offline",setSync);

/* ---------- data helpers ---------- */
function activeTasks(k){return S.tasks.filter(function(t){return t.created<=k&&(!t.archived||t.archived>k)})}
function dayStat(k){
  var at=activeTasks(k);if(!at.length)return null;
  var done=S.log[k]||[],c=0;at.forEach(function(t){if(done.indexOf(t.id)>-1)c++});
  return {done:c,total:at.length,pct:Math.round(c/at.length*100)};
}
function firstDate(){var m=null;S.tasks.forEach(function(t){if(!m||t.created<m)m=t.created});return m}
function level(p){if(p==null)return "n";if(p===0)return 0;if(p<40)return 1;if(p<70)return 2;if(p<100)return 3;return 4}
function isSuccess(k){var s=dayStat(k);return !!s&&s.pct>=S.threshold}
function streaks(){
  var f=firstDate(),t=today(),cur=0,best=0,run=0;
  if(!f)return {cur:0,best:0};
  for(var k=f;k<=t;k=addDays(k,1)){if(isSuccess(k)){run++;if(run>best)best=run}else run=0}
  var k2=t;if(!isSuccess(k2))k2=addDays(k2,-1);
  while(k2>=f&&isSuccess(k2)){cur++;k2=addDays(k2,-1)}
  return {cur:cur,best:best};
}
function toggle(k,id){var a=(S.log[k]||[]).slice(),i=a.indexOf(id);if(i>-1)a.splice(i,1);else a.push(id);S.log[k]=a;save()}
function dayOfYearNow(){var d=new Date();return Math.floor((d-new Date(d.getFullYear(),0,0))/864e5)}

/* ---------- views ---------- */
function vToday(){
  var k=ui.date,t=today(),st=dayStat(k),at=activeTasks(k),done=S.log[k]||[],future=k>t;
  var d=parse(k),pct=st?st.pct:0,C=2*Math.PI*52;
  var q=QUOTES[dayOfYearNow()%QUOTES.length][S.lang==="en"?1:0];
  var h='<section class="panel"><div class="datenav"><button class="btn sm" data-act="prev" aria-label="'+L("আগের দিন","Previous day")+'">‹</button><div class="d">'+(k===t?L("আজ","Today")+" · ":"")+WDF[S.lang][d.getDay()]+", "+fmtDate(k)+'</div><button class="btn sm" data-act="next" aria-label="'+L("পরের দিন","Next day")+'">›</button></div>';
  if(k!==t)h+='<div class="row" style="justify-content:center;margin-top:10px"><button class="btn sm" data-act="gotoday">'+L("আজকে ফিরুন","Back to today")+'</button></div>';
  h+='</section>';
  h+='<section class="panel hero"><div class="ring"><svg viewBox="0 0 128 128" aria-hidden="true"><circle cx="64" cy="64" r="52" fill="none" stroke="var(--h0)" stroke-width="12"/><circle cx="64" cy="64" r="52" fill="none" stroke="var(--accent)" stroke-width="12" stroke-linecap="round" stroke-dasharray="'+(C*pct/100).toFixed(1)+' '+C.toFixed(1)+'"/></svg><div class="num">'+n(pct)+'%</div></div>';
  h+='<div><div class="lbl">'+L("দিনের অগ্রগতি","Day progress")+'</div><h2 style="font-size:1.45rem;margin:2px 0">'+(st?(S.lang==="en"?st.done+" of "+st.total+" tasks done":n(st.total)+"টির মধ্যে "+n(st.done)+"টি সম্পন্ন"):L("কোনো টাস্ক নেই","No tasks"))+'</h2><div class="hint">'+(st&&st.pct>=S.threshold?L("লক্ষ্য পূরণ হয়েছে ✓","Goal reached ✓"):L("লক্ষ্য: "+n(S.threshold)+"% বা তার বেশি","Goal: "+S.threshold+"% or more"))+'</div></div></section>';
  h+='<p class="quote" style="margin:0;text-align:center">“'+esc(q)+'”</p>';
  h+='<section class="panel"><div class="row spread" style="margin-bottom:10px"><h3 style="font-size:1.05rem">'+L("আজকের টাস্ক","Tasks")+'</h3><button class="btn sm" data-act="editmode">'+(ui.edit?L("সম্পাদনা শেষ","Done editing"):L("সম্পাদনা","Edit"))+'</button></div>';
  if(S.sample)h+='<p class="hint" style="margin:0 0 10px">'+L("এগুলো উদাহরণ টাস্ক। নিজের মতো বদলে নিন বা মুছে দিন।","These are example tasks. Rename or delete them.")+'</p>';
  if(!at.length)h+='<p class="hint">'+L("এখনো কোনো টাস্ক নেই। নিচে প্রথম টাস্ক যোগ করুন।","No tasks yet. Add your first one below.")+'</p>';
  h+='<ul class="tasks">';
  at.forEach(function(x){
    var on=done.indexOf(x.id)>-1;
    h+='<li class="task'+(on?" done":"")+'">';
    if(ui.edit)h+='<input type="text" value="'+esc(x.name)+'" data-rename="'+x.id+'" aria-label="'+L("টাস্কের নাম","Task name")+'"><button class="btn sm danger" data-del="'+x.id+'">'+L("মুছুন","Delete")+'</button>';
    else h+='<button class="chk" data-tog="'+x.id+'" aria-label="'+L("সম্পন্ন চিহ্ন","Mark done")+'"'+(future?" disabled":"")+'>✓</button><button class="nm" data-tog="'+x.id+'"'+(future?" disabled":"")+'>'+esc(x.name)+'</button>';
    h+='</li>';
  });
  h+='</ul><form id="addf" class="row" style="margin-top:12px;flex-wrap:nowrap"><input type="text" id="new-task" placeholder="'+L("নতুন টাস্ক লিখুন","Add a new task")+'" aria-label="'+L("নতুন টাস্ক","New task")+'" maxlength="120"><button class="btn pri" type="submit" style="white-space:nowrap">'+L("যোগ করুন","Add")+'</button></form></section>';
  return h;
}

function vCalendar(){
  var y=ui.calY,m=ui.calM,first=new Date(y,m,1),nd=new Date(y,m+1,0).getDate(),t=today();
  var h='<section class="panel"><div class="datenav" style="margin-bottom:12px"><button class="btn sm" data-act="cprev" aria-label="'+L("আগের মাস","Previous month")+'">‹</button><div class="d">'+M()[m]+" "+n(y)+'</div><button class="btn sm" data-act="cnext" aria-label="'+L("পরের মাস","Next month")+'">›</button></div><div class="cal">';
  WD[S.lang].forEach(function(w){h+='<div class="wd">'+w+'</div>'});
  for(var i=0;i<first.getDay();i++)h+='<button class="blank" disabled></button>';
  for(var d=1;d<=nd;d++){
    var k=y+"-"+pad(m+1)+"-"+pad(d),s=k<=t?dayStat(k):null;
    h+='<button data-day="'+k+'" data-l="'+level(s?s.pct:null)+'" class="'+(k===t?"today ":"")+(k===ui.date?"sel":"")+'">'+n(d)+'<small>'+(s?n(s.pct)+"%":"")+'</small></button>';
  }
  h+='</div><p class="hint" style="margin:12px 0 0">'+L("কোনো দিনে ট্যাপ করলে সেই দিনের টাস্ক খুলবে। ভুলে যাওয়া দিনও পূরণ করা যায়।","Tap a day to open its tasks. You can fill in missed days too.")+'</p></section>';
  return h;
}

function isLeap(Y){return (Y%4===0&&Y%100!==0)||Y%400===0}
function vStats(){
  var Y=ui.statY,t=today(),f=firstDate(),ys=Y+"-01-01",ye=Y+"-12-31";
  var from=f&&f>ys?f:ys,to=ye<t?ye:t;
  var tot=0,dn=0,best=null,worst=null,mS=[],mC=[];
  for(var i=0;i<12;i++){mS.push(0);mC.push(0)}
  if(f&&from<=to){
    for(var k=from;k<=to;k=addDays(k,1)){
      var s=dayStat(k);if(!s)continue;tot+=s.total;dn+=s.done;
      var mi=+k.slice(5,7)-1;mS[mi]+=s.pct;mC[mi]++;
      if(!best||s.pct>best.s.pct||(s.pct===best.s.pct&&s.done>best.s.done))best={k:k,s:s};
      if(!worst||s.pct<worst.s.pct)worst={k:k,s:s};
    }
  }
  var avg=tot?Math.round(dn/tot*100):0,st=streaks(),total=isLeap(Y)?366:365;
  var jan1=new Date(Y,0,1),dstart=jan1.getDay(),cy=+t.slice(0,4);
  var elapsed=Y<cy?total:Y>cy?0:dayOfYearNow();
  var h='<section class="panel"><div class="datenav"><button class="btn sm" data-act="yprev" aria-label="'+L("আগের বছর","Previous year")+'">‹</button><div class="d">'+(S.lang==="en"?Y+" statistics":n(Y)+" সালের পরিসংখ্যান")+'</div><button class="btn sm" data-act="ynext" aria-label="'+L("পরের বছর","Next year")+'">›</button></div>';
  h+='<div style="margin-top:14px" class="lbl">'+L("বছরের গড় সম্পন্নের হার","Average completion this year")+' · '+n(elapsed)+"/"+n(total)+' '+L("দিন পার","days passed")+'</div><div class="progress" style="margin-top:6px"><i style="width:'+avg+'%"></i></div><div style="font-family:var(--font-display);font-weight:700;font-size:1.6rem;margin-top:4px">'+n(avg)+'%</div></section>';
  var dd=L(" দিন"," days");
  h+='<section class="tiles">'
   +'<div class="tile"><b>'+n(st.cur)+dd+'</b><span>'+L("বর্তমান স্ট্রিক","Current streak")+'</span></div>'
   +'<div class="tile"><b>'+n(st.best)+dd+'</b><span>'+L("দীর্ঘতম স্ট্রিক","Longest streak")+'</span></div>'
   +'<div class="tile"><b>'+n(dn)+'</b><span>'+L("সম্পন্ন টাস্ক","Tasks completed")+'</span></div>'
   +'<div class="tile"><b>'+n(tot-dn)+'</b><span>'+L("অসম্পন্ন টাস্ক","Tasks missed")+'</span></div>'
   +'<div class="tile"><b>'+(best?n(best.s.pct)+"%":"–")+'</b><span>'+L("সেরা দিন","Best day")+(best?" · "+fmtDate(best.k):"")+'</span></div>'
   +'<div class="tile"><b>'+(worst?n(worst.s.pct)+"%":"–")+'</b><span>'+L("সবচেয়ে কম","Lowest day")+(worst?" · "+fmtDate(worst.k):"")+'</span></div></section>';
  h+='<p class="hint" style="margin:-6px 0 0">'+L("স্ট্রিক গোনা হয় যেসব দিনে "+n(S.threshold)+"% বা বেশি টাস্ক সম্পন্ন হয়েছে। সেটিংসে বদলানো যায়।","A streak counts days with "+S.threshold+"% or more tasks done. Change this in Settings.")+'</p>';
  h+='<section class="panel"><div class="row spread" style="margin-bottom:10px"><h3 style="font-size:1.05rem">'+L("প্রতিদিনের ইতিহাস","Daily history")+'</h3><div class="legend">'+L("কম","Less")+' '+[0,1,2,3,4].map(function(l){return '<i data-l="'+l+'"></i>'}).join("")+' '+L("বেশি","More")+'</div></div><div class="scroll"><div class="heat">';
  for(var b=0;b<dstart;b++)h+='<i data-l="n"></i>';
  for(var d=0;d<total;d++){
    var kk=key(new Date(Y,0,1+d)),ss=kk<=t?dayStat(kk):null;
    h+='<i data-l="'+level(ss?ss.pct:null)+'" title="'+fmtDate(kk)+(ss?" · "+n(ss.pct)+"%":"")+'"></i>';
  }
  h+='</div></div></section><section class="panel"><h3 style="font-size:1.05rem;margin-bottom:12px">'+L("মাসভিত্তিক গড়","Monthly average")+'</h3><div class="bars">';
  for(var m=0;m<12;m++){
    var a=mC[m]?Math.round(mS[m]/mC[m]):0;
    h+='<div><em>'+(mC[m]?n(a):"")+'</em><div class="bar" style="height:'+Math.max(a*0.95,2)+'px;opacity:'+(mC[m]?1:.25)+'"></div><span>'+M()[m].slice(0,3)+'</span></div>';
  }
  return h+'</div></section>';
}

function curCh(){return S.challenges.filter(function(x){return x.id===ui.chId})[0]}
function vChallenge(){
  var list=S.challenges;
  if(!ui.chId||!curCh())ui.chId=list.length?list[list.length-1].id:null;
  var c=curCh(),t=today(),h="";
  if(ui.newCh||!c){
    return '<section class="panel"><h3 style="font-size:1.1rem;margin-bottom:12px">'+L("নতুন ৩০ দিনের চ্যালেঞ্জ","New 30-day challenge")+'</h3><form id="chf" class="wrap" style="gap:12px">'
     +'<label class="wrap" style="gap:4px"><span class="lbl">'+L("চ্যালেঞ্জের নাম","Challenge name")+'</span><input type="text" id="ch-name" value="'+L("৩০ দিনের ফিটনেস চ্যালেঞ্জ","30-Day Fitness Challenge")+'" maxlength="80"></label>'
     +'<label class="wrap" style="gap:4px"><span class="lbl">'+L("শুরুর তারিখ","Start date")+'</span><input type="date" id="ch-start" value="'+t+'"></label>'
     +'<label class="wrap" style="gap:4px"><span class="lbl">'+L("প্রতিদিনের টাস্ক (প্রতি লাইনে একটি)","Daily tasks (one per line)")+'</span><textarea id="ch-tasks">'+L("৫ কিমি দৌড়\nঅন্তত ২ লিটার পানি\nচিনি ছাড়া দিন\n১০ মিনিট মেডিটেশন","Run 5 km\nDrink 2 liters of water\nNo sugar\n10 minutes of meditation")+'</textarea></label>'
     +'<div class="row"><button class="btn pri" type="submit">'+L("চ্যালেঞ্জ শুরু করুন","Start challenge")+'</button>'+(c?'<button class="btn" type="button" data-act="chcancel">'+L("বাতিল","Cancel")+'</button>':"")+'</div></form></section>';
  }
  var days=30,cells=0,got=0,full=0,passed=0,ds=[];
  for(var i=0;i<days;i++)ds.push(addDays(c.start,i));
  ds.forEach(function(k,i){
    var a=c.done[i]||[],cnt=c.tasks.filter(function(x){return a.indexOf(x.id)>-1}).length;
    if(k<=t){passed++;cells+=c.tasks.length;got+=cnt;if(cnt===c.tasks.length&&cnt>0)full++}
  });
  var overall=Math.round(got/(days*c.tasks.length)*100),sofar=cells?Math.round(got/cells*100):0;
  var idx=Math.floor((parse(t)-parse(c.start))/864e5);
  h+='<section class="panel"><div class="row spread"><div style="min-width:0"><div class="lbl">'+L("চ্যালেঞ্জ","Challenge")+'</div><h2 style="font-size:1.25rem;overflow-wrap:anywhere">'+esc(c.name)+'</h2><div class="hint">'+fmtDate(c.start)+(S.lang==="en"?" to ":" থেকে ")+fmtDate(ds[29])+'</div></div>'
   +'<div class="row">'+(list.length>1?'<select id="chsel" aria-label="'+L("চ্যালেঞ্জ বাছুন","Choose challenge")+'" style="width:auto">'+list.map(function(x){return '<option value="'+x.id+'"'+(x.id===c.id?" selected":"")+'>'+esc(x.name)+'</option>'}).join("")+'</select>':"")+'<button class="btn sm" data-act="chnew">'+L("নতুন","New")+'</button></div></div>'
   +'<div class="progress" style="margin-top:14px"><i style="width:'+overall+'%"></i></div></section>';
  h+='<section class="tiles"><div class="tile"><b>'+n(overall)+'%</b><span>'+L("৩০ দিনের মোট অগ্রগতি","30-day overall progress")+'</span></div>'
   +'<div class="tile"><b>'+(idx<0?L("শুরু হয়নি","Not started"):idx>=days?L("শেষ","Finished"):n(idx+1)+"/"+n(30))+'</b><span>'+L("আজ কততম দিন","Current day")+'</span></div>'
   +'<div class="tile"><b>'+n(full)+'</b><span>'+L("পূর্ণ সম্পন্ন দিন","Perfect days")+'</span></div>'
   +'<div class="tile"><b>'+(passed?n(sofar)+"%":"–")+'</b><span>'+L("এ পর্যন্ত গড়","Average so far")+'</span></div></section>';
  h+='<section class="panel"><div class="scroll" style="max-height:60vh;overflow-y:auto"><table><thead><tr><th>'+L("দিন","Day")+'</th>'+c.tasks.map(function(x){return '<th>'+esc(x.name)+'</th>'}).join("")+'<th>%</th></tr></thead><tbody>';
  ds.forEach(function(k,i){
    var a=c.done[i]||[],cnt=c.tasks.filter(function(x){return a.indexOf(x.id)>-1}).length,fut=k>t,pd=parse(k);
    h+='<tr'+(k===t?' class="now"':"")+'><td>'+n(i+1)+' · '+n(pd.getDate())+' '+M()[pd.getMonth()].slice(0,3)+'</td>'
     +c.tasks.map(function(x){return '<td><button class="'+(a.indexOf(x.id)>-1?"on":"")+'" data-ct="'+i+':'+x.id+'"'+(fut?" disabled":"")+' aria-label="'+L("সম্পন্ন চিহ্ন","Mark done")+'">✓</button></td>'}).join("")
     +'<td>'+(fut?"–":n(Math.round(cnt/c.tasks.length*100))+"%")+'</td></tr>';
  });
  return h+'</tbody></table></div></section><div class="row"><button class="btn danger sm" data-act="chdel">'+L("এই চ্যালেঞ্জ মুছুন","Delete this challenge")+'</button></div>';
}

function vSettings(){
  var h='<section class="panel wrap" style="gap:12px"><h3 style="font-size:1.05rem">'+L("অ্যাকাউন্ট ও সিঙ্ক","Account & sync")+'</h3>';
  if(!cloud.on){
    h+='<p class="msg" style="margin:0">'+L("ক্লাউড সিঙ্ক এখনো চালু করা হয়নি। এখন ডেটা শুধু এই ডিভাইসে সেভ হচ্ছে। চালু করতে README.md-এর ধাপ ২ দেখুন।","Cloud sync is not set up yet. Data is saved on this device only. See step 2 in README.md to turn it on.")+'</p>';
  }else if(cloud.user){
    h+='<p class="msg" style="margin:0">'+L("সাইন-ইন করা আছে: ","Signed in as ")+'<b>'+esc(cloud.user.email||"")+'</b>. '+L("অন্য ডিভাইসে একই ইমেইল দিয়ে সাইন-ইন করলে এই ডেটা পাবেন।","Sign in with the same email on another device to get this data.")+'</p><div class="row"><button class="btn" data-act="signout">'+L("সাইন আউট","Sign out")+'</button></div>';
  }else{
    h+='<form id="authf" class="wrap" style="gap:10px"><input type="email" id="au-email" placeholder="Email" autocomplete="email" required aria-label="Email"><input type="password" id="au-pass" placeholder="'+L("পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)","Password (at least 6 characters)")+'" autocomplete="current-password" minlength="6" required aria-label="Password"><div class="row"><button class="btn pri" type="submit" data-mode="in">'+L("সাইন ইন","Sign in")+'</button><button class="btn" type="submit" data-mode="up">'+L("নতুন অ্যাকাউন্ট","Create account")+'</button></div><div class="msg" id="aumsg" role="status">'+esc(cloud.err)+'</div></form>';
  }
  h+='</section><section class="panel wrap" style="gap:12px"><h3 style="font-size:1.05rem">'+L("লক্ষ্য","Goal")+'</h3><label class="wrap" style="gap:4px"><span class="lbl">'+L("কত শতাংশ টাস্ক শেষ হলে দিনটি সফল ধরা হবে (স্ট্রিকের জন্য)","Percent of tasks needed for a day to count as a success (for streaks)")+'</span><input type="number" id="thr" min="1" max="100" value="'+S.threshold+'"></label></section>';
  h+='<section class="panel wrap" style="gap:12px"><h3 style="font-size:1.05rem">'+L("ব্যাকআপ","Backup")+'</h3><div class="row"><button class="btn pri" data-act="export">'+L("ব্যাকআপ ডাউনলোড","Download backup")+'</button><label class="btn" style="cursor:pointer">'+L("ব্যাকআপ থেকে ফেরত আনুন","Restore from backup")+'<input type="file" id="imp" accept=".json,application/json" hidden></label></div><div class="msg" id="bkmsg" role="status"></div></section>';
  h+='<section class="panel wrap" style="gap:12px"><h3 style="font-size:1.05rem">'+L("সব মুছে নতুন করে শুরু","Start over")+'</h3><div class="row" id="resetrow"><button class="btn danger" data-act="reset1">'+L("সব ডেটা মুছুন","Delete all data")+'</button></div></section>';
  return h;
}

function render(){
  var app=document.getElementById("app");
  app.innerHTML=ui.tab==="today"?vToday():ui.tab==="calendar"?vCalendar():ui.tab==="stats"?vStats():ui.tab==="challenge"?vChallenge():vSettings();
  var N=[["today",L("আজ","Today")],["challenge",L("চ্যালেঞ্জ","Challenge")],["calendar",L("ক্যালেন্ডার","Calendar")],["stats",L("পরিসংখ্যান","Stats")],["settings",L("সেটিংস","Settings")]];
  document.getElementById("nav").innerHTML=N.map(function(x){return '<button data-tab="'+x[0]+'" aria-current="'+(ui.tab===x[0])+'">'+x[1]+'</button>'}).join("");
  document.getElementById("tag").textContent=L("প্রতিদিন একটু একটু করে","A little better, every day");
  document.getElementById("lang").textContent=S.lang==="en"?"বাং":"EN";
  document.documentElement.lang=S.lang;
  setSync();
  if(ui.focusNew){var el=document.getElementById("new-task");if(el)el.focus();ui.focusNew=false}
}

/* ---------- events ---------- */
document.addEventListener("click",function(e){
  var el=e.target.closest("button");if(!el)return;
  var d=el.dataset;
  if(el.id==="lang"){
    var old=S.lang;S.lang=old==="en"?"bn":"en";
    if(S.sample){var a=sampleNames(old),b=sampleNames(S.lang);S.tasks.forEach(function(t){var i=a.indexOf(t.name);if(i>-1)t.name=b[i]})}
    save();render();return;
  }
  if(d.tab){ui.tab=d.tab;ui.newCh=false;render();window.scrollTo(0,0);return}
  if(d.tog){toggle(ui.date,d.tog);render();return}
  if(d.del){var t=S.tasks.filter(function(x){return x.id===d.del})[0];if(t){t.archived=today();S.sample=false;save();render()}return}
  if(d.day){ui.date=d.day;ui.tab="today";render();window.scrollTo(0,0);return}
  if(d.ct){var p=d.ct.split(":"),c=curCh();if(c){var a2=(c.done[p[0]]||[]).slice(),i2=a2.indexOf(p[1]);if(i2>-1)a2.splice(i2,1);else a2.push(p[1]);c.done[p[0]]=a2;save();render()}return}
  switch(d.act){
    case "prev":ui.date=addDays(ui.date,-1);render();break;
    case "next":ui.date=addDays(ui.date,1);render();break;
    case "gotoday":ui.date=today();render();break;
    case "editmode":ui.edit=!ui.edit;render();break;
    case "cprev":ui.calM--;if(ui.calM<0){ui.calM=11;ui.calY--}render();break;
    case "cnext":ui.calM++;if(ui.calM>11){ui.calM=0;ui.calY++}render();break;
    case "yprev":ui.statY--;render();break;
    case "ynext":ui.statY++;render();break;
    case "chnew":ui.newCh=true;render();break;
    case "chcancel":ui.newCh=false;render();break;
    case "chdel":el.outerHTML='<span class="row"><span class="hint">'+L("নিশ্চিত?","Sure?")+'</span><button class="btn danger sm" data-act="chdel2">'+L("হ্যাঁ, মুছুন","Yes, delete")+'</button></span>';break;
    case "chdel2":S.challenges=S.challenges.filter(function(x){return x.id!==ui.chId});ui.chId=null;save();render();break;
    case "export":doExport();break;
    case "signout":firebase.auth().signOut();break;
    case "reset1":document.getElementById("resetrow").innerHTML='<span class="hint">'+L("সব টাস্ক ও ইতিহাস মুছে যাবে। নিশ্চিত?","All tasks and history will be deleted. Sure?")+'</span><button class="btn danger" data-act="reset2">'+L("হ্যাঁ, মুছুন","Yes, delete")+'</button><button class="btn" data-act="reset0">'+L("না","No")+'</button>';break;
    case "reset0":render();break;
    case "reset2":var lg=S.lang;S=seed(lg);S.sample=false;S.tasks=[];save();ui.date=today();render();break;
  }
});
document.addEventListener("submit",function(e){
  e.preventDefault();
  var id=e.target.id;
  if(id==="addf"){
    var v=document.getElementById("new-task").value.trim();if(!v)return;
    var t=today();S.tasks.push({id:uid(),name:v,created:ui.date<=t?ui.date:t});S.sample=false;save();ui.focusNew=true;render();
  }
  if(id==="chf"){
    var name=document.getElementById("ch-name").value.trim()||L("৩০ দিনের চ্যালেঞ্জ","30-Day Challenge"),start=document.getElementById("ch-start").value||today();
    var lines=document.getElementById("ch-tasks").value.split("\n").map(function(s){return s.trim()}).filter(Boolean).slice(0,20);
    if(!lines.length)return;
    var c={id:uid(),name:name,start:start,tasks:lines.map(function(x){return {id:uid(),name:x}}),done:{}};
    S.challenges.push(c);ui.chId=c.id;ui.newCh=false;save();render();
  }
  if(id==="authf"){
    var mode=e.submitter&&e.submitter.dataset.mode==="up"?"up":"in",em=document.getElementById("au-email").value.trim(),pw=document.getElementById("au-pass").value,msg=document.getElementById("aumsg");
    msg.textContent=L("অপেক্ষা করুন…","Please wait…");
    var p=mode==="up"?firebase.auth().createUserWithEmailAndPassword(em,pw):firebase.auth().signInWithEmailAndPassword(em,pw);
    p.then(function(){cloud.err=""}).catch(function(er){
      var c=er&&er.code||"";
      cloud.err=c.indexOf("wrong-password")>-1||c.indexOf("invalid-credential")>-1||c.indexOf("user-not-found")>-1?L("ইমেইল বা পাসওয়ার্ড ঠিক নয়।","Wrong email or password."):
        c.indexOf("email-already-in-use")>-1?L("এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট আছে। সাইন ইন করুন।","This email already has an account. Sign in instead."):
        c.indexOf("weak-password")>-1?L("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।","Use a password of at least 6 characters."):
        c.indexOf("network")>-1?L("ইন্টারনেট নেই।","No internet connection."):L("সাইন ইন করা যায়নি। আবার চেষ্টা করুন।","Could not sign in. Try again.");
      var m2=document.getElementById("aumsg");if(m2)m2.textContent=cloud.err;
    });
  }
});
document.addEventListener("change",function(e){
  var t=e.target;
  if(t.dataset&&t.dataset.rename){var x=S.tasks.filter(function(y){return y.id===t.dataset.rename})[0],v=t.value.trim();if(x&&v){x.name=v;S.sample=false;save()}}
  if(t.id==="chsel"){ui.chId=t.value;render()}
  if(t.id==="thr"){var q=parseInt(t.value,10);if(q>=1&&q<=100){S.threshold=q;save()}}
  if(t.id==="imp"&&t.files&&t.files[0]){
    var r=new FileReader(),msg=document.getElementById("bkmsg");
    r.onload=function(){try{var o=JSON.parse(r.result);if(!o||!Array.isArray(o.tasks)||typeof o.log!=="object")throw 0;S=o;if(!S.challenges)S.challenges=[];if(!S.threshold)S.threshold=80;if(!S.lang)S.lang="bn";save();render();document.getElementById("bkmsg").textContent=L("ব্যাকআপ ফেরত এসেছে।","Backup restored.")}catch(er){msg.textContent=L("ফাইলটি পড়া যায়নি। এই অ্যাপের ব্যাকআপ ফাইল বেছে নিন।","Could not read that file. Choose a backup from this app.")}};
    r.readAsText(t.files[0]);
  }
});
function doExport(){
  var blob=new Blob([JSON.stringify(S,null,1)],{type:"application/json"}),a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download="keeprising-backup-"+today()+".json";
  document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
  var m=document.getElementById("bkmsg");if(m)m.textContent=L("ব্যাকআপ ফাইল ডাউনলোড হয়েছে।","Backup file downloaded.");
}

if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})}
persistLocal();render();startCloud();
})();
