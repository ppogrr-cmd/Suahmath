/* 🎓 1분 개념 교실 — 자주 틀리는 개념을 그림으로 보고, 직접 해 보고, 확인 문제 2개를 푼다.
   LESSON.keyOf("4-1-4:MV3") → "rot" | "mul" | "div" | ""      LESSON.L[key].t 제목
   LESSON.open(key,{review:다시 확인만, done(맞힌 수 0~2), close()})   숫자·도형은 열 때마다 새로 만든다 */
(function(){
  var MAP={"4-1-4:MV3":"rot","4-1-4:MV4":"rot","4-1-3:MD1":"mul","4-1-3:MD2":"mul","4-1-3:MD4":"div","4-1-3:MD5":"div","4-1-3:MD6":"div"};
  var css='.gyo{position:fixed;inset:0;z-index:95;background:#eef3ff;overflow:auto;-webkit-overflow-scrolling:touch}.gyo .in{max-width:560px;margin:0 auto;padding:14px 16px 60px}'+
  '.gyo .tp{display:flex;align-items:center;gap:10px;margin-bottom:12px}.gyo .x{width:44px;height:44px;border-radius:50%;border:0;background:#fff;font-size:20px;flex:none}.gyo .pb{flex:1;display:flex;gap:5px}.gyo .pb i{flex:1;height:8px;border-radius:4px;background:#d5defa}.gyo .pb i.on{background:#3b5bdb}'+
  '.gyo .tt{display:inline-block;background:#3b5bdb;color:#fff;border-radius:99px;padding:6px 14px;font-weight:800;font-size:14px}.gyo h2{font:400 24px/1.4 "Jua","Pretendard Variable",sans-serif;color:#1f2a4d;margin:12px 0}'+
  '.gyo .cd2{background:#fff;border-radius:24px;padding:20px 14px;text-align:center;box-shadow:0 4px 14px rgba(40,60,140,.08)}.gyo .fb{min-height:30px;margin:14px 4px 0;font-size:17px;font-weight:700;line-height:1.5;color:#364fc7;text-align:center}.gyo .fb.no{color:#d9480f}'+
  '.gyo .go{display:block;width:100%;margin-top:16px;border:0;border-radius:20px;padding:17px;font-size:20px;font-weight:800;color:#fff;background:#3b5bdb;box-shadow:0 5px 0 #2b44a8}.gyo .go[hidden]{display:none}'+
  '.gyo .op{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:14px}.gyo .op button{border:3px solid #dbe4ff;background:#fff;border-radius:18px;padding:12px 18px;font-size:20px;font-weight:800;color:#1f2a4d}.gyo .op button.ok{border-color:#2f9e44;background:#ebfbee}.gyo .op button.no{border-color:#ffa8a8;background:#fff5f5;opacity:.6}.gyo .op.pic button{padding:8px}'+
  '.gyo .turn{transition:transform .8s;touch-action:none;display:inline-block}.gyo .rb{border:0;border-radius:16px;background:#fff3bf;padding:13px 20px;font-size:19px;font-weight:800;color:#1f2a4d;margin:12px 5px 0}'+
  '.gyo table.v{margin:0 auto;border-collapse:collapse;font:700 34px/1 "Pretendard Variable",sans-serif;color:#1f2a4d}.gyo table.v td{width:46px;height:50px;text-align:center;position:relative;padding:0}.gyo table.v tr.c td{height:26px;font-size:18px;color:#e8590c}.gyo table.v tr.l td{border-top:3px solid #1f2a4d}.gyo table.v td.now{background:#fff3bf;border-radius:10px}.gyo table.v td.x{text-decoration:line-through;color:#adb5bd}.gyo table.v td.tap{background:#edf2ff;border-radius:10px;cursor:pointer;box-shadow:inset 0 0 0 2px #fff}.gyo table.v td.good{color:#2f9e44}.gyo table.v td.bad{color:#e03131}'+
  '.gyo .pad{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;max-width:360px;margin:16px auto 0}.gyo .pad button{border:0;border-radius:14px;height:54px;background:#edf2ff;font-size:24px;font-weight:800;color:#1f2a4d}.gyo .pad button.no{background:#ffe3e3}'+
  '@media(min-width:700px){.gyo .in{max-width:660px;padding-top:24px}.gyo h2{font-size:30px}.gyo .cd2{padding:32px 20px}.gyo .fb{font-size:20px}.gyo table.v{font-size:44px}.gyo table.v td{width:60px;height:64px}.gyo .pad{max-width:460px}.gyo .pad button{height:64px;font-size:28px}.gyo .op button{font-size:24px}}.gyo .ans{display:flex;gap:10px;justify-content:center;align-items:center;margin-top:14px;font-size:20px;font-weight:800;flex-wrap:wrap}.gyo .ans input{width:130px;border:3px solid #dbe4ff;border-radius:16px;padding:12px;font-size:26px;font-weight:800;text-align:center}';
  var st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
  var rnd=function(a,b){ return a+Math.floor(Math.random()*(b-a+1)) }, shuf=function(a){ for(var i=a.length-1;i>0;i--){ var j=rnd(0,i),t=a[i]; a[i]=a[j]; a[j]=t } return a };
  var pick=function(f){ for(var i=0;i<20000;i++){ var x=f(); if(x) return x } return null };
  /* 숫자 뒤 조사: 은/는 을/를 과/와 으로/로 */
  var J=function(n,t){ var d=+String(n).slice(-1), b=[0,1,3,6,7,8].indexOf(d)>=0; return n+(t==="은"?(b?"은":"는"):t==="을"?(b?"을":"를"):t==="과"?(b?"과":"와"):t==="이"?(b?"이":"가"):(d===0||d===3||d===6?"으로":"로")) };
  var box,cur,O,steps,si,score;
  var $=function(s){ return box.querySelector(s) };
  function fb(t,no){ var e=$(".fb"); e.className="fb"+(no?" no":""); e.innerHTML=t }
  function frame(h,card){ $(".body").innerHTML='<h2>'+h+'</h2><div class="cd2">'+card+'</div><div class="fb"></div><button class="go" hidden>다음 ▶</button>'; $(".go").onclick=next; box.scrollTop=0 }
  function ready(t){ var g=$(".go"); if(t) g.textContent=t; g.hidden=false; g.scrollIntoView({block:"nearest"}) }
  function next(){ si++; bar(); if(si>=steps.length) return fin(); steps[si]() }
  function bar(){ $(".pb").innerHTML=steps.map(function(_,i){ return '<i class="'+(i<=si?"on":"")+'"></i>' }).join("") }
  function fin(){
    var ok=score, o=O; O=null; if(o.done) o.done(ok);
    $(".body").innerHTML='<h2 style="text-align:center;font-size:30px;margin-top:40px">'+(ok===2?'완벽해요! 🎉':ok===1?'거의 다 왔어요! 👏':'괜찮아요, 천천히 가요 💙')+'</h2><div class="cd2" style="font-size:19px;line-height:1.7;font-weight:700;color:#1f2a4d">확인 문제 2개 중 <b style="color:#3b5bdb">'+ok+'개</b>를 한 번에 맞혔어요.<br>'+
      (o.review?(ok===2?'이제 확실히 알아요!':'다음에 한 번 더 배워 봐요.'):(ok===2?'3일 뒤에 잊지 않았는지 한 번 더 물어볼게요.':'내일 숫자를 바꿔서 다시 해 봐요.'))+'</div><button class="go">좋아요 ▶</button>';
    $(".go").onclick=function(){ shut(); o.close&&o.close() };
  }
  function shut(){ if(box){ box.remove(); box=null } }
  function choose(ops,ans,o){   // ops=[[값,html]], o={pic,why:{값:글},ok:글,test}
    var d=document.createElement("div"); d.className="op"+(o.pic?" pic":""); var tries=0;
    ops.forEach(function(p){ var b=document.createElement("button"); b.innerHTML=p[1]; b.dataset.v=p[0]; b.onclick=function(){ if(d.dataset.end) return;
      if(String(p[0])===String(ans)){ d.dataset.end=1; b.className="ok"; if(o.test&&!tries) score++; fb(o.ok||"맞았어요! 👏"); o.then?o.then():ready() }
      else { tries++; b.className="no"; fb((o.why&&o.why[p[0]])||o.no||"다시 생각해 봐요",1) } }; d.appendChild(b) });
    $(".cd2").appendChild(d);
  }
  /* ---------- 도형 돌리기 ---------- */
  var SH=[[[0,0],[1,0],[2,0],[2,1]],[[0,1],[0,2],[1,0],[1,1],[2,1]],[[0,0],[0,1],[1,0],[1,1],[2,0]],[[0,0],[0,1],[0,2],[1,2],[2,2],[1,0]].slice(0,5)];
  var cw=function(s){ return s.map(function(p){ return [p[1],2-p[0]] }) }, fl=function(s){ return s.map(function(p){ return [p[0],2-p[1]] }) };
  var turn=function(s,k){ for(var i=0;i<k;i++) s=cw(s); return s }, key=function(s){ return s.map(function(p){ return p.join("") }).sort().join("-") };
  SH=SH.filter(function(s){ var o={}; for(var k=0;k<4;k++){ o[key(turn(s,k))]=1; o[key(turn(fl(s),k))]=1 } return Object.keys(o).length===8 });
  function pic(s,z,dot){ var c=z/3.4, m=c*.2, h='<svg width="'+z+'" height="'+z+'" viewBox="0 0 '+z+' '+z+'" style="display:block"><rect x="'+m+'" y="'+m+'" width="'+c*3+'" height="'+c*3+'" fill="#fff" stroke="#ced4da" stroke-width="2"/>';
    s.forEach(function(p){ h+='<rect x="'+(m+p[1]*c)+'" y="'+(m+p[0]*c)+'" width="'+c+'" height="'+c+'" fill="#74c0fc" stroke="#1971c2" stroke-width="2"/>' });
    if(dot!=null){ var q=[[m+1.5*c,m],[m+3*c,m+1.5*c],[m+1.5*c,m+3*c],[m,m+1.5*c]][dot]; h+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+c*.19+'" fill="#f76707" stroke="#fff" stroke-width="2"/>' }
    return h+'</svg>' }
  var DN=["위쪽","오른쪽","아래쪽","왼쪽"];
  var dirs=function(){ return DN.map(function(n,i){ return [i,n] }) };
  function rot1(){ var s=SH[rnd(0,SH.length-1)], k=0;
    frame("주황 점은 <b>위쪽</b> 표시예요.<br>시계 방향으로 90° 돌려 봐요",'<div class="turn">'+pic(s,190,0)+'</div><br><button class="rb">↻ 시계 방향 90°</button>');
    $(".rb").onclick=function(){ if(k) return; k=1; $(".turn").style.transform="rotate(90deg)"; $(".rb").style.visibility="hidden"; fb("위쪽에 있던 주황 점은 어디로 갔나요?"); setTimeout(function(){ if(box) choose(dirs(),1,{ok:"맞아요! 시계 방향 90°면 <b>위쪽 → 오른쪽</b>으로 가요.",no:"주황 점을 다시 찾아봐요"}) },850) } }
  function rot2(){ var s=SH[rnd(0,SH.length-1)];
    frame("이번엔 돌리기 전에 맞혀 봐요.<br>시계 방향으로 <b>180°</b>면 주황 점은 어디로 갈까요?",'<div class="turn">'+pic(s,190,0)+'</div>');
    choose(dirs(),2,{ok:"맞아요! 90°를 두 번 돌린 거라 <b>위쪽 → 오른쪽 → 아래쪽</b>이에요.",why:{1:"오른쪽은 90°만 돌렸을 때예요. 한 번 더 돌려 봐요",0:"위쪽은 360° 돌려서 제자리로 왔을 때예요"},then:function(){ $(".turn").style.transform="rotate(180deg)"; ready() }}) }
  function rot3(){ var s=SH[rnd(0,SH.length-1)], a=0, a0=0, st0=null, end=0;
    frame("손가락으로 도형을 잡고<br><b>시계 반대 방향으로 90°</b> 돌려 봐요",'<div class="turn">'+pic(s,220,0)+'</div>'); fb("주황 점이 왼쪽으로 가면 성공!");
    var t=$(".turn"); t.style.transition="none"; t.style.cursor="grab";
    var ang=function(e){ var r=t.getBoundingClientRect(); return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI };
    t.onpointerdown=function(e){ if(end) return; e.preventDefault(); st0=ang(e); a0=a; t.style.transition="none"; try{ t.setPointerCapture(e.pointerId) }catch(x){} };
    t.onpointermove=function(e){ if(st0===null) return; var d=ang(e)-st0; while(d>180) d-=360; while(d<-180) d+=360; a=a0+d; t.style.transform="rotate("+a+"deg)" };
    t.onpointerup=t.onpointercancel=function(){ if(st0===null) return; st0=null; a=Math.round(a/90)*90; t.style.transition="transform .25s"; t.style.transform="rotate("+a+"deg)"; var q=((a/90)%4+4)%4;
      if(q===3){ end=1; fb("잘 돌렸어요! 시계 <b>반대</b> 방향 90°는 시계 방향 <b>270°</b>와 같아요."); ready() } else if(q===1) fb("그건 시계 방향이에요. 반대로 돌려 봐요",1); else if(q) fb("너무 많이 돌았어요. 주황 점을 왼쪽에 맞춰요",1); else fb("조금 더 크게 돌려 봐요",1) } }
  function drawQ(s,a,f){   // 고르지 않고 모눈종이에 직접 그린다
    var up=function(x){ return x.map(function(p){ return [p[0]+1,p[1]+1] }) }, sp={N:[5,5],P:[{a:{cells:up(a)}}]}, tries=0;
    $(".cd2").innerHTML=GD.svg({N:[5,5],P:[{t:"처음 도형",show:{cells:up(s)}}]},"show",22)+'<div style="font-weight:800;color:#364fc7;margin:4px 0 10px">✏️ 움직인 도형을 모눈종이에 그려요</div><div class="dw"></div><button class="rb">답 확인</button>';
    var g=GD.init($(".dw"),sp);
    $(".rb").onclick=function(){ var r=g.check(); if(r.need) return fb(r.need,1); g.mark(r);
      if(r.ok){ if(!tries) score++; $(".rb").remove(); fb("맞았어요! 정확하게 그렸어요 👏"); return ready() }
      tries++; if(tries<2) return fb(f?"먼저 뒤집은 모양을 떠올리고, 그다음에 돌려서 그려요":"도형의 위쪽이 어느 쪽으로 가는지 보고 다시 그려요",1);
      g.showAns(); $(".rb").remove(); fb("초록색이 정답이에요. 내 그림과 어디가 다른지 찾아봐요",1); ready() } }
  function rotQ(lv){ return function(){ var s=turn(SH[rnd(0,SH.length-1)],rnd(0,3)), M=lv===1?[[1,"시계 방향으로 90°"],[2,"시계 방향으로 180°"]]:[[3,"시계 반대 방향으로 90°"],["f1","오른쪽으로 뒤집고 시계 방향으로 90°"],["f2","오른쪽으로 뒤집고 시계 방향으로 180°"]], m=M[rnd(0,M.length-1)];
    var f=typeof m[0]==="string", k=f?+m[0].slice(1):m[0], base=f?fl(s):s, a=turn(base,k), all=[a,turn(base,(k+2)%4),turn(base,(k+1)%4),turn(f?s:fl(s),k)];
    frame("확인 "+lv+" · 이 도형을 <b>"+m[1]+"</b> 돌리면?",'<div style="display:inline-block">'+pic(s,150,lv===1?0:null)+'</div>');
    if(lv===2&&window.GD) return drawQ(s,a,f);
    var ops=shuf(all.map(function(x){ return [key(x),pic(x,112)] })), why={}; why[key(all[3])]=f?"뒤집기를 빼먹은 모양이에요":"이건 거울에 비친 모양이에요. 뒤집지 말고 돌려야 해요";
    choose(ops,key(a),{pic:1,test:1,why:why,no:f?"먼저 뒤집은 모양을 그려 보고, 그다음에 돌려요":"도형의 위쪽이 어느 쪽으로 가는지 따라가 봐요"}) } }
  /* ---------- 세로셈 ---------- */
  var dg=function(n,w){ var a=String(n).split("").map(Number); while(a.length<w) a.unshift(null); return a };
  function info(op,A,B){   // 오른쪽부터 자리마다 올림·내림을 계산
    var w=Math.max(String(A).length,String(op==="+"?A+B:A).length), a=dg(A,w), b=dg(B,w), c=[], r=[], k=0;
    for(var i=w-1;i>=0;i--){ var x=a[i]||0,y=b[i]||0,v=op==="+"?x+y+k:x-y-k; c[i]=k; if(op==="+"){ k=v>9?1:0; r[i]=v%10 } else { k=v<0?1:0; r[i]=(v+10)%10 } }
    var first=0; while(first<w-1&&r[first]===0) first++;
    return {w:w,a:a,b:b,c:c,r:r,first:first} }
  function vt(op,I,shown,o){ o=o||{}; var h='<table class="v"><tr class="c"><td></td>', i;
    for(i=0;i<I.w;i++) h+='<td data-k="'+i+'">'+((o.k||{})[i]||"")+'</td>'; h+='</tr><tr><td></td>';
    for(i=0;i<I.w;i++) h+='<td data-a="'+i+'">'+(I.a[i]==null?"":I.a[i])+'</td>'; h+='</tr><tr><td>'+(op==="+"?"+":"−")+'</td>';
    for(i=0;i<I.w;i++) h+='<td>'+(I.b[i]==null?"":I.b[i])+'</td>'; h+='</tr><tr class="l"><td></td>';
    for(i=0;i<I.w;i++) h+='<td data-r="'+i+'">'+(shown&&shown[i]!=null&&i>=I.first?shown[i]:"")+'</td>'; return h+'</tr></table>' }
  function pad(on){ var p=document.createElement("div"); p.className="pad"; [1,2,3,4,5,6,7,8,9,0].forEach(function(n){ var b=document.createElement("button"); b.textContent=n; b.dataset.n=n; b.onclick=function(){ on(n,b) }; p.appendChild(b) }); $(".cd2").appendChild(p); return p }
  function colSolve(op,A,B,title,after){   // 자리마다 숫자를 눌러 채우기
    var I=info(op,A,B), i=I.w-1, K={};
    frame(title,vt(op,I)); 
    var ask=function(){ box.querySelectorAll("td.now").forEach(function(t){ t.classList.remove("now") }); $("[data-r='"+i+"']").classList.add("now"); var x=I.a[i]||0,y=I.b[i]||0,c=I.c[i];
      if(op==="+") fb(x+" + "+(c?y+" + 올라온 1은":J(y,"은"))+"? <b>일의 자리 숫자</b>를 눌러요");
      else { var x2=x-c; if(x2<0) fb(i>I.first||I.a[i-1]!=null?"0은 왼쪽에서 10을 빌려 오고 1을 빌려줘서 <b>9</b>가 돼요. <b>9 − "+J(y,"은")+"</b>?":""); else if(x2<y){ if(i>0) fb((c?"1을 빌려줘서 "+J(x,"은")+" 이제 "+x2+". ":"")+x2+"에서 "+J(y,"을")+" 못 빼니까 왼쪽에서 10을 빌려요. <b>"+(x2+10)+" − "+J(y,"은")+"</b>?"); } else fb((c?"1을 빌려줘서 "+J(x,"은")+" 이제 "+x2+". ":"")+"<b>"+x2+" − "+J(y,"은")+"</b>?") } };
    var P=pad(function(n,b){ if(i<I.first) return; if(n!==I.r[i]){ b.classList.add("no"); setTimeout(function(){ b.classList.remove("no") },500); var e=$(".fb"); e.classList.add("no"); return }
      $(".fb").classList.remove("no"); $("[data-r='"+i+"']").textContent=n; if(i>0&&I.c[i-1]){ if(op==="+") $("[data-k='"+(i-1)+"']").textContent="1"; else { $("[data-a='"+(i-1)+"']").classList.add("x"); $("[data-k='"+(i-1)+"']").textContent=((I.a[i-1]||0)-1+10)%10; } }
      i--; if(i<I.first){ box.querySelectorAll("td.now").forEach(function(t){ t.classList.remove("now") }); P.remove(); fb(after); ready() } else ask() });
    ask() }
  function errFind(op,gen,title,why){   // 틀린 숫자 하나 찾기 → 고치기
    var g=pick(function(){ var q=gen(), I=info(op,q[0],q[1]), L=[]; for(var i=I.first;i<I.w;i++) if(I.c[i]&&I.a[i]!=null){ var x=I.a[i]||0,y=I.b[i]||0; if(op==="+"?((x+y>9)===(x+y+1>9)):(x-y-1>=0)) L.push(i) } L=L.filter(function(i){ return !(i===I.first&&op==="+"&&I.r[i]===1&&I.a[i]==null) }); return L.length?{I:I,i:L[rnd(0,L.length-1)]}:null });
    var I=g.I, e=g.i, S=I.r.slice(); S[e]=op==="+"?(S[e]+9)%10:(S[e]+1)%10; var found=0;
    frame(title,vt(op,I,S)); fb("어느 숫자가 틀렸을까요? 눌러 봐요");
    box.querySelectorAll("[data-r]").forEach(function(t){ if(t.textContent==="") return; t.classList.add("tap"); t.onclick=function(){ if(found) return; if(+t.dataset.r!==e) return fb("그 숫자는 맞아요. 오른쪽부터 한 자리씩 다시 계산해 봐요",1);
      found=1; box.querySelectorAll("td.tap").forEach(function(x){ x.classList.remove("tap") }); t.classList.add("bad"); fb("찾았어요! 바른 숫자는 뭘까요?"); if(I.c[e]&&op==="+") $("[data-k='"+e+"']").textContent="1";
      var P=pad(function(n,b){ if(n!==I.r[e]){ b.classList.add("no"); return fb(op==="+"?"올라온 1까지 더해 봐요":"빌려준 1을 빼고 다시 계산해 봐요",1) } t.textContent=n; t.classList.remove("bad"); t.classList.add("good"); P.remove(); fb(why); ready() }) } }) }
  function typed(title,card,F,no,ok){   // F=[[이름,답]] 확인 문제
    var tries=0; frame(title,card+'<div class="ans">'+F.map(function(f,i){ return (f[0]?'<span>'+f[0]+'</span>':'')+'<input inputmode="numeric" autocomplete="off" data-i="'+i+'" aria-label="'+(f[0]||"답")+'">' }).join("")+'</div><button class="rb">답 확인</button>');
    var sub=function(){ var I=[].slice.call(box.querySelectorAll(".ans input")), v=I.map(function(x){ return x.value.replace(/[^0-9]/g,"") }); var em=v.indexOf(""); if(em>=0) return I[em].focus();
      if(v.every(function(x,i){ return +x===F[i][1] })){ if(!tries) score++; $(".rb").remove(); I.forEach(function(x){ x.disabled=true }); fb(ok||"맞았어요! 👏"); ready() }
      else { tries++; if(tries<2) fb(no,1); else { fb("정답: <b>"+F.map(function(f){ return (f[0]?f[0]+" ":"")+f[1] }).join(", ")+"</b><br>연습장 풀이와 비교해서 다른 자리를 찾아봐요",1); $(".rb").remove(); I.forEach(function(x){ x.disabled=true }); ready() } } };
    $(".rb").onclick=sub; box.querySelectorAll(".ans input").forEach(function(x){ x.onkeydown=function(e){ if(e.key==="Enter") sub() } }) }
  var big=function(t){ return '<div style="font:800 34px/1.4 Pretendard Variable,sans-serif;color:#1f2a4d">'+t+'</div>' };
  var carries=function(op,A,B){ return info(op,A,B).c.filter(function(x){ return x }).length };
  var gMul=function(){ return pick(function(){ var a=rnd(124,489),b=rnd(23,68),x=a*(b%10),y=a*Math.floor(b/10)*10; return b%10>2&&carries("+",Math.max(x,y),Math.min(x,y))>=2?{a:a,b:b,x:x,y:y}:null }) };
  var pair=function(m){ return [Math.max(m.x,m.y),Math.min(m.x,m.y)] };
  function mulSteps(){ var m=gMul(), u=m.b%10, t=m.b-u;
    return [function(){ frame(m.a+" × "+J(m.b,"은")+"<br>곱셈을 <b>두 번</b> 하고 더하는 거예요",'<div style="font:700 26px/1.9 Pretendard Variable,sans-serif;color:#1f2a4d" id="lsM">'+m.a+' × '+m.b+'</div>');
        fb(J(m.b,"은")+" "+J(t,"과")+" "+J(u,"로")+" 나눌 수 있어요. 그럼 두 번째 곱셈은 무엇일까요?"); $("#lsM").innerHTML+='<br>① '+m.a+' × '+u+' = '+m.x+'<br>② '+m.a+' × <b style="color:#e8590c">?</b>';
        choose(shuf([[t,t],[t/10,t/10],[m.b,m.b]]),t,{ok:"맞아요! 십의 자리 "+J(t/10,"은")+" <b>"+t+"</b>을 뜻해요. ② "+m.a+" × "+t+" = <b>"+m.y+"</b> (끝이 0)",why:(function(){ var w={}; w[t/10]="십의 자리에 있으니 "+t/10+"이 아니라 몇십이에요"; w[m.b]="①에서 이미 "+J(u,"은")+" 곱했어요"; return w })()}) },
      function(){ var p=pair(m); colSolve("+",p[0],p[1],"이제 두 곱을 <b>더해요</b>.<br>여기서 실수가 많이 나와요!","잘했어요! "+m.a+" × "+m.b+" = <b>"+(m.x+m.y)+"</b><br>올라온 1을 <b>작게 써 두면</b> 잊지 않아요.") },
      function(){ errFind("+",function(){ return pair(gMul()) },"친구가 더하다가 <b>한 자리</b>를 틀렸어요.<br>찾아서 고쳐 줘요","맞아요! 올라온 <b>1을 안 더한</b> 실수였어요.") }].concat(mulCheck()) }
  function mulCheck(){ return [function(){ var p=pair(gMul()); typed("확인 1 · 두 곱을 더해 봐요",big(p[0]+" + "+p[1]),[["",p[0]+p[1]]],"올라온 1을 빼먹지 않았는지 오른쪽부터 다시 봐요") },
    function(){ var m=gMul(); typed("확인 2 · 연습장에 세로셈으로 풀고<br>답만 써요",big(m.a+" × "+m.b),[["",m.x+m.y]],m.a+" × "+(m.b%10)+", "+m.a+" × "+J(m.b-m.b%10,"을")+" 따로 확인하고, 더하기를 다시 봐요") }] }
  var gDiv=function(){ return pick(function(){ var b=rnd(23,79),q=rnd(4,8),r=rnd(10,b-1),a=b*q+r; return r<b&&a>200&&a<800&&b%10&&carries("-",a,b*q)>=2?{a:a,b:b,q:q,r:r}:null }) };
  var gSub=function(){ return pick(function(){ var a=rnd(312,892),b=rnd(113,a-70),c=info("-",a,b).c; return c[1]&&!c[0]?[a,b]:null }) };   // 일의 자리에서만 빌리는 뺄셈
  function divSteps(){ var m=gDiv();
    return [function(){ var o=[m.q-1,m.q,m.q+1]; frame(m.a+" ÷ "+m.b+"<br>몫은 얼마일까요?",'<div style="font:700 24px/1.9 Pretendard Variable,sans-serif;color:#1f2a4d">'+o.map(function(q){ return m.b+' × '+q+' = '+m.b*q }).join("<br>")+'</div>'); fb(J(m.a,"을")+" <b>넘지 않으면서 가장 가까운</b> 곱을 찾아요");
        var w={}; w[m.q-1]=m.a+" − "+m.b*(m.q-1)+" = "+(m.a-m.b*(m.q-1))+" 이 남아요. "+m.b+"보다 크니까 한 번 더 뺄 수 있어요"; w[m.q+1]=J(m.b*(m.q+1),"은")+" "+m.a+"보다 커서 뺄 수 없어요";
        choose(o.map(function(q){ return [q,q] }),m.q,{ok:"맞아요! 몫은 <b>"+m.q+"</b>. 이제 "+m.a+"에서 "+J(m.b*m.q,"을")+" 빼요.",why:w}) },
      function(){ colSolve("-",m.a,m.b*m.q,"나머지를 구해요. <b>빼기</b>에서<br>실수가 많이 나와요!","나머지는 <b>"+m.r+"</b>! 나누는 수 "+m.b+"보다 작으니 맞아요.<br>검산: "+m.b+" × "+m.q+" + "+m.r+" = "+m.a) },
      function(){ errFind("-",gSub,"친구가 빼다가 <b>한 자리</b>를 틀렸어요.<br>찾아서 고쳐 줘요","맞아요! <b>빌려준 1</b>을 잊은 실수였어요.") }].concat(divCheck()) }
  function divCheck(){ return [function(){ var x=gDiv(); typed("확인 1 · 빼 봐요",big(x.a+" − "+x.b*x.q),[["",x.r]],"10을 빌려준 자리는 1 작아져요. 다시 봐요") },
    function(){ var x=gDiv(); typed("확인 2 · 연습장에 풀고<br>몫과 나머지를 써요",big(x.a+" ÷ "+x.b),[["몫",x.q],["나머지",x.r]],"나머지가 "+x.b+"보다 작은지, "+x.b+" × 몫 + 나머지가 "+x.a+"인지 검산해 봐요") }] }
  var L={rot:{t:"도형 돌리기",all:function(){ return [rot1,rot2,rot3,rotQ(1),rotQ(2)] },chk:function(){ return [rotQ(1),rotQ(2)] }},mul:{t:"곱셈 세로셈",all:mulSteps,chk:mulCheck},div:{t:"나눗셈 세로셈",all:divSteps,chk:divCheck}};
  /* ---------- 단원별 개념 교실: 핵심을 한 줄씩 보고 확인 3개. Q[단원]=[()=>[질문,정답,[오답…],설명], …]  핵심 글은 앱의 CCARD(LESSON.C)에서 온다 ---------- */
  var one=function(a){ return a[rnd(0,a.length-1)] }, fq=function(a,b){ return '<span class="f"><i>'+a+'</i><i>'+b+'</i></span>' }, D=function(x){ return String(+x.toFixed(2)) };
  var Q={
  "3-2-1":[function(){ var a=rnd(21,58),b=rnd(2,6),c=rnd(3,8); return [a+" × "+J(""+b+c,"을")+" 나눠서 곱하면?",a+"×"+c+" + "+a+"×"+b*10,[a+"×"+c+" + "+a+"×"+b,a+"×"+b+" + "+c],"십의 자리 "+J(b,"은")+" "+b*10+"을 뜻해요"] },
    function(){ var a=rnd(2,8),b=rnd(3,9); return [a*10+" × "+b*10+" = ?",a*b*100,[a*b*10,a*b*1000],a+"×"+b+"="+a*b+"에 0을 2개 붙여요"] },
    function(){ var a=rnd(16,38),b=rnd(12,19); return ["한 상자에 "+a+"개씩 "+b+"상자면 모두 몇 개일까요?",a*b,[a*b-a,a*b+10],a+"×"+b+"="+a*b] }],
  "3-2-2":[function(){ var b=rnd(4,9); return ["어떤 수를 "+b+"로 나눌 때 나머지가 될 수 <b>없는</b> 수는?",b,[b-1,1],"나머지는 나누는 수보다 항상 작아요"] },
    function(){ var b=rnd(3,8),q=rnd(12,24),r=rnd(1,b-1); return ["□ ÷ "+b+" = "+q+" … "+r+" 일 때 □는?",b*q+r,[b*q,b*q-r],"나누는 수 × 몫 + 나머지 = "+b*q+" + "+r] },
    function(){ var b=rnd(4,8),q=rnd(5,11),r=rnd(1,b-1); return ["구슬 "+(b*q+r)+"개를 "+b+"개씩 담아 모두 넣으려면 봉지는 적어도 몇 개 필요할까요?",q+1,[q,q+2],"남은 "+r+"개를 담을 봉지도 1개 더 필요해요"] }],
  "3-2-3":[function(){ var r=rnd(3,12); return ["반지름이 "+r+" cm인 원의 지름은?",r*2+" cm",[r+" cm",r*3+" cm"],"지름 = 반지름 × 2"] },
    function(){ var r=rnd(3,8),n=rnd(3,5); return ["반지름 "+r+" cm인 원 "+n+"개를 한 줄로 맞닿게 놓으면 전체 길이는?",r*2*n+" cm",[r*n+" cm",r*2*(n+1)+" cm"],"지름 "+r*2+" cm가 "+n+"개 들어가요"] },
    function(){ return ["한 원에서 길이가 모두 같은 것은?","반지름",["원 위의 두 점을 이은 모든 선분","원의 둘레와 지름"],"중심에서 원까지는 어디서 재도 같아요"] }],
  "3-2-4":[function(){ var b=rnd(3,8),k=rnd(2,6),a=rnd(2,b-1); return [b*k+"의 "+fq(a,b)+"은?",a*k,[k,b*k-a*k===a*k?a*k+1:b*k-a*k],b*k+"÷"+b+"="+k+", 그리고 ×"+a] },
    function(){ var b=rnd(3,7),n=rnd(1,4),a=rnd(1,b-1); return [fq(n*b+a,b)+"를 대분수로 나타내면?",n+" "+fq(a,b),[(n+1)+" "+fq(a,b),a+" "+fq(n,b)],(n*b+a)+"÷"+b+"의 몫이 "+n+", 나머지가 "+a] },
    function(){ var b=rnd(5,9); return ["다음 중 가분수는?",fq(b,b),[fq(b-1,b),fq(1,b)],"분자가 분모와 같거나 크면 가분수예요"] }],
  "3-2-5":[function(){ var a=rnd(2,7),b=rnd(1,9)*10; return [a+" L "+b+" mL = □ mL",a*1000+b,[a*100+b,a*1000+b*10],"1 L = 1000 mL"] },
    function(){ var a=rnd(4,8),b=rnd(1,3)*100,c=rnd(1,3),d=rnd(5,9)*100; return [a+" kg "+b+" g − "+c+" kg "+d+" g = ?",(a-c-1)+" kg "+(1000+b-d)+" g",[(a-c)+" kg "+(d-b)+" g",(a-c-1)+" kg "+(d-b)+" g"],"1 kg을 1000 g으로 바꿔 빌려 와요"] },
    function(){ return one([["몸무게를 나타내기에 알맞은 단위는?","kg",["mL","t"],"사람의 몸무게는 kg으로 나타내요"],["종이컵의 들이로 알맞은 것은?","약 200 mL",["약 200 L","약 2 mL"],"종이컵은 우유 작은 갑과 비슷해요"]]) }],
  "3-2-6":[function(){ var a=rnd(2,5),b=rnd(1,8); return ["큰 그림은 10명, 작은 그림은 1명이에요.<br>큰 그림 "+a+"개, 작은 그림 "+b+"개면?",a*10+b+"명",[a+b+"명",b*10+a+"명"],"10명씩 "+a+"개와 1명씩 "+b+"개"] },
    function(){ var a=rnd(1,4),b=rnd(1,6); return ["큰 그림 100 kg, 작은 그림 10 kg일 때 "+(a*100+b*10)+" kg을 나타내려면?","큰 그림 "+a+"개, 작은 그림 "+b+"개",["큰 그림 "+b+"개, 작은 그림 "+a+"개","큰 그림 "+(a+b)+"개"],"100이 "+a+"개, 10이 "+b+"개"] },
    function(){ return ["그림그래프를 볼 때 가장 먼저 확인할 것은?","그림 하나가 나타내는 수",["그림의 색깔","그림의 전체 개수"],"큰 그림과 작은 그림이 나타내는 수가 달라요"] }],
  "4-1-1":[function(){ var a=rnd(2,9),b=rnd(11,89)*100; return [a+"억 "+b+"만을 수로 쓰면 0을 포함해 몇 자리 수일까요?","9자리 수",["8자리 수","10자리 수"],"만은 4칸, 억은 그 위 4칸. 억이 한 자리면 1+4+4=9자리예요"] },
    function(){ var d=rnd(2,9); return ["3<b>"+d+"</b>70000에서 굵은 숫자가 나타내는 값은?",d+"00000",[d+"0000",d+"000000"],"십만의 자리 숫자예요"] },
    function(){ var a=rnd(12,48); return [a+"0억에서 10억씩 3번 뛰어 센 수는?",(a+3)+"0억",[a+"3억",(a+30)+"0억"],"10억씩 뛰면 십억의 자리 숫자가 1씩 커져요"] }],
  "4-1-2":[function(){ var a=rnd(4,8)*10,b=rnd(3,8)*10; return ["삼각형의 두 각이 "+a+"°, "+b+"°일 때 나머지 한 각은?",(180-a-b)+"°",[(360-a-b)+"°",(a+b)+"°"],"삼각형 세 각의 합은 180°예요"] },
    function(){ var a=rnd(7,11)*10,b=rnd(6,9)*10,c=rnd(7,10)*10; return ["사각형의 세 각이 "+a+"°, "+b+"°, "+c+"°일 때 나머지 한 각은?",(360-a-b-c)+"°",[(360-a-b)+"°",(400-a-b-c)+"°"],"사각형 네 각의 합은 360°예요"] },
    function(){ var a=one([95,110,135,160]),b=one([25,48,72,89]); return ["둔각은 어느 것일까요?",a+"°",[b+"°","90°"],"90°보다 크고 180°보다 작으면 둔각이에요"] }],
  "4-1-5":[function(){ var k=one([2,4,5,10]),n=rnd(3,9); return ["눈금 5칸이 "+5*k+"명인 막대그래프에서 "+n+"칸짜리 막대는 몇 명?",k*n+"명",[n+"명",5*k+n+"명"],"한 칸은 "+5*k+"÷5="+k+"명이에요"] },
    function(){ return ["가장 많은 것을 한눈에 찾기 좋은 것은?","막대그래프",["표","글"],"막대의 길이만 비교하면 돼요"] },
    function(){ var m=one([34,38,46]); return ["가장 큰 값이 "+m+"명이고 눈금은 10칸까지 있어요. 한 칸을 몇 명으로 하면 좋을까요?","5명",["1명","2명"],"5명씩 10칸이면 50명까지 그릴 수 있어요"] }],
  "4-1-6":[function(){ var a=rnd(2,9),d=rnd(3,8); return [[0,1,2,3].map(function(i){ return a+d*i }).join(", ")+", □ 에서 □는?",a+d*4,[a+d*3+1,a+d*5],d+"씩 커지는 규칙이에요"] },
    function(){ var a=rnd(1,3),k=rnd(2,3); return [[0,1,2,3].map(function(i){ return a*Math.pow(k,i) }).join(", ")+", □ 에서 □는?",a*Math.pow(k,4),[a*Math.pow(k,3)+k,a*Math.pow(k,3)*2+1],k+"배씩 커지는 규칙이에요"] },
    function(){ var a=rnd(12,28),b=rnd(12,24),c=rnd(3,9); return [a+" + "+b+" = "+(a+c)+" + □ 에서 □는?",b-c,[a+b,b+c],"등호 양쪽이 같아야 해요. 한쪽이 "+c+" 커지면 다른 쪽은 "+c+" 작아져요"] }],
  "4-2-1":[function(){ var b=rnd(6,11),a=rnd(1,2),c=rnd(2,3); return [fq(a,b)+" + "+fq(c,b)+" = ?",fq(a+c,b),[fq(a+c,b*2),fq(a*c+b,b)],"분모는 그대로 두고 분자끼리 더해요"] },
    function(){ var b=rnd(4,9),a=rnd(1,b-1),n=rnd(3,6); return [n+" − "+fq(a,b)+" = ?",(n-1)+" "+fq(b-a,b),[n+" "+fq(a,b),(n-1)+" "+fq(b,a)],J(n,"을")+" "+J(n-1,"과")+" "+fq(b,b)+" 로 바꿔서 빼요"] },
    function(){ var b=rnd(5,9); return ["1과 크기가 같은 분수는?",fq(b,b),[fq(1,b),fq(b-1,b)],"분자와 분모가 같으면 1이에요"] }],
  "4-2-2":[function(){ var a=rnd(1,7)*20; return ["이등변삼각형에서 길이가 같은 두 변 사이의 각이 "+a+"°예요. 나머지 두 각은 각각?",(180-a)/2+"°",[(180-a)+"°",a+"°"],"(180° − "+a+"°) ÷ 2"] },
    function(){ var a=rnd(4,12); return ["정삼각형의 한 변이 "+a+" cm일 때 세 변의 길이의 합은?",a*3+" cm",[a*2+" cm",a*4+" cm"],"정삼각형은 세 변의 길이가 모두 같아요"] },
    function(){ return one([["세 각이 100°, 50°, 30°인 삼각형은?","둔각삼각형",["예각삼각형","직각삼각형"],"둔각이 하나라도 있으면 둔각삼각형이에요"],["세 각이 70°, 60°, 50°인 삼각형은?","예각삼각형",["둔각삼각형","직각삼각형"],"세 각이 모두 예각이어야 예각삼각형이에요"]]) }],
  "4-2-3":[function(){ var a=rnd(3,8); return ["더 큰 수는?","0."+a,["0."+(a-1)+"8"],J("0."+a,"은")+" 0."+a+"0과 같아요. 자릿수가 많다고 큰 게 아니에요"] },
    function(){ var a=(rnd(2,5)*10+rnd(1,8))/10,b=rnd(105,195)/100; return [D(a)+" − "+D(b)+" = ?",D(a-b),[D(a-b+0.1),D(a-b+1)],"소수점을 맞추고 "+D(a)+"0으로 생각해서 빼요"] },
    function(){ var a=rnd(12,48); return ["0.1이 "+a+"개인 수는?",D(a/10),[D(a/100),a],"0.1이 10개면 1이에요"] }],
  "4-2-4":[function(){ var a=rnd(4,8)*10+5; return ["평행사변형의 한 각이 "+a+"°일 때 이웃한 각은?",(180-a)+"°",[a+"°",(360-a)+"°"],"이웃한 두 각의 합은 180°예요"] },
    function(){ return ["네 변의 길이가 모두 같은 사각형은?","마름모",["사다리꼴","직사각형"],"마름모는 네 변이 모두 같아요"] },
    function(){ return ["평행선 사이의 거리는 무엇의 길이일까요?","두 평행선에 수직인 선분",["비스듬한 선분","가장 긴 선분"],"수직으로 잰 길이가 가장 짧아요"] }],
  "4-2-5":[function(){ return ["하루 동안 기온이 어떻게 변했는지 보기 좋은 그래프는?","꺾은선그래프",["막대그래프","그림그래프"],"시간에 따라 변하는 모습은 선으로 봐요"] },
    function(){ return ["선이 가장 많이 기울어진 곳은 무엇을 뜻할까요?","가장 많이 변한 때",["가장 값이 큰 때","변하지 않은 때"],"기울어진 정도가 변한 크기예요"] },
    function(){ var a=rnd(8,14),d=rnd(1,3)*2; return ["10시에 "+a+"°C, 12시에 "+(a+d)+"°C예요. 11시의 기온을 어림하면?","약 "+(a+d/2)+"°C",["약 "+a+"°C","약 "+(a+d*2)+"°C"],"두 점 사이의 가운데 값을 읽어요"] }],
  "4-2-6":[function(){ var n=rnd(5,8); return ["변이 "+n+"개인 다각형의 이름은?",["","","","","","오각형","육각형","칠각형","팔각형"][n],[["","","","","","육각형","칠각형","팔각형","육각형"][n],"사각형"],"변의 수가 곧 이름이에요"] },
    function(){ return one([["사각형의 대각선은 몇 개?","2개",["4개","1개"],"이웃하지 않는 두 꼭짓점을 이어요"],["오각형의 대각선은 모두 몇 개?","5개",["2개","10개"],"한 꼭짓점에서 2개씩, 겹치는 것을 빼면 5개예요"]]) },
    function(){ var a=rnd(4,9),n=rnd(5,8); return ["한 변이 "+a+" cm인 정"+["","","","","","오","육","칠","팔"][n]+"각형의 둘레는?",a*n+" cm",[a*(n-1)+" cm",a+n+" cm"],"정다각형은 변의 길이가 모두 같아요"] }]
  };
  function qstep(q,lab,test){ return function(){ var x=q(), w=x[2].filter(function(v,i,a){ return String(v)!==String(x[1])&&a.indexOf(v)===i }); frame(lab,'<div style="font:800 24px/1.6 Pretendard Variable,sans-serif;color:#1f2a4d">'+x[0]+'</div>');
    choose(shuf([["ok",x[1]]].concat(w.map(function(v,i){ return ["n"+i,v] }))),"ok",{test:test,ok:"맞아요! "+x[3],no:"힌트: "+x[3]}) } }
  function unitSteps(u){ var c=(window.LESSON.C||{})[u]||{p:[]}, q=shuf(Q[u].slice()), i=0;
    return [function(){ frame("핵심을 한 줄씩 봐요",'<div class="pts"></div><button class="rb">다음 줄 보기</button>'); var add=function(){ var d=document.createElement("div"); d.style.cssText="text-align:left;background:#edf2ff;border-radius:16px;padding:14px 16px;margin-bottom:10px;font-size:19px;font-weight:700;line-height:1.55;color:#1f2a4d"; d.textContent=(i+1)+". "+c.p[i]; $(".pts").appendChild(d); i++;
          if(i>=c.p.length){ $(".rb").remove(); if(c.ex) $(".pts").insertAdjacentHTML("beforeend",'<div style="background:#fff9db;border-radius:16px;padding:14px;font-size:18px;font-weight:700;line-height:1.5;color:#1f2a4d"></div>'),$(".pts").lastChild.textContent="예) "+c.ex; ready("알겠어요 ▶") } }; $(".rb").onclick=add; add() },
      qstep(q[0],"같이 해 봐요"+(c.wn?'<br><small style="font:700 16px/1.5 Pretendard Variable,sans-serif;color:#d9480f">⚠️ '+c.wn.replace(/</g,"&lt;")+'</small>':"")),qstep(q[1],"확인 1",1),qstep(q[2],"확인 2",1)] }
  var UN={"3-2-1":"두 자리 수 곱셈","3-2-2":"나눗셈과 나머지","3-2-3":"원","3-2-4":"분수","3-2-5":"들이와 무게","3-2-6":"그림그래프","4-1-1":"큰 수","4-1-2":"각도","4-1-5":"막대그래프","4-1-6":"규칙 찾기","4-2-1":"분수의 덧셈과 뺄셈","4-2-2":"삼각형","4-2-3":"소수의 덧셈과 뺄셈","4-2-4":"사각형","4-2-5":"꺾은선그래프","4-2-6":"다각형"};
  Object.keys(Q).forEach(function(u){ L["u"+u]={t:UN[u],all:function(){ return unitSteps(u) },chk:function(){ var q=shuf(Q[u].slice()); return [qstep(q[0],"확인 1",1),qstep(q[1],"확인 2",1)] }} });
  /* ---------- 4-1 집중 교실 12개 (2026-12-29 오답과 학원 시험 범위) ---------- */
  var NV='style="font:800 24px/1.8 Pretendard Variable,sans-serif;color:#1f2a4d"', tx=function(h){ return '<div '+NV+'>'+h+'</div>' };
  var fv=function(s){ return s.map(function(p){ return [2-p[0],p[1]] }) }, anyS=function(){ return turn(SH[rnd(0,SH.length-1)],rnd(0,3)) };
  var hl=function(t){ return '<b style="color:#e8590c">'+t+'</b>' };
  function ask(title,card,ans,bad,ok,no,o){ o=o||{}; return function(){ frame(title,card); choose(shuf([["ok",ans]].concat(bad.map(function(b,i){ return ["n"+i,b[0]!==undefined&&Array.isArray(b)?b[0]:b] }))),"ok",{test:o.test,ok:ok,no:no,pic:o.pic,why:bad.reduce(function(w,b,i){ if(Array.isArray(b)) w["n"+i]=b[1]; return w },{}),then:o.then}) } }
  function drawG(title,lab,s,a,hint){ return function(){ var up=function(x){ return x.map(function(p){ return [p[0]+1,p[1]+1] }) }, tries=0;
    frame(title,GD.svg({N:[5,5],P:[{t:lab,show:{cells:up(s)}}]},"show",22)+'<div style="font-weight:800;color:#364fc7;margin:4px 0 10px">✏️ 답을 모눈종이에 그려요</div><div class="dw"></div><button class="rb">답 확인</button>');
    var g=GD.init($(".dw"),{N:[5,5],P:[{a:{cells:up(a)}}]});
    $(".rb").onclick=function(){ var r=g.check(); if(r.need) return fb(r.need,1); g.mark(r);
      if(r.ok){ if(!tries) score++; $(".rb").remove(); fb("맞았어요! 정확하게 그렸어요 👏"); return ready() }
      tries++; if(tries<2) return fb(hint,1); g.showAns(); $(".rb").remove(); fb("초록색이 정답이에요. 내 그림과 어디가 다른지 찾아봐요",1); ready() } } }
  /* 뒤집기 */
  var FN={r:"오른쪽",l:"왼쪽",u:"위쪽",d:"아래쪽"}, FF=function(s,k){ return k==="r"||k==="l"?fl(s):fv(s) };
  function flipPic(k,dir,title){ return function(){ var s=anyS(), on=0, hz=k==="r"||k==="l";
    frame(title,'<div style="perspective:700px"><div class="turn">'+pic(s,190,dir)+'</div></div><button class="rb">'+FN[k]+'으로 뒤집기</button>');
    $(".rb").onclick=function(){ if(on) return; on=1; $(".turn").style.transform=hz?"rotateY(180deg)":"rotateX(180deg)"; $(".rb").style.visibility="hidden"; fb("주황 점은 어디로 갔나요?");
      setTimeout(function(){ if(box) choose(dirs(),hz?(dir===1?3:dir===3?1:dir):(dir===0?2:dir===2?0:dir),{ok:hz?"맞아요! "+FN[k]+"으로 뒤집으면 <b>왼쪽과 오른쪽</b>만 바뀌어요.":"맞아요! "+FN[k]+"으로 뒤집으면 <b>위와 아래</b>만 바뀌어요.",no:"주황 점을 다시 찾아봐요"}) },850) } } }
  function flipQ(){ var k=one(["r","l","u","d"]), s=anyS(), a=FF(s,k), o=[FF(s,k==="r"||k==="l"?"u":"r"),turn(s,1),turn(s,3)].filter(function(x){ return key(x)!==key(a) });
    return ask("이 도형을 <b>"+FN[k]+"</b>으로 뒤집으면?",'<div style="display:inline-block">'+pic(s,150)+'</div>',pic(a,112),o.map(function(x,i){ return [pic(x,112),i?"이건 돌린 모양이에요. 거울에 비친 모양을 떠올려요":"뒤집은 방향이 달라요"] }),"맞아요! 거울에 비친 모양이에요.","거울에 비친 모양을 떠올려요",{pic:1,test:1}) }
  function flipD(){ var k=one(["r","l","u","d"]), s=anyS(); return drawG("도형을 <b>"+FN[k]+"</b>으로 뒤집은 모양을 그려요","처음 도형",s,FF(s,k),k==="r"||k==="l"?"왼쪽에 있던 칸이 오른쪽으로 가요. 위아래는 그대로예요":"위에 있던 칸이 아래로 가요. 왼쪽·오른쪽은 그대로예요") }
  /* 여러 번 움직이기 */
  function manySteps(){ var s=anyS(), n=0, c=one([5,7,9]), m=one([5,6,7]);
    return [function(){ frame("오른쪽으로 <b>2번</b> 뒤집어 봐요",'<div style="perspective:700px"><div class="turn">'+pic(s,180,1)+'</div></div><button class="rb">오른쪽으로 뒤집기</button>'); fb("버튼을 두 번 눌러요");
        $(".rb").onclick=function(){ if(n>1) return; n++; $(".turn").style.transform="rotateY("+180*n+"deg)"; fb(n+"번 뒤집었어요"); if(n===2){ $(".rb").style.visibility="hidden"; setTimeout(function(){ if(box) choose(shuf([["a","처음과 같아요"],["b","처음과 달라요"]]),"a",{ok:"맞아요! 같은 쪽으로 <b>2번</b> 뒤집으면 제자리예요.",no:"주황 점이 어디 있는지 봐요"}) },850) } } },
      ask("그럼 오른쪽으로 <b>"+c+"번</b> 뒤집으면<br>몇 번 뒤집은 것과 같을까요?",tx(Array(c).fill(0).map(function(_,i){ return i<c-1?(i%2?"↔️　":"↔️"):hl("↔️") }).join("")+"<br>2번씩 묶어서 지워요"),"1번",[["2번","2번은 제자리예요. 묶고 남은 것을 세요"],["0번 (그대로)","2번씩 묶으면 하나가 남아요"]],"맞아요! "+J(c,"은")+" 홀수라 1번이 남아요. 짝수 번이면 그대로예요."),
      ask("시계 방향으로 90°씩 <b>"+m+"번</b> 돌리면<br>한 번에 몇 도 돌린 것과 같을까요?",tx("4번이면 한 바퀴! "+m+" − 4 = "+hl(m-4)+"번"),(m-4)*90+"°",[180,270,90].filter(function(x){ return x!==(m-4)*90 }).map(function(x){ return x+"°" }),"맞아요! 4번은 한 바퀴라 빼고 생각해요.","4번을 빼고 남은 번수만 돌려요")].concat(manyChk()) }
  function manyChk(){ return [function(){ var b=rnd(0,1), n=b?3:one([2,3,5,6,7]), v=b?90:n%4*90; ask("확인 1 · "+(b?"시계 <b>반대</b> 방향":"시계 방향")+"으로 90°씩 <b>"+n+"번</b>은<br><b>시계 방향</b>으로 몇 도와 같을까요?",tx("↻ 90° × 4번 = 한 바퀴"),v+"°",[90,180,270].filter(function(x){ return x!==v }).map(function(x){ return x+"°" }),"맞아요! 긴 길을 짧게 바꿨어요.",b?"반대로 3번 도는 것은 바른 쪽으로 몇 번 도는 것과 같을까요?":"4번은 빼고 생각해요",{test:1})() },
    function(){ var s=anyS(), k=one(["r","u"]), f=one([2,3,4,5]), t=one([1,2,5,6]), a=turn(f%2?FF(s,k):s,t%4); drawG("확인 2 · <b>"+FN[k]+"으로 "+f+"번 뒤집고</b><br><b>시계 방향 90°씩 "+t+"번</b> 돌려요","처음 도형",s,a,"뒤집기는 "+(f%2?"1번":"안 한 것")+", 돌리기는 시계 방향 "+t%4*90+"°와 같아요")() }] }
  /* 거꾸로 찾기 */
  function backQ(lv){ return function(){ var s=anyS(), k=one([1,3]), nm=k===1?"시계 방향":"시계 반대 방향", rv=k===1?"시계 반대 방향":"시계 방향";
    if(lv===1){ var r=turn(s,k); return ask("확인 1 · 어떤 도형을 "+nm+"으로 90° 돌렸더니<br>이 모양이 됐어요. <b>처음 도형</b>은?",'<div style="display:inline-block">'+pic(r,150)+'</div>',pic(s,112),[[pic(turn(r,k),112),"한 번 더 돌린 모양이에요. 반대로 돌려야 해요"],[pic(fl(s),112),"뒤집은 모양이에요"]],"맞아요! 되돌아갈 땐 반대 방향이에요.","반대 방향으로 돌려 봐요",{pic:1,test:1})() }
    var e=turn(fl(s),k); drawG("확인 2 · 어떤 도형을 <b>오른쪽으로 뒤집고</b><br><b>"+nm+"으로 90°</b> 돌렸더니 이 모양이 됐어요.<br>처음 도형을 그려요","움직인 도형",e,s,"먼저 "+rv+"으로 90° 돌리고, 그다음 오른쪽으로 뒤집어요")() } }
  function backSteps(){ var s=anyS();
    return [ask("어떤 도형을 <b>시계 방향으로 90°</b> 돌렸어요.<br>처음 도형을 찾으려면?",'<div style="display:inline-block">'+pic(turn(s,1),150,1)+'</div>',"시계 반대 방향으로 90°",[["시계 방향으로 90°","그러면 더 멀리 가요. 왔던 길을 되돌아가요"],["오른쪽으로 뒤집기","돌린 것은 돌려서 되돌려요"]],"맞아요! 왔던 길을 <b>반대로</b> 되돌아가요."),
      ask("<b>오른쪽으로 뒤집은</b> 도형이에요.<br>처음 도형을 찾으려면?",'<div style="display:inline-block">'+pic(fl(s),150)+'</div>',"오른쪽으로 한 번 더 뒤집기",[["위쪽으로 뒤집기","위아래가 바뀌어 버려요"],["180° 돌리기","돌리면 위아래도 바뀌어요"]],"맞아요! 같은 쪽으로 2번 뒤집으면 제자리니까요."),
      ask("① 뒤집고 ② 돌렸어요.<br>거꾸로 갈 때 <b>먼저</b> 할 일은?",tx("처음 → ① 뒤집기 → ② 돌리기 → 지금"),"② 돌리기를 되돌린다",[["① 뒤집기를 되돌린다","양말 신고 신발 신었으면, 벗을 땐 신발부터!"]],"맞아요! <b>나중에 한 것부터</b> 되돌려요. 신발 먼저, 양말은 나중!"),backQ(1),backQ(2)] }
  /* 각도기 */
  function prot(a,b,hot){ var O=[165,150], P=function(d,r){ d=d*Math.PI/180; return [O[0]+r*Math.cos(d),O[1]-r*Math.sin(d)] }, ln=function(p,q,w,c){ return '<path d="M'+p.map(function(v){ return v.toFixed(1) }).join(" ")+' L'+q.map(function(v){ return v.toFixed(1) }).join(" ")+'" stroke="'+(c||"#495057")+'" stroke-width="'+w+'"/>' };
    var h='<svg viewBox="30 0 270 168" style="width:100%;max-width:440px" fill="none"><path d="M45 150 A120 120 0 0 1 285 150 Z" stroke="#495057" fill="#f8f9ff"/>', T=function(p,t,z,c,w){ return '<text x="'+p[0].toFixed(1)+'" y="'+(Math.min(p[1],145)+3).toFixed(1)+'" font-size="'+z+'" text-anchor="middle" fill="'+c+'" font-weight="'+(w||400)+'">'+t+'</text>' };
    for(var d=0;d<=180;d+=5) h+=ln(P(d,120),P(d,d%10?115:110),.8); for(d=0;d<=180;d+=10) h+=T(P(d,101),180-d,8.5,hot==="o"?"#e8590c":"#495057",hot==="o"?800:400)+T(P(d,85),d,8.5,hot==="i"?"#e8590c":"#495057",hot==="i"?800:400);
    h+=ln(O,P(a,140),2.4,"#1971c2")+ln(O,P(b,140),2.4,"#e03131"); var A=P(a,24),B=P(b,24); return h+'<path d="M'+A[0].toFixed(1)+' '+A[1].toFixed(1)+' A24 24 0 0 0 '+B[0].toFixed(1)+' '+B[1].toFixed(1)+'" stroke="#e8590c" stroke-width="2"/></svg>' }
  var gPr=function(){ return pick(function(){ var a=rnd(2,16)*5, b=rnd(12,34)*5; return b-a>=30&&b-a<=130&&b<172&&b+a!==180&&a!==90&&b!==90&&a%10+b%10>0?[a,b]:null }) };
  function protSteps(){ var d=one([40,60,70,110,130,140]), g=gPr();
    return [ask("파란 변이 오른쪽 <b>0</b>에 맞춰졌어요.<br>이 각은 몇 도일까요?",prot(0,d),d+"°",[[(180-d)+"°","그건 바깥쪽 눈금이에요. 파란 변이 0에서 시작하는 줄을 따라가요"]],"맞아요! <b>0에서 시작하는 줄</b>(안쪽)을 따라 읽어요."),
      ask("이번엔 어느 변도 0에 없어요.<br><b>안쪽 줄</b>에서 빨간 변은 몇 도?",prot(g[0],g[1],"i"),g[1]+"°",[[(180-g[1])+"°","그건 바깥쪽 줄이에요. 주황색 숫자를 봐요"]],"맞아요! 같은 줄에서 파란 변은 "+g[0]+"°예요."),
      ask("두 변이 "+g[0]+"°와 "+g[1]+"°를 가리켜요.<br>사이의 각은?",prot(g[0],g[1],"i"),(g[1]-g[0])+"°",[[g[1]+"°","0에서 시작한 게 아니라서 그대로 읽으면 안 돼요"],[(g[0]+g[1])+"°","더하면 안 돼요. 사이의 크기는 빼서 구해요"]],"맞아요! "+g[1]+" − "+g[0]+" = <b>"+(g[1]-g[0])+"°</b>")].concat(protChk()) }
  function protChk(){ return [1,2].map(function(i){ return function(){ var g=gPr(); typed("확인 "+i+" · 두 변 사이의 각은 몇 도일까요?",prot(g[0],g[1]),[["",g[1]-g[0]]],"두 변의 눈금을 <b>같은 줄</b>에서 읽고 큰 수에서 작은 수를 빼요") } }) }
  /* 몇 배인 각 */
  var gT=function(){ return pick(function(){ var k=rnd(2,4), a=rnd(3,8)*5, c=180-(k+1)*a; return c>=30&&c<=110&&c!==90?{k:k,a:a,c:c}:null }) };
  var strip=function(k,q){ var b=function(t,c){ return '<span style="display:inline-block;min-width:44px;padding:9px 4px;margin:3px;border-radius:10px;background:'+c+';font-weight:800">'+t+'</span>' }; return '<div style="font-size:19px;color:#1f2a4d"><div>㉠ '+b(q||"㉠","#ffd8a8")+'</div><div>㉡ '+Array(k).fill(b(q||"㉠","#a5d8ff")).join("")+'</div></div>' };
  function timesSteps(){ var g=gT(), S=180-g.c;
    return [ask("㉡은 ㉠의 <b>"+g.k+"배</b>예요.<br>㉠과 ㉡을 더하면 ㉠이 모두 몇 개?",strip(g.k),(g.k+1)+"개",[[g.k+"개","㉠ 자신도 1개 있어요. 블록을 모두 세어 봐요"],[(g.k+2)+"개","블록을 하나씩 세어 봐요"]],"맞아요! "+g.k+"배에 자기 자신 1개를 더해 <b>"+(g.k+1)+"개</b>예요. 여기서 가장 많이 틀려요."),
      ask("삼각형의 세 각이 ㉠, ㉡, "+g.c+"°예요.<br>㉠+㉡은 몇 도?",tx("㉠ + ㉡ + "+g.c+"° = 180°"),S+"°",[[g.c+"°","180°에서 "+g.c+"°를 빼요"],[(360-g.c)+"°","삼각형은 180°예요"]],"맞아요! 180 − "+g.c+" = "+S),
      ask("블록 "+(g.k+1)+"개가 "+S+"°예요.<br>㉠은 몇 도?",strip(g.k),g.a+"°",[S/g.k!==g.a?[(S%g.k?Math.floor(S/g.k):S/g.k)+"°",J(g.k,"로")+" 나눴어요. 블록은 "+(g.k+1)+"개예요"]:null].filter(Boolean).concat([[g.a*g.k+"°","그건 ㉡이에요"]]),"맞아요! "+S+" ÷ "+(g.k+1)+" = <b>"+g.a+"°</b>")].concat(timesChk()) }
  function timesChk(){ return [function(){ var g=gT(); typed("확인 1 · 삼각형의 세 각이 ㉠, ㉡, "+g.c+"°이고<br>㉡은 ㉠의 "+g.k+"배예요. ㉠은?",strip(g.k),[["㉠",g.a]],"180에서 "+J(g.c,"을")+" 뺀 다음, 블록 수 "+J(g.k+1,"로")+" 나눠요") },
    function(){ var k=one([2,3,4,5]); typed("확인 2 · 직선 위에 ㉠과 ㉡이 나란히 있고<br>㉡은 ㉠의 "+k+"배예요. ㉠은?",'<svg viewBox="0 0 240 120" style="width:100%;max-width:330px" fill="none" stroke="#1f2a4d" stroke-width="2.4"><path d="M15 95 H225"/><path d="M120 95 L'+(120+88*Math.cos(Math.PI/(k+1))).toFixed(1)+' '+(95-88*Math.sin(Math.PI/(k+1))).toFixed(1)+'"/><g fill="#1f2a4d" stroke="none" font-size="17" font-weight="700" text-anchor="middle"><text x="'+(120+52*Math.cos(Math.PI/(k+1)/2)).toFixed(1)+'" y="'+(99-52*Math.sin(Math.PI/(k+1)/2)).toFixed(1)+'">㉠</text><text x="88" y="78">㉡</text></g></svg>',[["㉠",180/(k+1)]],"직선은 180°예요. ㉠이 모두 "+(k+1)+"개 있어요") }] }
  /* 나머지가 가장 큰 수 */
  var gR=function(){ return pick(function(){ var h=rnd(2,7)*100, b=rnd(58,97), L=[]; for(var q=1;q<14;q++){ var v=b*q+b-1; if(v>h&&v<h+100) L.push([q,v]) } return L.length===1&&b%10?{h:h,b:b,q:L[0][0],v:L[0][1]}:null }) };
  function remSteps(){ var g=gR(), b=rnd(6,9), row=[g.q-1,g.q,g.q+1].filter(function(q){ return q>0 });
    return [ask(J(b,"로")+" 나눌 때 나올 수 있는<br><b>가장 큰 나머지</b>는?",tx("□ ÷ "+b+" = ○ … ?"),b-1,[[b,"나머지가 "+J(b,"이")+" 되면 한 번 더 나눌 수 있어요"],[b+1,"나머지는 나누는 수보다 작아야 해요"]],"맞아요! 나누는 수보다 <b>1 작은 수</b>예요."),
      ask(g.h+"과 "+(g.h+100)+" 사이에서 "+J(g.b,"로")+" 나눈<br>나머지가 가장 큰 수를 찾아요.<br>가장 큰 나머지는?",tx("□ ÷ "+hl(g.b)+" = ○ … ?"),g.b-1,[[g.b,"나누는 수와 같으면 안 돼요"],[99,"나머지는 "+g.b+"보다 작아야 해요"]],"맞아요! 나누는 수는 그대로 <b>"+g.b+"</b>, 나머지만 <b>"+(g.b-1)+"</b>! 둘을 섞지 마요."),
      ask("나누는 수 × 몫 + 나머지로 만들어요.<br>"+g.h+"과 "+(g.h+100)+" 사이에 있는 것은?",'<div style="font:700 19px/1.9 Pretendard Variable,sans-serif;color:#1f2a4d">'+row.map(function(q){ return g.b+" × "+q+" + "+(g.b-1)+" = "+(g.b*q+g.b-1) }).join("<br>")+'</div>',g.v,row.filter(function(q){ return q!==g.q }).map(function(q){ return [g.b*q+g.b-1,"사이에 들어가는지 봐요"] }),"맞아요! 답은 나머지가 아니라 수! 답: <b>"+g.v+"</b>")].concat(remChk()) }
  function remChk(){ return [function(){ var g=gR(); typed("확인 1 · "+g.h+"보다 크고 "+(g.h+100)+"보다 작은 수 중에서<br>"+J(g.b,"로")+" 나눈 나머지가 가장 큰 수는?",tx(g.b+" × □ + "+(g.b-1)),[["",g.v]],"□에 1, 2, 3 …을 넣어서 사이에 들어오는 수를 찾아요") },
    function(){ var b=rnd(24,58), q=rnd(4,8); typed("확인 2 · 연습장에 풀어 봐요",tx("□ ÷ "+b+" = "+q+" … ○<br>□가 될 수 있는 <b>가장 큰 수</b>는?"),[["□",b*q+b-1]],"○에 가장 큰 나머지 "+J(b-1,"을")+" 넣고, "+b+" × "+q+"에 더해요") }] }
  /* 곱할까 나눌까 */
  var gS=function(){ var b=rnd(14,28), q=rnd(6,9), k=one([["책","권","책꽂이 한 칸","칸"],["귤","개","상자 하나","상자"],["색종이","장","한 모둠","모둠"],["구슬","개","주머니 하나","주머니"]]); return {b:b,q:q,n:b*q,w:k[0],u:k[1],o:k[2],p:k[3]} };
  var eu=function(u){ return u+(u==="개"?"를":"을") };
  function storySteps(){ var g=gS(), h=gS(), r=rnd(3,h.b-2);
    return [ask(g.w+" "+g.n+eu(g.u)+" "+g.o+"에 "+g.b+g.u+"씩 넣어요.<br>몇 "+g.p+"인지 구하는 식은?",tx(g.n+g.u+" → "+g.b+g.u+"씩 묶기"),g.n+" ÷ "+g.b,[[g.n+" × "+g.b,"곱하면 "+g.w+(g.w==="책"||g.w==="귤"||g.w==="구슬"?"이":"가")+" 더 많아져요. 똑같이 묶는 건 나누기예요"]],"맞아요! <b>똑같이 묶거나 나누면 ÷</b>"),
      ask("답은 "+g.n+"보다 커야 할까요, 작아야 할까요?",tx(g.n+" ÷ "+g.b),"작아야 해요",[["커야 해요",g.b+"씩 묶었으니 묶음 수는 줄어들어요"]],"맞아요! 그러니 답이 "+g.n*g.b+"처럼 크게 나오면 <b>바로 이상하다</b>고 알 수 있어요."),
      ask(h.w+" "+(h.n+r)+eu(h.u)+" "+h.o+"에 "+h.b+h.u+"씩 넣어요.<br><b>모두</b> 넣으려면 적어도 몇 "+h.p+"일까요?",tx((h.n+r)+" ÷ "+h.b+" = "+h.q+" … "+r),(h.q+1)+h.p,[[h.q+h.p,"남은 "+r+h.u+(h.u==="개"?"는":"은")+" 어디에 넣죠?"]],"맞아요! 남은 "+r+h.u+"도 들어갈 "+h.p+(h.p==="칸"||h.p==="모둠"?"이":"가")+" 하나 더 필요해요.")].concat(storyChk()) }
  function storyChk(){ return [function(){ var g=gS(); typed("확인 1 · "+g.w+" "+g.n+eu(g.u)+" "+g.o+"에<br>"+g.b+g.u+"씩 넣으면 몇 "+g.p+"일까요?",tx("답이 "+g.n+"보다 작은지 꼭 확인!"),[["",g.q]],"묶음의 수를 구하니까 나누기예요. "+g.b+" × □ = "+g.n) },
    function(){ var a=rnd(12,24), b=rnd(13,26); typed("확인 2 · 버스 한 대에 "+a+"명씩 "+b+"대에 탔어요.<br>모두 몇 명일까요?",tx("이번엔 답이 "+a+"보다 커야 할까요?"),[["",a*b]],"똑같은 수가 여러 묶음이면 곱하기예요") }] }
  /* 가장 가까운 수 */
  var gN=function(){ return pick(function(){ var t=rnd(3,8), r=shuf([1,2,3,4,5,6,7,8,9].filter(function(x){ return x!==t&&x!==t-1 })).slice(0,3), D5=[t,t-1].concat(r), up=function(f){ return D5.filter(function(x){ return x!==f }).sort() }, lo=+(""+(t-1)+up(t-1).reverse().join("")), hi=+(""+t+up(t).join("")), T=t*10000; return T-lo!==hi-T?{t:t,T:T,D:shuf(D5.slice()),lo:lo,hi:hi,a:T-lo<hi-T?lo:hi}:null }) };
  var cards=function(D){ return '<div>'+D.map(function(x){ return '<span style="display:inline-block;width:42px;padding:12px 0;margin:4px;border-radius:10px;background:#fff3bf;border:2px solid #ffd43b;font:800 24px/1 sans-serif;color:#1f2a4d">'+x+'</span>' }).join("")+'</div>' };
  function nearSteps(){ var g=gN(), s=String(g.lo), low2=+(s[0]+s.slice(1).split("").reverse().join("")), h=String(g.hi), hi2=+(h[0]+h.slice(1).split("").reverse().join(""));
    return [ask("카드를 한 번씩 써서 다섯 자리 수를 만들어요.<br><b>"+g.T+"보다 작은 수</b> 중 가장 가까운 수는?",cards(g.D),g.lo,[[low2,g.T+"에 가까워지려면 뒤에 큰 수부터 놓아야 해요"]],"맞아요! 앞은 "+(g.t-1)+", 뒤는 <b>큰 수부터</b>!"),
      ask("이번엔 <b>"+g.T+"보다 큰 수</b> 중<br>가장 가까운 수는?",cards(g.D),g.hi,[[hi2,"그러면 멀어져요. 뒤에 작은 수부터 놓아요"]],"맞아요! 앞은 "+g.t+", 뒤는 <b>작은 수부터</b>!"),
      ask("둘 중 "+J(g.T,"과")+" 더 가까운 수는?",tx(g.T+" − "+g.lo+" = "+(g.T-g.lo)+"<br>"+g.hi+" − "+g.T+" = "+(g.hi-g.T)),g.a,[[g.a===g.lo?g.hi:g.lo,"차가 작은 쪽이 더 가까워요"]],"맞아요! <b>차가 작은 쪽</b>이 가까운 수예요. 꼭 두 쪽을 다 만들어 비교해요.")].concat(nearChk()) }
  function nearChk(){ return [1,2].map(function(i){ return function(){ var g=gN(); typed("확인 "+i+" · 카드를 한 번씩 모두 써서<br><b>"+g.T+"에 가장 가까운 수</b>를 만들어요",cards(g.D),[["",g.a]],(g.t-1)+"로 시작하는 가장 큰 수와 "+g.t+"로 시작하는 가장 작은 수를 만들어 비교해요") } }) }
  /* 10배와 뛰어 세기 */
  function jumpSteps(){ var a=rnd(12,98), n=rnd(3,4), d=rnd(2,6);
    return [ask(a+"만을 <b>10배</b> 하면?",tx(a+"만 × 10"),a*10+"만",[[(a+10)+"만","10을 더한 거예요. 10배는 0을 하나 붙여요"],[a+"억","만에서 억은 10000배예요"]],"맞아요! 10배 하면 자리가 한 칸씩 올라가요."),
      ask("<b>10배씩 "+n+"번</b> 하면<br>처음의 몇 배일까요?",tx(Array(n).fill("10").join(" × ")),"1"+"0".repeat(n)+"배",[[n*10+"배","10 × "+n+"이 아니라 10을 "+n+"번 곱하는 거예요"]],"맞아요! 0이 "+n+"개 붙어요."),
      ask("하루가 지날 때마다 10배가 돼요.<br><b>오늘부터 "+n+"일 후</b>면 10배를 몇 번 할까요?",tx("오늘 → 1일 후 → 2일 후 …"),n+"번",[[(n-1)+"번","화살표를 세어 봐요"],[(n+1)+"번","오늘은 아직 안 곱했어요"]],"맞아요! 날짜 수가 아니라 <b>화살표 수</b>를 세요.")].concat(jumpChk()) }
  function jumpChk(){ return [function(){ var a=rnd(2,9), n=rnd(2,3); typed("확인 1 · "+a+"만을 10배씩 "+n+"번 하면<br>몇 만일까요?",tx(a+"만 → "+Array(n).fill("□").join(" → ")),[["",a*Math.pow(10,n)]],"0을 "+n+"개 붙여요. ‘만’ 앞의 수만 써요") },
    function(){ var a=rnd(21,68), s=one([3,4,5]), k=rnd(3,4); typed("확인 2 · "+a+"0만에서 "+s+"0만씩<br>"+k+"번 뛰어 세면 몇 만일까요?",tx(a+"0만 → "+Array(k).fill("□").join(" → ")),[["",a*10+s*10*k]],s+"0만을 "+k+"번 더해요. 한 번씩 써 보면 안 헷갈려요") }] }
  /* 0에서 빌려 오기 */
  var gZ=function(w){ return pick(function(){ var a=w===4?one([1000,2000,3000,5000]):rnd(3,9)*100+rnd(0,6), b=w===4?rnd(124,a-150):rnd(127,a-110); return b>0&&b%10>a%10&&Math.floor(b/10)%10&&b<a?[a,b]:null }) };
  function zeroSteps(){ var a=gZ(3), b=gZ(4), h=Math.floor(a[0]/100), u=a[0]%10;
    return [ask(a[0]+" − "+a[1]+"의 일의 자리예요.<br>"+u+"에서 "+J(a[1]%10,"을")+" 못 빼는데 왼쪽이 <b>0</b>이에요!",vt("-",info("-",a[0],a[1])),h+"에서 1을 빌려 와요",[["0에서 그냥 빌려요","0은 빌려줄 게 없어요. 더 왼쪽을 봐요"],[a[1]%10+"에서 "+J(u,"을")+" 빼요","순서를 바꿔 빼면 안 돼요"]],"맞아요! "+J(h,"은")+" "+(h-1)+", 가운데 0은 <b>9</b>, 일의 자리는 <b>"+(u+10)+"</b>이 돼요."),
      function(){ colSolve("-",a[0],a[1],"직접 빼 봐요.<br>가운데 0이 <b>9</b>가 되는 걸 봐요","잘했어요! "+a[0]+" − "+a[1]+" = <b>"+(a[0]-a[1])+"</b>") },
      function(){ colSolve("-",b[0],b[1],"0이 세 개 있어도 똑같아요","맞아요! 0이 줄줄이 있으면 <b>9, 9, 10</b>으로 바뀌어요.<br>검산: "+(b[0]-b[1])+" + "+b[1]+" = "+b[0]) }].concat(zeroChk()) }
  function zeroChk(){ return [3,4].map(function(w,i){ return function(){ var a=gZ(w); typed("확인 "+(i+1)+" · 연습장에 세로셈으로 풀어요",big(a[0]+" − "+a[1]),[["",a[0]-a[1]]],"0이 9로 바뀌는 자리를 다시 봐요. 답 + "+a[1]+" = "+a[0]+"인지 검산!") } }) }
  /* 몫의 자리 */
  var gQ=function(two){ return pick(function(){ var b=rnd(13,48), q=two?rnd(12,39):rnd(4,9), r=rnd(1,b-1), a=b*q+r; return a>=100&&a<=999&&(Math.floor(a/10)>=b)===!!two&&b%10?{a:a,b:b,q:q,r:r}:null }) };
  function qposSteps(){ var g=gQ(1), k=gQ(0), f=Math.floor(g.a/10), t=Math.floor(g.q/10);
    return [ask(g.a+" ÷ "+g.b+"<br>앞의 두 자리 <b>"+f+"</b> 안에 "+J(g.b,"이")+" 들어갈까요?",tx(hl(f)+" "+g.a%10+" ÷ "+g.b),"들어가요 → 몫이 두 자리",[["안 들어가요 → 몫이 한 자리",f+"는 "+g.b+"보다 크거나 같아요"]],"맞아요! 앞 두 자리로 나눌 수 있으면 몫은 <b>두 자리</b>예요."),
      ask("그럼 "+k.a+" ÷ "+k.b+"의 몫은 몇 자리일까요?",tx(hl(Math.floor(k.a/10))+" "+k.a%10+" ÷ "+k.b),"한 자리",[["두 자리",Math.floor(k.a/10)+"보다 "+J(k.b,"이")+" 더 커서 앞 두 자리로는 못 나눠요"]],"맞아요! 나누기 전에 <b>몫의 자리</b>부터 정하면 큰 실수가 없어요."),
      ask(g.a+" ÷ "+g.b+"에서<br>몫의 십의 자리 숫자는?",tx(g.b+" × "+t*10+" = "+g.b*t*10+"<br>"+g.b+" × "+(t+1)*10+" = "+g.b*(t+1)*10),t,[[t+1,g.b*(t+1)*10+"은 "+g.a+"보다 커요"]],"맞아요! 그다음 "+g.a+" − "+g.b*t*10+" = "+(g.a-g.b*t*10)+". 이걸 다시 "+J(g.b,"로")+" 나눠요. 몫은 "+g.q+", 나머지는 "+g.r+".")].concat(qposChk()) }
  function qposChk(){ return [function(){ var w=rnd(0,1), g=gQ(w); ask("확인 1 · 계산하지 말고 맞혀요.<br>"+g.a+" ÷ "+g.b+"의 몫은 몇 자리?",big(g.a+" ÷ "+g.b),w?"두 자리":"한 자리",[w?"한 자리":"두 자리"],"맞아요! "+Math.floor(g.a/10)+" 안에 "+J(g.b,"이")+(w?" 들어가요":" 안 들어가요"),"앞 두 자리 "+J(Math.floor(g.a/10),"과")+" "+J(g.b,"을")+" 비교해요",{test:1})() },
    function(){ var g=gQ(1); typed("확인 2 · 연습장에 풀고<br>몫과 나머지를 써요",big(g.a+" ÷ "+g.b),[["몫",g.q],["나머지",g.r]],"몫은 두 자리예요. "+g.b+" × 몫 + 나머지 = "+g.a+"인지 검산해요") }] }
  /* 숨은 각 */
  function ovl(al,st){ var q=74,t=Math.tan(al*Math.PI/180),O=[34,24+q*t],a1=[34,24],a2=[34+q,O[1]],b1=[34,O[1]-q],b2=[34+q*t,O[1]],x=q*(t-1)/(t-1/t),P=[34+x,O[1]-q+x/t],F=function(p){ return p[0].toFixed(1)+" "+p[1].toFixed(1) }, X=function(p,t,c){ return '<text x="'+p[0].toFixed(1)+'" y="'+p[1].toFixed(1)+'" font-size="13" font-weight="700" stroke="none" fill="'+(c||"#1f2a4d")+'" text-anchor="middle">'+t+'</text>' };
    var arc=function(c,p,q,r){ var u=Math.atan2(p[1]-c[1],p[0]-c[0]),v=Math.atan2(q[1]-c[1],q[0]-c[0]),d=v-u; while(d>Math.PI) d-=2*Math.PI; while(d<-Math.PI) d+=2*Math.PI; return '<path d="M'+(c[0]+r*Math.cos(u)).toFixed(1)+' '+(c[1]+r*Math.sin(u)).toFixed(1)+' A'+r+' '+r+' 0 0 '+(d>0?1:0)+' '+(c[0]+r*Math.cos(v)).toFixed(1)+' '+(c[1]+r*Math.sin(v)).toFixed(1)+'" stroke="#e8590c" stroke-width="1.8"/>' };
    var ld=function(c,x,y){ return '<path d="M'+F(c)+' L'+x.toFixed(1)+' '+y.toFixed(1)+'" stroke="#e8590c" stroke-width="1"/>' }, mp=[P[0]-13*Math.cos(Math.atan2(P[1]-(a1[1]+b1[1])/2,P[0]-34)),P[1]-13*Math.sin(Math.atan2(P[1]-(a1[1]+b1[1])/2,P[0]-34))], R=P[0]+44, RY=P[1]-34;
    return '<svg viewBox="-14 6 '+(b2[0]+38).toFixed(0)+' '+(O[1]+16).toFixed(0)+'" style="width:100%;max-width:'+Math.min(420,(b2[0]+38)*1.45).toFixed(0)+'px" fill="none" stroke="#1f2a4d" stroke-width="2">'+(st?'<path d="M'+F(a1)+' L'+F(P)+' L'+F(b1)+' Z" fill="#ffe8cc" stroke="none"/>':'')+'<path d="M'+F(a1)+' L'+F(O)+' L'+F(a2)+' Z"/><path d="M'+F(b1)+' L'+F(O)+' L'+F(b2)+' Z"/><path d="M34 '+(O[1]-10)+' h10 v10" stroke-width="1.2"/>'+
      arc(P,a1,b1,13)+ld(mp,R-10,RY)+X([R,RY],"□","#e8590c")+arc(a2,O,a1,13)+arc(b2,O,b1,24)+X([a2[0]-9,O[1]+15],al+"°")+X([b2[0]-13,O[1]+15],(90-al)+"°")+
      (st?arc(a1,O,a2,20)+X([14,a1[1]+24],st>1?(90-al)+"°":"?","#e8590c"):"")+(st>1?arc(b1,a1,b2,11)+X([12,b1[1]+2],st>2?(180-al)+"°":"?","#e8590c"):"")+'</svg>' }
  function ext(a,b){ var L=150,A=a*Math.PI/180,B=b*Math.PI/180,x=L*Math.tan(B)/(Math.tan(A)+Math.tan(B)); x=L*Math.sin(B)*Math.cos(A)/Math.sin(A+B); var y=L*Math.sin(B)*Math.sin(A)/Math.sin(A+B), G=y+18; return '<svg viewBox="0 0 260 '+(G+14).toFixed(0)+'" style="width:100%;max-width:360px" fill="none" stroke="#1f2a4d" stroke-width="2.2"><path d="M20 '+G.toFixed(1)+' H250"/><path d="M20 '+G.toFixed(1)+' L'+(20+x).toFixed(1)+' 18 L170 '+G.toFixed(1)+'"/><path d="M190 '+G.toFixed(1)+' A20 20 0 0 0 '+(170-20*Math.cos(B)).toFixed(1)+' '+(G-20*Math.sin(B)).toFixed(1)+'" stroke="#e8590c"/><g font-size="14" font-weight="700" stroke="none" fill="#1f2a4d" text-anchor="middle"><text x="50" y="'+(G-6).toFixed(1)+'">'+a+'°</text><text x="'+(20+x+(75-x)*.42).toFixed(1)+'" y="'+(23+(G-18)*.42).toFixed(1)+'">'+(180-a-b)+'°</text><text x="'+(170+24*Math.sin(B/2+.1)).toFixed(1)+'" y="'+(G-26).toFixed(1)+'" fill="#e8590c">□</text></g></svg>' }
  function triSteps(){ var a=one([60,65,70]), T=90-a, m=180-a;
    return [ask("직각삼각형 2개를 겹쳤어요. 두 삼각형은 똑같아요.<br>색칠한 삼각형의 <b>맨 위 각</b>은?",ovl(a,1),T+"°",[[a+"°","큰 삼각형은 90°, "+a+"°, 그리고?"],["90°","직각은 왼쪽 아래에 있어요"]],"맞아요! 큰 삼각형에서 180 − 90 − "+a+" = "+T),
      ask("이번엔 그 <b>아래 각</b>이에요.<br>직선(180°)에서 빼 봐요",ovl(a,2),m+"°",[[a+"°","그건 눕힌 삼각형 안쪽의 각이에요. 직선은 180°니까 한 번 더 빼요"]],"맞아요! 눕힌 삼각형의 안쪽 각이 "+a+"°라서 180 − "+a+" = "+m),
      ask("두 각을 찾았어요. □는 몇 도?",ovl(a,3),(180-T-m)+"°",[[(T+m)+"°","180°에서 두 각을 빼야 해요"]],"맞아요! 180 − "+T+" − "+m+" = <b>"+(180-T-m)+"°</b>. 작은 삼각형을 찾는 게 열쇠예요.")].concat(triChk()) }
  function triChk(){ return [function(){ var a=rnd(8,13)*5, b=rnd(8,13)*5; typed("확인 1 · 삼각형의 한 변을 길게 늘였어요.<br>□는 몇 도일까요?",ext(a,b),[["",180-b]],"먼저 삼각형의 남은 각을 구하고, 직선 180°에서 빼요") },
    function(){ var a=one([60,65,70]); typed("확인 2 · 똑같은 직각삼각형 2개를 겹쳤어요.<br>□는 몇 도일까요?",ovl(a,0),[["",2*a-90]],"왼쪽 위 작은 삼각형의 두 각을 먼저 구해요. 맨 위는 "+(90-a)+"°예요") }] }
  var mk=function(k,t,all,chk){ L[k]={t:t,all:all,chk:chk} };
  mk("prot","각도기 읽기",protSteps,protChk); mk("many","여러 번 뒤집고 돌리기",manySteps,manyChk); mk("times","몇 배인 각 구하기",timesSteps,timesChk); mk("rem","나머지가 가장 큰 수",remSteps,remChk); mk("zero","0에서 빌려 오는 뺄셈",zeroSteps,zeroChk); mk("tri","겹친 삼각형의 숨은 각",triSteps,triChk);
  mk("qpos","몫이 몇 자리일까",qposSteps,qposChk); mk("near","가장 가까운 수 만들기",nearSteps,nearChk); mk("flip","도형 뒤집기",function(){ return [flipPic("r",1,"주황 점은 <b>오른쪽</b> 표시예요.<br>오른쪽으로 뒤집어 봐요"),flipPic("u",0,"이번엔 <b>위쪽</b>으로 뒤집어 봐요"),ask("오른쪽으로 뒤집은 모양과<br>왼쪽으로 뒤집은 모양은?",tx("↔️"),"같아요",[["달라요","둘 다 왼쪽과 오른쪽이 바뀌어요"]],"맞아요! 둘 다 왼쪽·오른쪽이 바뀌니까 <b>같아요</b>. 위쪽·아래쪽도 서로 같아요."),flipQ(),flipD()] },function(){ return [flipQ(),flipD()] });
  mk("back","처음 도형 거꾸로 찾기",backSteps,function(){ return [backQ(1),backQ(2)] }); mk("story","곱할까, 나눌까",storySteps,storyChk); mk("jump","10배와 뛰어 세기",jumpSteps,jumpChk);
  /* 문제에 맞는 교실 고르기: 개념 코드 + 문제 제목 */
  function keyFor(c,t){ c=String(c); t=String(t||""); var u=c.split(":")[0], h=function(r){ return r.test(t) };
    if(u==="4-1-1"){ if(h(/가까운 수/)) return "near"; if(h(/뛰어|10배/)) return "jump" }
    if(u==="4-1-2"){ if(h(/배일 때|배인/)) return "times"; if(c==="4-1-2:AG2") return "prot"; if(h(/겹쳐|겹친/)) return "tri" }
    if(u==="4-1-3"){ if(h(/나머지가 가장 큰/)) return "rem"; if(h(/책꽂이|몇 (상자|봉지|대)|바르게 나누기|나무 수/)) return "story"; if(h(/가장 큰 자연수/)) return "qpos" }
    if(u==="4-1-4"){ if(h(/거꾸로|처음 도형/)) return "back"; if(c==="4-1-4:MV2") return "flip"; if(c==="4-1-4:MV4") return "many" }
    return MAP[c]||(L["u"+u]?"u"+u:"") }
  window.LESSON={L:L,Q:Q,C:{},keyOf:keyFor,UL:{"4-1-1":["u4-1-1","near","jump"],"4-1-2":["u4-1-2","prot","times","tri"],"4-1-3":["mul","div","qpos","rem","zero","story"],"4-1-4":["rot","flip","many","back"]},FIRST:["prot","many","times","rem","zero","tri","qpos","near","flip","back","story","jump"],open:function(k,o){ if(!L[k]) return; shut(); O=o||{}; score=0; si=-1; steps=O.review?L[k].chk():L[k].all();
    box=document.createElement("div"); box.className="gyo"; box.innerHTML='<div class="in"><div class="tp"><button class="x" aria-label="닫기">✕</button><div class="pb"></div></div><span class="tt">🎓 '+(O.review?"다시 확인":"1분 개념 교실")+' · '+L[k].t+'</span><div class="body"></div></div>'; document.body.appendChild(box);
    $(".x").onclick=function(){ var o2=O; O=null; shut(); o2&&o2.close&&o2.close() }; next() }, _:{gSub:gSub,info:info,gMul:gMul,gDiv:gDiv,SH:SH,step:function(){ return si },n:function(){ return steps.length }}};
})();
