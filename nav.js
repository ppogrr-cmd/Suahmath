/* 과목 선택 + 과목 색 — 모든 화면 맨 위 같은 자리에 같은 모양으로 나온다.
   과목을 늘릴 때는 아래 목록에 한 줄만 추가하면 된다.
   [이름, 주소, 대표색, 진한 색(카드 그라데이션), 밝은 색(버튼 위쪽), 그림자 색] */
(function(){
  var SUBJECTS=[
    ["오늘","/",      "#ff7a45","#7a2e10","#ffa94d","#e8590c"],
    ["수학","/math",  "#3b5bdb","#1f2a4d","#4f8cff","#2b44a8"],
    ["영어","/voca/", "#0ca678","#0b4f43","#20c997","#087f5b"],
    ["중국어","/chinese/","#e03131","#6b1414","#ff6b6b","#b02525"],
    ["한자","/hanja/",  "#7048e8","#2b1d63","#9775fa","#5435b8"],
    ["어휘","/eohwi/",  "#f08c00","#6b3a00","#ffc078","#d9480f"],
    ["탐구","/tamgu/",  "#1098ad","#0b4f5c","#66d9e8","#0c8599"],
    ["말랑이","/malang/","#22a78c","#0f4a3e","#4fd1b5","#158069"],
    ["아카이브","/archive/","#9c36b5","#4a1a57","#da77f2","#862e9c"],
    ["학부모","/parent/","#495057","#212529","#868e96","#343a40"]
  ];
  function cur(){
    var p=location.pathname, best=SUBJECTS[0];
    if(p.indexOf("/Suahmath")===0) p="/math";
    if(p.indexOf("/reward")===0) return ["보상","/reward/","#7d6be0","#33276e","#a99bf5","#5b49bd"];
    SUBJECTS.forEach(function(s){ if(s[1]!=="/"&&p.indexOf(s[1].replace(/\/$/,""))===0) best=s });
    return best;
  }
  var c=cur(), r=document.documentElement.style;
  r.setProperty("--subj",c[2]); r.setProperty("--subj-d",c[3]); r.setProperty("--subj-l",c[4]); r.setProperty("--subj-s",c[5]);
  /* 공통 디자인(ui.css): 과목·놀이 화면 전부. 오늘 할 일·학부모 화면은 자기 디자인을 쓴다 */
  var ART={"/math":"math","/voca/":"eng","/chinese/":"zh","/hanja/":"hj","/eohwi/":"eo","/tamgu/":"tg","/malang/":"malang","/archive/":"archive","/reward/":"candy"};
  if(ART[c[1]]){
    document.documentElement.classList.add("ui");
    /* 배너 그림: hero_과목.webp 가 생기면 HERO 에 이름만 넣는다. 없으면 과목 아이콘 */
    var HERO={"/math":"hero_math","/voca/":"hero_eng","/chinese/":"hero_zh","/hanja/":"hero_hj","/eohwi/":"hero_eo","/tamgu/":"hero_tg","/malang/":"hero_malang","/archive/":"hero_archive","/reward/":"hero_candy"};
    r.setProperty("--art",'url("/img/ui/'+(HERO[c[1]]||ART[c[1]])+'.webp?v=1")');
    var lk=document.createElement("link"); lk.rel="stylesheet"; lk.href="/ui.css?v=2"; (document.head||document.documentElement).appendChild(lk);
  }

  /* 맨 위 줄: [🏠 오늘 할 일] 버튼 + 지금 화면 이름. 과목 사이 이동은 '오늘 할 일'에서 한다 */
  var css='.sj{display:flex;align-items:center;gap:8px;flex:0 1 auto;min-width:0;font-family:"Pretendard Variable",Pretendard,-apple-system,system-ui,sans-serif}'+
    '.sj a.home{display:inline-flex;align-items:center;gap:6px;background:#ff7a45;color:#fff;text-decoration:none;font-size:16px;font-weight:900;line-height:1;padding:11px 16px 11px 12px;border-radius:99px;box-shadow:0 3px 0 #e8590c,0 4px 12px rgba(232,89,12,.25);white-space:nowrap}'+
    '.sj a.home:active{transform:translateY(2px);box-shadow:0 1px 0 #e8590c}'+
    '.sj a.home b{font-size:18px;margin-right:-2px;opacity:.85}'+
    '.sj .here{display:inline-flex;align-items:center;gap:7px;background:#fff;border-radius:99px;padding:10px 15px 10px 12px;font-size:16px;font-weight:900;color:var(--subj,#333);box-shadow:0 2px 10px rgba(31,42,77,.12);white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}'+
    '.sj .here img{width:30px;height:30px;margin:-8px -2px -8px -6px}'+
    '.sj .here i{width:9px;height:9px;border-radius:50%;flex:none;background:var(--subj,#333)}';
  /* 연속 기록(🔥)은 사탕 보너스가 없어져서 화면에서 뺀다 */
  css+='#kStreak,#kStreak2,#vStreak,#pStreak,#kStk,#kSpark,.streak{display:none!important}';
  var st=document.createElement("style"); st.textContent=css; (document.head||document.documentElement).appendChild(st);
  var ICON={"/math":"math","/voca/":"eng","/chinese/":"zh","/hanja/":"hj","/eohwi/":"eo","/tamgu/":"tg","/malang/":"malang","/archive/":"archive","/reward/":"candy"};
  function draw(){
    Array.prototype.forEach.call(document.querySelectorAll("[data-subjects]"),function(el){
      el.className="sj";
      el.innerHTML='<a class="home" href="/"><b>‹</b>🏠 오늘 할 일</a>'+(c[1]==="/"?'':'<span class="here">'+(ICON[c[1]]?'<img src="/img/ui/'+ICON[c[1]]+'.webp?v=1" alt="">':'<i></i>')+c[0]+'</span>');
    });
  }
  /* ===== 보상 사탕(수아 아명 Candy): 과목 선택 줄 오른쪽 끝에 🍬 개수, 누르면 보상 화면 ===== */
  var COIN_CSS='.coin{flex:none;display:inline-flex;align-items:center;gap:4px;background:#fff;border-radius:99px;padding:8px 12px;'+
    'font:800 15px "Pretendard Variable",Pretendard,-apple-system,system-ui,sans-serif;color:#5b49bd;text-decoration:none;box-shadow:0 2px 10px rgba(31,42,77,.12)}'+
    '.coin.pop{animation:coinPop .9s ease}@keyframes coinPop{30%{transform:scale(1.35)}}'+
    '@media (max-width:430px){.coin{padding:7px 10px;font-size:14px}}'+
    '@media (max-width:430px){.sj a.home{font-size:15px;padding:10px 13px 10px 10px}.sj .here{font-size:15px;padding:9px 12px 9px 10px}}'+
    '@media (max-width:360px){.sj a.home{font-size:14px;padding:9px 11px 9px 9px}.sj .here{font-size:14px}.coin,.k-pill{padding:6px 8px!important;font-size:13px!important}}';
  var st2=document.createElement("style"); st2.textContent=COIN_CSS; (document.head||document.documentElement).appendChild(st2);
  function lsGet(k){ try{ return JSON.parse(localStorage.getItem(k)) }catch(e){ return null } }
  function lsSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)) }catch(e){} }
  function showCoin(n,pop){
    Array.prototype.forEach.call(document.querySelectorAll("[data-subjects]"),function(nav){
      var bar=nav.parentElement, a=bar.querySelector("a.coin");
      if(!a){ a=document.createElement("a"); a.className="coin"; a.href="/reward/"; bar.appendChild(a); }
      a.textContent="🍬 "+(n==null?"–":n);
      if(pop){ a.classList.remove("pop"); void a.offsetWidth; a.classList.add("pop"); }
    });
  }
  function refreshCoin(){
    fetch("/api/reward",{cache:"no-store"}).then(function(r){ return r.ok?r.json():null }).then(function(j){
      if(j){ window.STUDY&&STUDY.setRest&&STUDY.setRest(j.rest); lsSet("coinBal",j.bal); showCoin(j.bal) } }).catch(function(){});
  }
  /* 미션을 끝낸 날 한 번 부른다. 같은 과목·같은 날은 서버가 한 번만 준다.
     s: "math" | "eng" | "zh" | "hj" | "eo" | "tg", d: 그날 날짜, hist: 예전에 미션을 한 날들(연속 계산용) */
  var sent={};
  window.rewardEarn=function(s,d,hist,pct){
    XTRA.mission(s,d);
    var key=s+":"+d; if(sent[key]) return; sent[key]=1;
    var done=lsGet("coinSent")||{}; var first=!done[key];
    fetch("/api/reward",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({op:"earn",s:s,d:d,hist:hist||[],pct:pct})})
      .then(function(r){ return r.ok?r.json():null }).then(function(j){
        if(!j){ sent[key]=0; return }
        done[key]=1; lsSet("coinSent",done); lsSet("coinBal",j.bal); showCoin(j.bal, first); XTRA.claim();
        if(first){
          var got=(j.ledger||[]).filter(function(x){ return x.s===s && x.d===d });
          var n=got.reduce(function(a,x){ return a+(x.n||0) },0), bon=got.filter(function(x){ return x.k==="b" })[0];
          candyParty(n, j.bal, bon);
        }
      }).catch(function(){ sent[key]=0 });
  };
  /* ===== 스스로 더 공부하기 사탕 =====
     · 오늘 계획에 없는 과목의 미션을 끝내거나, 미션을 끝낸 과목을 더 풀면(수학·중국어·탐구 5개, 영어·한자·어휘 10개, 그중 70% 이상 맞기) 사탕 1개
     · 오늘 계획한 패드 과목을 다 끝내야 받는다(먼저 더 했으면 기다렸다가 준다) · 같은 과목은 하루 1번, 하루 2개까지(서버가 센다)
     · 2초 안에 찍은 답은 세지 않는다 */
  window.XTRA=(function(){
    var K="xtra-day", N={math:5,zh:5,tg:5,eng:10,hj:10,eo:10}, busy=false;
    function get(){ var d=STUDY.ymd(), o=lsGet(K); return o&&o.d===d?o:{d:d,q:{},ok:{},base:{},pend:{},got:{}} }
    function put(o){ lsSet(K,o) }
    function check(o,s){ var b=o.base[s]; if(!b||o.got[s]||o.pend[s]) return; var q=(o.q[s]||0)-b[0], ok=(o.ok[s]||0)-b[1]; if(q>=N[s]&&ok/q>=0.7) o.pend[s]=1 }
    function q(s,ok,fast){ if(!N[s]||fast) return; var o=get(); o.q[s]=(o.q[s]||0)+1; if(ok) o.ok[s]=(o.ok[s]||0)+1; check(o,s); put(o); if(o.pend[s]) claim() }
    /* 그 과목의 오늘 미션이 끝났을 때 */
    function mission(s,d){ var o=get(); if(o.d!==d||!N[s]) return; if(!o.base[s]){ o.base[s]=[o.q[s]||0,o.ok[s]||0]; if(STUDY.plan(d).indexOf(s)<0&&!o.got[s]) o.pend[s]=1; put(o) } }
    function claim(){
      var o=get(), s=Object.keys(o.pend).filter(function(k){ return !o.got[k] })[0]; if(!s||busy) return; busy=true;
      fetch("/api/reward",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({op:"extra",s:s,d:o.d,need:STUDY.plan(o.d)})})
        .then(function(r){ return r.json().then(function(j){ return [r.status,j] }) }).then(function(a){
          busy=false; var j=a[1]||{}, n=get(); if(a[0]===409&&j.error==="mission-first"){ if(!n.told){ n.told=1; put(n); say("🌟 더 공부했구나! 오늘 미션을 다 하면 🍬를 받아요") } return }
          if(a[0]===200||(a[0]===409&&j.error==="day-max")){ n.got[s]=1; delete n.pend[s]; put(n);
            if(a[0]===200&&j.gave){ lsSet("coinBal",j.bal); showCoin(j.bal,true); say("🌟 스스로 더 공부했어! 🍬 +1") }
            if(Object.keys(n.pend).length) claim() } }).catch(function(){ busy=false });
    }
    function say(t){ var e=document.createElement("div"); e.textContent=t; e.setAttribute("role","status");
      e.style.cssText='position:fixed;left:50%;top:calc(18px + env(safe-area-inset-top));transform:translateX(-50%);z-index:10000;background:#5b49bd;color:#fff;border-radius:99px;padding:14px 24px;font:400 19px "Jua","Pretendard Variable",sans-serif;box-shadow:0 8px 26px rgba(0,0,0,.25);max-width:92vw;text-align:center;pointer-events:none';
      document.body.appendChild(e); setTimeout(function(){ if(e.parentNode) e.parentNode.removeChild(e) },4500) }
    return {q:q,mission:mission,claim:claim};
  })();
  /* 미션을 끝내면 사탕이 쏟아지고, 받은 개수를 크게 보여 준다 */
  var PARTY_CSS='.cp{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(243,240,255,.85);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);animation:cpIn .25s ease}'+
    '@keyframes cpIn{from{opacity:0}}'+
    '.cp .rain{position:absolute;top:-60px;font-size:34px;animation:cpFall linear forwards}'+
    '@keyframes cpFall{to{transform:translateY(110vh) rotate(540deg)}}'+
    '.cp .box{position:relative;background:#fff;border-radius:30px;padding:26px 30px 22px;text-align:center;box-shadow:0 14px 40px rgba(92,70,190,.26);animation:cpPop .5s cubic-bezier(.2,1.6,.4,1)}'+
    '@keyframes cpPop{from{transform:scale(.4)}}'+
    '.cp .big{background:none!important;box-shadow:none!important;padding:0!important;font-size:84px;line-height:1;animation:cpWig 1.2s ease-in-out infinite}'+
    '@keyframes cpWig{25%{transform:rotate(-12deg) scale(1.08)}75%{transform:rotate(12deg) scale(1.08)}}'+
    '.cp h2{margin:10px 0 4px;font:400 30px "Jua","Pretendard Variable",sans-serif;color:#5b49bd}'+
    '.cp p{margin:4px 0 0;font:700 15px "Pretendard Variable",Pretendard,sans-serif;color:#4a5170}'+
    '.cp .bn{display:inline-block;margin-top:8px;padding:6px 12px;border-radius:99px;background:#f1edff;color:#5b49bd;font:800 14px "Pretendard Variable",sans-serif}'+
    '.cp .ok{margin-top:16px;border:0;border-radius:16px;padding:12px 26px;background:linear-gradient(180deg,#a99bf5,#7d6be0);color:#fff;font:400 19px "Jua",sans-serif;box-shadow:0 4px 0 #5b49bd}';
  var st3=document.createElement("style"); st3.textContent=PARTY_CSS; (document.head||document.documentElement).appendChild(st3);
  /* 미션을 끝내면 '오늘 할 일'로 바로 돌아갈 수 있게 */
  var HOMEBTN='<a class="ok gohome" href="/" style="display:block;text-decoration:none;background:linear-gradient(180deg,#ffa94d,#ff7a45);box-shadow:0 4px 0 #e8590c">🏠 오늘 할 일로 가기</a><button class="ok stay" style="display:block;width:100%;margin-top:10px;background:#f1f3f5;color:#868e96;box-shadow:none;font-size:16px;padding:10px">여기서 더 할래요</button>';
  function candyParty(n,bal,bon){
    var el=document.createElement("div"); el.className="cp";
    var rain="", kinds=["🍬","🍭","🍬","🍬","🍭"];
    for(var i=0;i<26;i++) rain+='<span class="rain" style="left:'+(Math.random()*96)+'%;animation-duration:'+(1.8+Math.random()*1.6).toFixed(2)+'s;animation-delay:'+(Math.random()*1.2).toFixed(2)+'s">'+kinds[i%5]+'</span>';
    if(!n){   // 평일: 사탕 없이 완료 축하만
      el.innerHTML='<div class="box"><div class="big"><img src="/img/ui/party.webp?v=1" alt="" style="width:110px;height:110px"></div><h2>오늘 미션 완료!</h2><p>일요일 복습 퀴즈를 잘 풀면 과목마다 사탕을 받아요 🍬</p>'+HOMEBTN+'</div>';
      document.body.appendChild(el);
      var c0=function(){ if(el.parentNode) el.parentNode.removeChild(el) };
      el.addEventListener("click",function(e){ if(e.target.closest(".ok")||!e.target.closest(".box")) c0() }); return;
    }
    el.innerHTML=rain+'<div class="box"><div class="big"><img src="/img/ui/candy.webp?v=1" alt="" style="width:110px;height:110px"></div><h2>사탕 +'+n+'개!</h2>'+
      (bon?'<div class="bn">🔥 '+bon.run+'일 연속 보너스 +'+bon.n+'</div>':'')+
      '<p>지금 모은 사탕 <b>'+bal+'개</b></p>'+HOMEBTN+'</div>';
    document.body.appendChild(el);
    var close=function(){ if(el.parentNode) el.parentNode.removeChild(el) };
    el.addEventListener("click",function(e){ if(e.target.closest(".ok")||!e.target.closest(".box")) close() });
  }
  window.coinRefresh=refreshCoin;
  /* ===== 공통 부품 — 과목 화면의 '오늘의 미션' 카드를 모두 같은 모양으로 =====
     UI.steps([{t:"새 단어 5개", s:"보고 듣고 따라 말하기", n:2, of:5}, {t:"…", ok:true}])  ① ② 할 일 줄
     UI.bar(퍼센트)  진행 막대 · UI.note(글)  아래 작은 안내 */
  window.UI={
    steps:function(a){
      var num="①②③④⑤";
      return '<div class="ui-steps">'+a.map(function(x,i){
        var ok=x.of?(x.n||0)>=x.of:!!x.ok;
        return '<div class="ui-step'+(ok?' ok':'')+'"><i>'+(ok?'✓':num.charAt(i))+'</i><div class="t"><b>'+x.t+'</b>'+(x.s?'<small>'+x.s+'</small>':'')+'</div>'+
          (x.of?'<em>'+Math.min(x.n||0,x.of)+' / '+x.of+'</em>':ok?'<em>끝</em>':'')+'</div>';
      }).join("")+'</div>';
    },
    bar:function(p){ p=Math.max(0,Math.min(100,Math.round(p||0))); return '<div class="ui-bar"><i style="width:'+p+'%"></i></div>' },
    note:function(t){ return t?'<p class="ui-note">'+t+'</p>':'' }
  };
  /* 평일·주말 미션 (2026-12-23부터) — 과목 화면에서 함께 쓴다 */
  window.STUDY={
    FROM:"2026-12-23",
    ymd:function(t){ return new Date((t||Date.now())+9*3600e3).toISOString().slice(0,10) },
    /* 요일별 커리큘럼 (2026-12-25부터): 학원 가는 월·화·수·금은 가볍게 2~3과목, 목요일은 4과목, 토요일은 밖에서 하므로 말하기 없는 3과목(수학·한자·탐구, 종이 수학 4장은 없음), 일요일은 한 주 복습 퀴즈.
       영어·중국어는 소리 내어 말해야 하니 토요일에 넣지 않는다.
       키: math 수학 · eng 영어 · zh 중국어 · hj 한자 · eo 어휘 · tg 탐구. 요일은 0=일 … 6=토 */
    PLAN_FROM:"2026-12-25",
    ALL:["math","eng","zh","hj","eo","tg"],
    PLAN:{0:["math","eng","zh","hj","eo","tg"],1:["math","eng"],2:["zh","hj","eo"],3:["math","eng"],4:["math","zh","hj","eo"],5:["eng","zh"],6:["math","hj","tg"]},
    /* 특별한 날: 12/28(월) 들이와 무게 시험 전까지는 수학을 매번 넣는다 */
    SPECIAL:{"2026-12-25":["math","hj","eo"],"2026-12-27":["math","eng","hj"]},
    /* 여행·공휴일 등 모두 쉬는 날 [시작, 끝, 이름] — 학부모 탭에서 넣고, 서버(/api/reward 의 rest)에서 받아 기기에 적어 둔다 */
    REST:(function(){ try{ var x=JSON.parse(localStorage.getItem("studyRest")); if(Array.isArray(x)) return x }catch(e){} return [["2026-12-31","2027-01-04","나고야 여행"]] })(),
    setRest:function(L){ if(!Array.isArray(L)) return; STUDY.REST=L; try{ localStorage.setItem("studyRest",JSON.stringify(L)) }catch(e){} },
    dow:function(d){ return new Date((d||STUDY.ymd())+"T12:00:00Z").getUTCDay() },
    trip:function(d){ d=d||STUDY.ymd(); var r=STUDY.REST.filter(function(x){ return d>=x[0]&&d<=x[1] })[0]; return r?r[2]:"" },
    /* 여행: 패드를 들고 가므로 패드 미션은 평소대로, 종이 공부만 쉰다 */
    away:function(d){ return /여행/.test(STUDY.trip(d)) },
    plan:function(d){ d=d||STUDY.ymd(); if(d<STUDY.PLAN_FROM) return STUDY.ALL; if(STUDY.trip(d)&&!STUDY.away(d)) return []; return STUDY.SPECIAL[d]||STUDY.PLAN[STUDY.dow(d)] },
    /* 복습 퀴즈 날: 2026-12-24까지는 토·일, 그 뒤로는 일요일만 */
    isWeekend:function(d){ d=d||STUDY.ymd(); var w=STUDY.dow(d); return w===0||(w===6&&d<STUDY.PLAN_FROM) },
    /* 까먹을 때쯤(약 1주·3주·2달 전) 배운 것을 먼저, 없으면 5일 넘은 것 중에서 n개. list=[{id,d}] d=배운 날 */
    old:function(list,n){ var t=STUDY.ymd(), age=function(d){ return Math.round((new Date(t+"T12:00:00Z")-new Date(d+"T12:00:00Z"))/864e5) };
      var a=list.map(function(x){ var g=age(x.d); return {id:x.id,g:g,p:(g>=5&&g<=9)||(g>=18&&g<=25)||(g>=53&&g<=67)?0:1,r:Math.random()} }).filter(function(x){ return x.g>=5 });
      a.sort(function(x,y){ return x.p-y.p||x.r-y.r }); return a.slice(0,n).map(function(x){ return x.id }) },
    /* 말하지 않는 날: 토요일은 밖에서 공부해서 소리 내어 말하기가 쑥스럽다 → 듣고 쓰기·순서 맞추기로 바꾼다 */
    quiet:function(d){ d=d||STUDY.ymd(); return d>=STUDY.PLAN_FROM&&STUDY.dow(d)===6 },
    on:function(d){ return (d||STUDY.ymd())>=STUDY.FROM },
    weekend:function(d){ return STUDY.on(d)&&STUDY.isWeekend(d) },
    weekday:function(d){ return STUDY.on(d)&&!STUDY.isWeekend(d) },
    /* 일요일이면 그 주 월~토, 평일이면 이번 주 월요일부터 어제까지 */
    weekDays:function(d){ d=d||STUDY.ymd(); var t=new Date(d+"T12:00:00Z"), w=(t.getUTCDay()+6)%7, a=[];
      for(var i=0;i<6;i++){ var x=new Date(t.getTime()+(i-w)*864e5).toISOString().slice(0,10); if(x<d) a.push(x) } return a },
    prevDay:function(d){ return new Date(new Date((d||STUDY.ymd())+"T12:00:00Z").getTime()-864e5).toISOString().slice(0,10) }
  };
  /* '오늘 할 일'에서 카드를 누르면 ?go=mission 으로 들어온다 → 그 과목의 오늘 미션을 바로 연다 */
  var GO={"/math":"#kGo","/Suahmath":"#kGo","/voca":"[data-go=mission]","/chinese":"[data-go=wkq],[data-go=daily]","/hanja":"#goBtn","/eohwi":"[data-act=wkq],#cToday [data-day]","/tamgu":"#goM"};
  function autoGo(){
    if(!/[?&]go=mission/.test(location.search)) return;
    try{ history.replaceState(null,"",location.pathname+location.hash) }catch(e){}
    var k=Object.keys(GO).filter(function(x){ return location.pathname.indexOf(x)===0 })[0]; if(!k) return;
    var n=0, t=setInterval(function(){
      var b=null; GO[k].split(",").some(function(q){ var e=document.querySelector(q); if(e&&e.offsetParent!==null){ b=e; return true } });
      if(b){ clearInterval(t); b.click() } else if(++n>40) clearInterval(t);
    },150);
  }
  function boot(){ draw(); showCoin(lsGet("coinBal")); refreshCoin(); autoGo() }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();
  document.addEventListener("visibilitychange",function(){ if(!document.hidden) refreshCoin() });
})();
