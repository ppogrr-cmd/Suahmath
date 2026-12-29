/* 📄 종이 시험지 만들기·채점 (학부모용)
   - 문제는 박수학 문제 창고에서 고르고, 시험지와 채점 결과는 수학 기록 묶음(_g.pp)에 넣어 모든 기기에서 같이 쓴다.
     _g.pp=[{id, c 만든 때, d 날짜, n 이름, q:[문제 id…], t 고친 때, g:{d,t,r 맞은 수,w:[틀린 id],b:[안 푼 id],wn:[틀린 개념 이름],c 새로 정복,p:{id:이전 기록}}}]
   - 채점: 맞음 = 힌트 없이 한 번에 맞힌 것과 같음(초록 → ⭐), 틀림 = 다시 풀 문제 + 개념 기록. 모의고사(mock.js)는 틀린 문제만 앱에 나타난다. */
window.PAPER=function(A){
  var pin=""; try{ pin=sessionStorage.getItem("parent-pin")||"" }catch(e){}
  if(!pin){ location.replace("/parent/"); return }
  var esc=A.esc, box=document.createElement("div"), V="list", CUR=null, MARK={}, CFG={n:2,m:"auto"}, SET=[], MSG="";
  var st=document.createElement("style"); st.textContent=
  '.ppw{position:fixed;inset:0;z-index:120;background:#f1f3f5;overflow:auto;-webkit-overflow-scrolling:touch;color:#212529;font-family:"Pretendard Variable",Pretendard,-apple-system,sans-serif}.ppw .in{max-width:720px;margin:0 auto;padding:calc(14px + env(safe-area-inset-top)) 16px 120px}'+
  '.ppw .tp{display:flex;align-items:center;gap:10px;margin-bottom:12px}.ppw .tp b{font-size:21px;flex:1}.ppw .bk{border:0;background:#fff;border-radius:12px;padding:10px 14px;font-weight:700;font-size:15px;color:#495057;box-shadow:0 1px 4px rgba(0,0,0,.08)}'+
  '.ppw .cd{background:#fff;border-radius:18px;padding:16px;margin-bottom:12px;box-shadow:0 2px 10px rgba(0,0,0,.05)}.ppw .cd h3{margin:0 0 6px;font-size:17px}.ppw p{margin:4px 0;font-size:14.5px;line-height:1.55;color:#495057}'+
  '.ppw .ch{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.ppw .ch button{border:2px solid #dee2e6;background:#fff;border-radius:12px;padding:9px 13px;font:700 14.5px/1.2 inherit;color:#495057}.ppw .ch button.on{border-color:#3b5bdb;background:#edf2ff;color:#364fc7}'+
  '.ppw .go{display:block;width:100%;border:0;border-radius:16px;padding:16px;font:800 17px/1.2 inherit;background:#3b5bdb;color:#fff;margin-top:10px}.ppw .go.s{background:#e9ecef;color:#343a40}.ppw .go:disabled{opacity:.45}'+
  '.ppw .li{display:flex;gap:10px;align-items:center;padding:11px 0;border-top:1px solid #f1f3f5}.ppw .li .no{flex:0 0 26px;font-weight:800;color:#3b5bdb;text-align:center}.ppw .li .tx{flex:1;min-width:0;font-size:15px;font-weight:700;line-height:1.35}.ppw .li small{display:block;font-weight:600;color:#868e96;font-size:12.5px;margin-top:2px}.ppw .li button{border:0;background:#f1f3f5;border-radius:10px;padding:8px 11px;font:700 13.5px/1.2 inherit;color:#495057;white-space:nowrap}'+
  '.ppw .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:8px;margin:12px 0}.ppw .gr button{border:0;border-radius:14px;height:62px;font:800 20px/1.1 inherit;background:#e7f5ff;color:#1864ab}.ppw .gr button small{display:block;font-size:12px;font-weight:700}.ppw .gr button.w{background:#ffe3e3;color:#c92a2a}.ppw .gr button.b{background:#f1f3f5;color:#868e96}'+
  '.ppw .er{color:#c92a2a;font-weight:700}.ppw .okm{color:#2b8a3e;font-weight:700}.ppw .tag{display:inline-block;border-radius:8px;padding:3px 8px;font-size:12.5px;font-weight:800;background:#fff3bf;color:#a15c00}.ppw .tag.g{background:#ebfbee;color:#2b8a3e}'+
  '#ppM{position:absolute;left:-9999px;top:0;width:328px;font-size:15.4px;line-height:1.6;visibility:hidden}'+
  '@media print{.ppw,.k-nav,#ppM{display:none!important}body{overflow:visible!important;padding:0!important}#printArea .pg2{display:grid;grid-template-columns:1fr 1fr;column-gap:9mm;font-size:11.5pt;line-height:1.6;color:#000}#printArea .pg2>div{min-height:106mm;break-inside:avoid;page-break-inside:avoid;position:relative;padding:3mm 0 11mm;border-bottom:.2mm solid #bbb}#printArea .pg2 .an{position:absolute;right:0;bottom:3mm;font-size:11pt}#printArea .pg2 .an i{display:inline-block;width:38mm;border-bottom:.3mm solid #000;font-style:normal}#printArea .ph{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:.6mm solid #000;padding-bottom:2mm;margin-bottom:1mm;font-size:11pt;position:relative}#printArea .ph:before{content:"";position:absolute;left:50%;top:0;height:4mm;border-left:.2mm solid #999}#printArea .ph b{font-size:15pt}#printArea{word-break:keep-all}#printArea .an2{break-before:page;page-break-before:always}#printArea .an2 li{font-size:10.5pt;line-height:1.5;margin-bottom:1.6mm}#printArea .bx{background:none!important}#printArea .pg2 svg{max-height:62mm}}';
  document.head.appendChild(st); box.className="ppw"; document.body.appendChild(box); document.body.style.overflow="hidden";
  var ms=document.createElement("div"); ms.id="ppM"; document.body.appendChild(ms);
  var md=function(d){ return (+d.slice(5,7))+"/"+(+d.slice(8)) }, uc=function(it){ return (A.CMAP[it.n]||"").split(":")[0] };
  var gg=function(){ var g=A.G(); g.pp=g.pp||[]; return g };
  var MK=(window.MOCK||{}).Q||[], EXAM=[1,2,3].map(function(e){ return {id:"mock"+e,n:"4-1 모의고사 "+e+"회",q:MK.slice((e-1)*20,e*20).map(function(x){ return "s"+x.n }),mock:1} });
  var SRC={}; MK.forEach(function(x){ SRC["s"+x.n]={id:"s"+x.n,n:x.n,title:x.t,unit:x.u,src:x.s,q:x.q,q0:x.q,ans:A.EXTRA[x.n].a} });
  function look(id){ return A.byId(id)||SRC[id]||null }
  function getSet(id){ return gg().pp.filter(function(x){ return x.id===id })[0]||EXAM.filter(function(x){ return x.id===id })[0] }

  /* ---------- 서버: 먼저 받아 합치고, 저장이 된 것을 확인한다 ---------- */
  function pull(){ return fetch("/api/sync?code="+A.key,{cache:"no-store"}).then(function(r){ if(!r.ok) throw 0; return r.json() }).then(function(j){ A.absorb(j) }) }
  function push(){ A.saveProg(); return fetch("/api/sync?code="+A.key,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(A.prog())}).then(function(r){ if(!r.ok) throw 0 }) }

  /* ---------- 문제 고르기 ---------- */
  var days=function(t){ return t?(Date.now()-t)/864e5:999 };
  function fits(it){ ms.innerHTML='<div class="q">'+body(it)+'</div>'; return ms.offsetHeight<=310 }
  function pool(){
    var g=gg(), used={}, ac=A.acadCodes(), t=A.isoDay(0), test={};
    A.acadOn().forEach(function(a){ if(a.test&&t<=a.test.until) a.test.g.forEach(function(x){ x.c.forEach(function(c){ test[c]=1 }) }) });
    if(t<="2027-01-09") test["4-1-3"]=1;
    g.pp.forEach(function(x){ if(days(x.c)<10&&!x.mock) x.q.forEach(function(q){ used[q]=1 }) });
    var wk={}; Object.keys(g.wkw||{}).forEach(function(d){ var p=d.split("-"); if((Date.now()-new Date(+p[0],p[1]-1,+p[2]).getTime())/864e5<8) g.wkw[d].forEach(function(x){ wk[x]=1 }) });
    var out=[]; A.items().forEach(function(it){
      if(it.lamp==="done"||!it.ans||used[it.id]) return; var c=A.CMAP[it.n]||"", u=uc(it), ch=(g.ch||{})[(window.LESSON&&LESSON.keyOf(c,it.title))||c], s=0, why="";
      if(CFG.m==="test"&&!/^4-1-[123]$/.test(u)) return; if(CFG.m==="move"&&u!=="4-1-4") return; if(CFG.m==="week"&&!(wk[it.id]||(it.lamp==="again"&&days(it.last)<8))) return;
      if(it.lamp==="green"&&days(it.last)<2) return;
      if(it.lamp==="again"){ s=60+Math.min(it.again,5)*8; why="틀린 적 "+Math.max(1,it.again)+"번" } else if(it.lamp==="green"){ s=24; why="한 번 더 맞히면 정복 ⭐" } else { s=20; why="아직 안 푼 문제" }
      if(ac[c]){ s+=26; if(it.lamp!=="again") why="학원에서 연습하라고 한 개념" } if(test[c]||test[u]){ s+=20; if(it.lamp==="red") why="시험 범위" }
      if(ch&&(ch.a||[]).filter(function(x){ return !x }).length>=2){ s+=20; why="요즘 자주 틀리는 개념" }
      if(u.charAt(0)==="3"&&it.lamp!=="again") s-=20;
      out.push({it:it,c:c,u:u,s:s-A.hardness(it)*3+Math.random()*14,why:why}) });
    return out }
  function pick(n){
    var P=pool(), R=[], cc={}, cu={}, gr=0;
    while(R.length<n&&P.length){ var b=-1,bs=-1e9; P.forEach(function(x,i){ var v=x.s-(cc[x.c]||0)*36-(cu[x.u]||0)*7-(x.it.lamp==="green"&&gr>=Math.ceil(n/4)?60:0); if(v>bs){ bs=v; b=i } });
      var x=P.splice(b,1)[0]; if(!fits(x.it)) continue; cc[x.c]=(cc[x.c]||0)+1; cu[x.u]=(cu[x.u]||0)+1; if(x.it.lamp==="green") gr++; R.push(x) }
    return R.sort(function(a,b){ return A.hardness(a.it)-A.hardness(b.it)||(a.it.lamp==="again")-(b.it.lamp==="again") }) }
  function swap(i){ var have={}; SET.forEach(function(x){ have[x.it.id]=1 }); var L=pick(SET.length+8).filter(function(x){ return !have[x.it.id] }); if(L.length){ SET[i]=L[Math.floor(Math.random()*Math.min(4,L.length))] } else MSG="바꿀 문제가 더 없어요"; draw() }

  /* ---------- 인쇄 ---------- */
  function body(it){ if(it.dr&&window.GD){ var z=it.dr.N[0]>8?18:it.dr.P.length>2?15:22; return it.q0+(it.dr.P.some(function(p){ return p.show||p.dots })?GD.svg(it.dr,"show",z):GD.svg({N:it.dr.N,P:it.dr.P.map(function(p){ return {t:p.t} })},"show",z)) } return it.q }
  function fill(x){ var L=x.q.map(look).filter(Boolean), h=function(t){ return '<div class="ph"><span><b>'+esc(t)+'</b> · '+md(x.d)+'</span><span>'+(t.indexOf("답")<0?'이름 ____________ &nbsp; ______ / '+L.length:"아빠·엄마용")+'</span></div>' };
    document.getElementById("printArea").innerHTML=h("수학 종이 시험지")+'<div class="pg2">'+L.map(function(it,i){ return '<div><b style="font-size:14pt;margin-right:2mm">'+(i+1)+'</b><span class="q">'+body(it)+'</span>'+(it.dr?"":'<div class="an">답 <i></i></div>')+'</div>' }).join("")+'</div>'+
      '<div class="an2">'+h("답지")+'<ol>'+L.map(function(it){ return '<li><b>'+esc(it.ans)+'</b>'+(it.ansFig||"")+' <span style="color:#555">— '+esc(it.title)+(it.src?' ('+esc(it.src)+')':'')+'</span></li>' }).join("")+'</ol></div>' }
  function print(x){ fill(x); window.print() }

  /* ---------- 채점 반영 ---------- */
  function apply(x){
    var P=A.prog(), g=gg(), now=Date.now(), old=x.g||null, gr={d:A.isoDay(0),t:now,r:0,w:[],b:[],wn:[],c:0,p:{},h:{}}, chg={};
    if(old&&old.h) Object.keys(old.h).forEach(function(k){ var h=(g.ch||{})[k]; if(h&&h.t===old.t){ h.a=old.h[k].slice() } });   // 다시 채점: 개념 기록도 채점 전으로
    x.q.forEach(function(id,i){
      var m=MARK[i]||"o", mock=!!SRC[id], p=P[id]?JSON.parse(JSON.stringify(P[id])):null, om=old?(old.w.indexOf(id)>=0?"w":old.b.indexOf(id)>=0?"b":"o"):"";
      // 다시 채점: 그 뒤로 앱에서 풀지 않았으면 채점 전 기록으로 되돌리고 새로 매긴다
      if(old){ if(p&&p.last===old.t) p=old.p[id]?JSON.parse(JSON.stringify(old.p[id])):null; else if(om===m){ gr.p[id]=old.p[id]||null; tally(); if(m!=="b"){ var c0=A.CMAP[+id.slice(1)], i0=look(id); if(c0&&i0) con(c0,i0,m) } return } }
      gr.p[id]=p; var it=look(id), c=A.CMAP[+id.slice(1)]||"", q=p?JSON.parse(JSON.stringify(p)):{};
      tally();
      if(m==="b"){ if(P[id]&&old){ q.last=now; if(mock&&!p) q.off=1; P[id]=q } return }
      if(m==="o"){ if(mock&&(!p||p.off)){ if(P[id]) P[id]={off:1,last:now}; }
        else { if(q.status==="known"){ q.status="done"; gr.c++ } else if(q.status!=="done") q.status="known"; q.last=now; P[id]=q } }
      else { q.status="wrong"; q.again=(q.again||0)+1; q.wrongCount=(q.wrongCount||1)+1; q.last=now; delete q.off; P[id]=q;
        var t=A.dayStr(0); g.wkw=g.wkw||{}; g.wkw[t]=g.wkw[t]||[]; if(g.wkw[t].indexOf(id)<0) g.wkw[t].push(id) }
      if(c&&it) con(c,it,m);
      function con(c,it,m){ var k=(window.LESSON&&LESSON.keyOf(c,it.title))||c; g.ch=g.ch||{}; var h=g.ch[k]=g.ch[k]||{a:[]}, cn=A.conceptOf(it.n); if(!chg[k]) gr.h[k]=h.a.slice(); chg[k]=1; h.n=(window.LESSON&&LESSON.L[k])?LESSON.L[k].t:(cn?cn.name:it.unit); (h.z=h.z||[]).push(m==="o"?1:0); h.t=now }
      function tally(){ var it=look(id); if(m==="o") gr.r++; else if(m==="b") gr.b.push(id); else { gr.w.push(id); if(it){ var c=A.CMAP[it.n]||"", k=window.LESSON&&LESSON.keyOf(c,it.title), nm=k&&LESSON.L[k]?LESSON.L[k].t:it.title; if(gr.wn.indexOf(nm)<0) gr.wn.push(nm) } } }
    });
    // 한 장 안에서는 틀린 것이 뒤로 가게 넣어, 두 번 넘게 틀린 개념이 묻히지 않게 한다
    Object.keys(chg).forEach(function(k){ var h=g.ch[k]; h.a=h.a.concat(h.z.sort(function(a,b){ return b-a })).slice(-3); delete h.z });
    x.g=gr; x.t=now; if(x.mock&&!x.c){ x.c=now; x.d=gr.d } if(!g.pp.some(function(y){ return y.id===x.id })) g.pp.unshift(x); g.last=now; return gr }

  /* ---------- 화면 ---------- */
  function top(t){ return '<div class="tp"><button class="bk" data-a="'+(V==="list"?"out":"list")+'">← '+(V==="list"?"학부모":"목록")+'</button><b>'+t+'</b></div>' }
  function row(x){ var g=x.g; return '<div class="li"><div class="tx">'+esc(x.n)+(x.mock?"":" · "+x.q.length+"문제")+' '+(g?'<span class="tag g">'+g.r+' / '+x.q.length+'</span>':'<span class="tag">채점 전</span>')+'<small>'+(g?md(g.d)+" 채점"+(g.wn.length?" · 틀린 개념: "+esc(g.wn.slice(0,3).join(", ")):" · 다 맞음 🎉"):x.mock?"PDF 문제지로 풀고 여기서 채점해요":md(x.d)+"에 만들었어요")+'</small></div>'+(x.mock?"":'<button data-a="print" data-i="'+x.id+'">🖨</button>')+'<button data-a="grade" data-i="'+x.id+'" style="'+(g?"":"background:#3b5bdb;color:#fff")+'">'+(g?"고치기":"채점")+'</button></div>' }
  function draw(){
    var h="", g=gg();
    if(V==="list"){
      var mine=g.pp.filter(function(x){ return !x.mock }), mk=EXAM.map(function(x){ return g.pp.filter(function(y){ return y.id===x.id })[0]||x });
      h=top("📄 종이 시험지")+(MSG?'<p class="okm">'+esc(MSG)+'</p>':"")+'<div class="cd"><h3>새 시험지 만들기</h3><p>틀린 문제, 학원에서 지적한 개념, 시험 범위를 섞어 자동으로 골라요. 답지는 맨 뒤에 따로 나와요.</p>'+
        '<div class="ch">'+[["auto","알아서 골라 줘"],["test","4-1 시험 범위"],["week","이번 주 틀린 것"],["move","도형 돌리기·뒤집기"]].map(function(x){ return '<button data-a="m" data-i="'+x[0]+'" class="'+(CFG.m===x[0]?"on":"")+'">'+x[1]+'</button>' }).join("")+'</div>'+
        '<div class="ch">'+[1,2,3].map(function(n){ return '<button data-a="n" data-i="'+n+'" class="'+(CFG.n===n?"on":"")+'">'+n+'장 ('+n*4+'문제)</button>' }).join("")+'</div><button class="go" data-a="make">문제 고르기 ▶</button></div>'+
        '<div class="cd"><h3>만든 시험지</h3>'+(mine.length?mine.slice(0,12).map(row).join(""):"<p>아직 만든 시험지가 없어요.</p>")+'</div><div class="cd"><h3>4-1 모의고사 채점</h3><p>틀린 문제는 앱의 오답 문제로 자동으로 들어가요.</p>'+mk.map(row).join("")+'</div>' }
    if(V==="make"){
      h=top("문제 확인")+(MSG?'<p class="er">'+esc(MSG)+'</p>':"")+'<div class="cd">'+(SET.length<CFG.n*4?'<p class="er">조건에 맞는 문제가 '+SET.length+'개뿐이에요.</p>':"")+SET.map(function(x,i){ return '<div class="li"><span class="no">'+(i+1)+'</span><div class="tx">'+esc(x.it.title)+'<small>'+esc(x.it.unit)+' · '+x.why+'</small></div><button data-a="swap" data-i="'+i+'">바꾸기</button></div>' }).join("")+'</div>'+
        (SET.length?'<button class="go" data-a="save">이대로 시험지 만들기</button>':"")+'<button class="go s" data-a="make">다시 고르기</button>' }
    if(V==="done") h=top("시험지 완성")+'<div class="cd"><h3>'+esc(CUR.n)+' · '+CUR.q.length+'문제</h3><p>A4 문제지 '+Math.ceil(CUR.q.length/4)+'장과 답지가 나와요. 다 풀면 이 화면의 목록에서 <b>채점</b>을 눌러 주세요.</p><button class="go" data-a="print" data-i="'+CUR.id+'">🖨 인쇄하기</button><button class="go s" data-a="list">목록으로</button></div>';
    if(V==="grade"){ var nw=0,nb=0; CUR.q.forEach(function(_,i){ if(MARK[i]==="w") nw++; if(MARK[i]==="b") nb++ });
      h=top(esc(CUR.n)+" 채점")+'<div class="cd"><h3>틀린 번호만 눌러 주세요</h3><p>한 번 누르면 틀림, 두 번 누르면 안 푼 문제, 세 번 누르면 맞음으로 돌아가요.</p><div class="gr">'+CUR.q.map(function(_,i){ var m=MARK[i]||"o"; return '<button data-a="mk" data-i="'+i+'" class="'+(m==="o"?"":m)+'">'+(i+1)+'<small>'+(m==="w"?"✕ 틀림":m==="b"?"안 풂":"○")+'</small></button>' }).join("")+'</div>'+
        '<p><b>'+(CUR.q.length-nw-nb)+' / '+CUR.q.length+'</b> 맞음'+(nw?' · 틀림 '+nw:'')+(nb?' · 안 푼 것 '+nb:'')+'</p>'+(MSG?'<p class="er">'+esc(MSG)+'</p>':"")+'<button class="go" data-a="apply">채점 저장</button></div><div class="cd"><h3>정답</h3>'+CUR.q.map(function(id,i){ var it=look(id); return '<div class="li"><span class="no">'+(i+1)+'</span><div class="tx">'+(it?(it.dr?"그림은 답지를 봐 주세요":esc(it.ans)):"(없는 문제)")+'<small>'+(it?esc(it.title):"")+'</small></div></div>' }).join("")+'</div>' }
    if(V==="res"){ var r=CUR.g; h=top("채점 결과")+'<div class="cd"><h3>'+esc(CUR.n)+' · '+r.r+' / '+CUR.q.length+'</h3>'+(r.wn.length?'<p>틀린 개념: <b>'+esc(r.wn.join(", "))+'</b></p>':'<p>다 맞았어요! 🎉</p>')+(r.c?'<p class="okm">⭐ 새로 정복한 문제 '+r.c+'개</p>':"")+'<p>'+(r.w.length?'틀린 '+r.w.length+'문제는 수아 앱에 다시 나오고, 같은 개념을 두 번 넘게 틀렸으면 다음 수학 미션에서 그 개념 교실이 먼저 열려요.':'맞힌 문제는 정복률에 반영했어요.')+'</p><button class="go" data-a="list">목록으로</button></div>' }
    box.innerHTML='<div class="in">'+h+'</div>'; box.scrollTop=0; MSG="" }
  function busy(b,t){ b.disabled=true; b.textContent=t }
  box.onclick=function(e){ var b=e.target.closest("[data-a]"); if(!b||b.disabled) return; var a=b.dataset.a, i=b.dataset.i;
    if(a==="out") return location.href="/parent/";
    if(a==="list"){ V="list"; return draw() }
    if(a==="m"||a==="n"){ CFG[a]=a==="n"?+i:i; return draw() }
    if(a==="make"){ SET=pick(CFG.n*4); V="make"; return draw() }
    if(a==="swap") return swap(+i);
    if(a==="print") return print(getSet(i));
    if(a==="grade"){ CUR=getSet(i); MARK={}; if(CUR.g) CUR.q.forEach(function(id,k){ if(CUR.g.w.indexOf(id)>=0) MARK[k]="w"; if(CUR.g.b.indexOf(id)>=0) MARK[k]="b" }); V="grade"; return draw() }
    if(a==="mk"){ var y=box.scrollTop; MARK[i]={o:"w",w:"b",b:"o"}[MARK[i]||"o"]; draw(); box.scrollTop=y; return }
    if(a==="save"){ busy(b,"저장하는 중…"); return pull().then(function(){ var now=Date.now(), g=gg(), no=g.pp.filter(function(x){ return !x.mock }).length+1; CUR={id:"p"+now,c:now,t:now,d:A.isoDay(0),n:md(A.isoDay(0))+" 시험지",q:SET.map(function(x){ return x.it.id })}; g.pp.unshift(CUR); g.last=now; return push() }).then(function(){ V="done"; draw() }).catch(function(){ if(CUR){ var g=gg(); g.pp=g.pp.filter(function(x){ return x!==CUR }); A.saveProg() } MSG="저장하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요."; draw() }) }
    if(a==="apply"){ busy(b,"저장하는 중…"); var id=CUR.id, snap;
      return pull().then(function(){ snap=JSON.stringify(A.prog()); CUR=JSON.parse(JSON.stringify(getSet(id))); var g=gg(); g.pp=g.pp.filter(function(x){ return x.id!==id }); g.pp.unshift(CUR); apply(CUR); return push() }).then(function(){ V="res"; draw() })
        .catch(function(){ if(snap){ var P=A.prog(), S=JSON.parse(snap); Object.keys(P).forEach(function(k){ delete P[k] }); Object.assign(P,S); A.saveProg() } MSG="저장하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요."; draw() }) } };
  box.innerHTML='<div class="in">'+top("📄 종이 시험지")+'<div class="cd"><p>수아 기록을 불러오는 중…</p></div></div>';
  pull().then(draw).catch(function(){ box.innerHTML='<div class="in">'+top("📄 종이 시험지")+'<div class="cd"><p class="er">수아 기록을 불러오지 못했어요. 인터넷을 확인하고 이 화면을 다시 열어 주세요.</p></div></div>' });
  window.__pp={pool:pool,pick:pick,cfg:CFG,body:body,look:look,fill:fill};
};
