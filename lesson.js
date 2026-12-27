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
  var J=function(n,t){ var d=+String(n).slice(-1), b=[0,1,3,6,7,8].indexOf(d)>=0; return n+(t==="은"?(b?"은":"는"):t==="을"?(b?"을":"를"):t==="과"?(b?"과":"와"):(d===0||d===3||d===6?"으로":"로")) };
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
      else { var x2=x-c; if(x2<y){ if(i>0) fb((c?"1을 빌려줘서 "+J(x,"은")+" 이제 "+x2+". ":"")+x2+"에서 "+J(y,"을")+" 못 빼니까 왼쪽에서 10을 빌려요. <b>"+(x2+10)+" − "+J(y,"은")+"</b>?"); } else fb((c?"1을 빌려줘서 "+J(x,"은")+" 이제 "+x2+". ":"")+"<b>"+x2+" − "+J(y,"은")+"</b>?") } };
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
      else { tries++; if(tries<2) fb(no,1); else { fb("답은 <b>"+F.map(function(f){ return (f[0]?f[0]+" ":"")+f[1] }).join(", ")+"</b> 이에요. 연습장 풀이와 비교해서 다른 자리를 찾아봐요",1); $(".rb").remove(); I.forEach(function(x){ x.disabled=true }); ready() } } };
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
  window.LESSON={L:L,Q:Q,C:{},keyOf:function(c){ var u=String(c).split(":")[0]; return MAP[c]||(L["u"+u]?"u"+u:"") },open:function(k,o){ if(!L[k]) return; shut(); O=o||{}; score=0; si=-1; steps=O.review?L[k].chk():L[k].all();
    box=document.createElement("div"); box.className="gyo"; box.innerHTML='<div class="in"><div class="tp"><button class="x" aria-label="닫기">✕</button><div class="pb"></div></div><span class="tt">🎓 '+(O.review?"다시 확인":"1분 개념 교실")+' · '+L[k].t+'</span><div class="body"></div></div>'; document.body.appendChild(box);
    $(".x").onclick=function(){ var o2=O; O=null; shut(); o2&&o2.close&&o2.close() }; next() }, _:{gSub:gSub,info:info,gMul:gMul,gDiv:gDiv,SH:SH,step:function(){ return si },n:function(){ return steps.length }}};
})();
