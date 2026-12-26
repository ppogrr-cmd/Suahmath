/* 평일 연습 부품 — 영어·어휘에서 같이 쓴다
   DRILL.read(칸, {items:[{t:글, play:()=>Promise}], done, alive})  듣기 → 삐 → 따라 읽고 녹음 → 내 목소리와 비교
   DRILL.type(칸, {word, one, say, done(맞음?, 쓴 글)})               영어 단어 써 보기 (one: 한 번만 내는 시험용)
   녹음은 기기 안에서만 듣고 버린다(서버에 올리지 않음). */
(function(){
  var css='#vcBtns[hidden],#nx[hidden],#mn[hidden]{display:none!important}'+
    '.dr{margin-top:16px;text-align:center}.dr .dt{font:400 20px/1.4 "Jua","Pretendard Variable",sans-serif;color:#1f2a4d;margin-bottom:10px}'+
    '.dr .dmic{width:76px;height:76px;border-radius:50%;border:0;font-size:32px;color:#fff;background:linear-gradient(180deg,#ff8787,#e03131);box-shadow:0 5px 0 #b02525}'+
    '.dr .dmic.on{background:#c92a2a;font-size:24px}.dr .dlv{height:8px;width:70%;margin:12px auto 0;border-radius:4px;background:#ffe3e3;overflow:hidden}.dr .dlv i{display:block;height:100%;width:0;background:#fa5252}'+
    '.dr .dh{margin-top:8px;font-size:15px;font-weight:700;color:#4a5170}.dr .db{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px}'+
    '.dr .db button{border:0;border-radius:99px;padding:12px 18px;font-size:16px;font-weight:800;background:#f1f3f5;color:#343a55}.dr .db .hi{background:var(--subj);color:#fff}.dr button:disabled{opacity:.4}'+
    '.dr input{width:100%;box-sizing:border-box;border:3px solid #dde4f0;border-radius:18px;padding:14px;text-align:center;font:700 30px/1.3 "Pretendard Variable",sans-serif;letter-spacing:2px;color:#1f2a4d;background:#fff}.dr input:focus{outline:none;border-color:var(--subj)}'+
    '.dr .lt{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:4px 0 14px;font:700 28px/1.2 "Pretendard Variable",sans-serif}.dr .lt i{font-style:normal;min-width:20px;border-bottom:3px solid #adb5bd;color:#1f2a4d}.dr .lt i.sp{border:0;min-width:10px}.dr .lt i.bad{color:#e03131;border-color:#e03131}';
  var st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
  var W=function(ms){ return new Promise(function(r){ setTimeout(r,ms) }) };
  var esc=function(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c] }) };
  var AC=window.AudioContext||window.webkitAudioContext, ctx=null, mic=null, node=null, src=null, tok=0, PL=new Audio(), last=null;
  function unlock(){ try{ if(AC&&!ctx) ctx=new AC(); if(ctx&&ctx.state!=="running") ctx.resume() }catch(e){} }
  document.addEventListener("touchend",unlock,{capture:true}); document.addEventListener("click",unlock,{capture:true});
  function off(){ try{ src&&src.disconnect(); node&&node.disconnect() }catch(e){} src=node=null; if(mic){ mic.getTracks().forEach(function(t){ t.stop() }); mic=null } }
  function stop(){ tok++; off(); try{ PL.pause() }catch(e){} }
  var can=function(){ return !!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&AC) };
  function beep(){ try{ unlock(); var o=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime; o.frequency.value=880;
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.4,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.28); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+.3) }catch(e){} return W(380) }
  function wav(bufs,rate){ var n=0,o=0; bufs.forEach(function(b){ n+=b.length }); var all=new Float32Array(n); bufs.forEach(function(b){ all.set(b,o); o+=b.length });
    var R=16000, k=rate/R, m=Math.floor(n/k), b=new ArrayBuffer(44+m*2), d=new DataView(b), i, S=function(p,s){ for(var j=0;j<s.length;j++) d.setUint8(p+j,s.charCodeAt(j)) };
    S(0,"RIFF"); d.setUint32(4,36+m*2,true); S(8,"WAVEfmt "); d.setUint32(16,16,true); d.setUint16(20,1,true); d.setUint16(22,1,true); d.setUint32(24,R,true); d.setUint32(28,R*2,true); d.setUint16(32,2,true); d.setUint16(34,16,true); S(36,"data"); d.setUint32(40,m*2,true);
    for(i=0;i<m;i++) d.setInt16(44+i*2,Math.max(-1,Math.min(1,all[Math.floor(i*k)]))*32767,true);
    return URL.createObjectURL(new Blob([b],{type:"audio/wav"})) }
  /* 말을 시작했다가 1.3초 조용하면 끝. 말이 없으면 null, 마이크를 못 쓰면 "nomic" */
  async function rec(len,my,onlv,ctl){
    try{ unlock(); mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}) }catch(e){ return "nomic" }
    if(my!==tok){ off(); return null }
    try{ await Promise.race([ctx.resume(),W(600)]) }catch(e){}
    var bufs=[], t0=Date.now(), spoke=0, lastS=0, lv=0;
    src=ctx.createMediaStreamSource(mic); node=ctx.createScriptProcessor(4096,1,1);
    node.onaudioprocess=function(e){ var d=e.inputBuffer.getChannelData(0), q=0; bufs.push(new Float32Array(d)); for(var i=0;i<d.length;i+=4) q+=d[i]*d[i]; lv=Math.sqrt(q/(d.length/4)); var n=Date.now(); if(lv>.02){ lastS=n; if(!spoke&&n-t0>250) spoke=n } };
    src.connect(node); node.connect(ctx.destination);
    var max=Math.max(6000,len*170);
    while(true){ await W(100); if(my!==tok) return null; onlv(lv); var n=Date.now(); if(ctl.end||(spoke&&n-lastS>1300&&n-spoke>500)||n-t0>max) break }
    await W(120); if(my!==tok) return null; var rate=ctx.sampleRate; off(); return (spoke||ctl.end)&&bufs.length?wav(bufs,rate):null;
  }
  function playMine(u){ return new Promise(function(r){ PL.onended=PL.onerror=function(){ r() }; PL.src=u; var p=PL.play(); p&&p.catch&&p.catch(function(){ r() }); setTimeout(r,20000) }) }
  function read(host,o){
    stop(); var my=tok, urls=[], i=0;
    var alive=function(){ return my===tok&&document.contains(host)&&(!o.alive||o.alive()) };
    host.className="dr";
    var bind=function(m){ Object.keys(m).forEach(function(k){ var b=host.querySelector("[data-d="+k+"]"); if(b) b.onclick=function(e){ e.stopPropagation(); m[k](b) } }) };
    var lab=function(){ return o.items.length>1?" ("+(i+1)+"/"+o.items.length+")":"" };
    function manual(t){ host.innerHTML='<div class="dt">'+t+'</div><div class="db"><button data-d="mic">🎙️ 다시 해 보기</button><button class="hi" data-d="ok">🗣 소리 내어 읽었어요</button></div>';
      bind({mic:function(){ one(true) },ok:function(){ step() }}) }
    function step(){ i++; if(i<o.items.length) one(); else end() }
    async function one(again){
      var it=o.items[i], ctl={}; if(o.onItem) o.onItem(i);
      host.innerHTML='<div class="dt">👂 잘 들어 보세요'+lab()+'</div>';
      if(!again||o.again!==0){ await it.play(); if(!alive()) return; await W(300) } if(!alive()) return;
      if(!can()) return manual("소리 내어 따라 읽어 보세요"+lab());
      host.innerHTML='<div class="dt">삐 소리가 나면 따라 읽어요!</div>'; await beep(); if(!alive()) return;
      host.innerHTML='<div class="dt">🎙️ 소리 내어 읽어요!'+lab()+'</div><button class="dmic on" data-d="end" aria-label="녹음 끝내기">■</button><div class="dlv"><i></i></div><div class="dh">다 읽으면 저절로 멈춰요</div>';
      bind({end:function(){ ctl.end=1 }});
      var u=await rec(it.t.length,my,function(l){ var b=host.querySelector(".dlv i"); if(b) b.style.width=Math.min(100,l*900)+"%" },ctl);
      if(!alive()) return;
      if(u==="nomic") return manual("마이크를 쓸 수 없어요. 소리 내어 읽고 눌러 주세요"+lab());
      if(!u) return manual("소리가 잘 안 들렸어요"+lab());
      if(last&&urls.indexOf(last)<0) URL.revokeObjectURL(last); urls[i]=u; last=u; step();
    }
    function end(){
      i=o.items.length-1; var mine=urls.filter(Boolean);
      host.innerHTML='<div class="dt">잘 읽었어요! 👏</div>'+(mine.length?'<div class="db"><button data-d="md">▶ 원래 소리</button><button data-d="me">▶ 내 목소리</button><button data-d="re">🎙️ 다시 읽기</button></div>':'');
      bind({md:async function(){ for(var k=0;k<o.items.length&&alive();k++) await o.items[k].play() },me:async function(){ for(var k=0;k<mine.length&&alive();k++) await playMine(mine[k]) },re:function(){ stop(); my=tok; urls=[]; i=0; one() }});
      if(!host._done){ host._done=1; o.done&&o.done() }
    }
    one();
  }
  var norm=function(s){ return String(s).toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z0-9' -]/g,"").replace(/[\s-]+/g," ").trim() };
  function blanks(w,show,typed){ var t=typed==null?null:norm(typed), n=norm(w); return '<div class="lt">'+[...w].map(function(c,i){ if(c===" ") return '<i class="sp">&nbsp;</i>';
    return '<i class="'+(t!=null&&t[i]!==n[i]?"bad":"")+'">'+(show||i===0||!/[a-z0-9]/i.test(c)?esc(c):"&nbsp;")+'</i>' }).join("")+'</div>' }
  function type(host,o){
    var tries=0; host.className="dr";
    var form=function(show,typed,msg){
      host.innerHTML=blanks(o.word,show,typed)+'<input type="text" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="여기에 써요" aria-label="영어 단어 쓰기"><div class="dh">'+msg+'</div>'+
        '<div class="db">'+(o.say?'<button data-d="say">🔊 소리 듣기</button>':'')+(o.one?'<button data-d="no">모르겠어요</button>':'')+'<button class="hi" data-d="go">다 썼어요 ✓</button></div>';
      var inp=host.querySelector("input"), sub=function(){ var v=inp.value; if(!norm(v)) return inp.focus(); var ok=norm(v)===norm(o.word);
        if(ok||o.one) return o.done(ok&&!tries,v); tries++; form(true,v,"빨간 글자를 다시 보고, 보면서 한 번 더 써 봐요"); host.querySelector("input").focus() };
      inp.onkeydown=function(e){ if(e.key==="Enter"&&!e.isComposing) sub() };
      host.querySelector("[data-d=go]").onclick=function(e){ e.stopPropagation(); sub() };
      var s=host.querySelector("[data-d=say]"); if(s) s.onclick=function(e){ e.stopPropagation(); o.say() };
      var n=host.querySelector("[data-d=no]"); if(n) n.onclick=function(e){ e.stopPropagation(); o.done(false,"") };
    };
    form(!!o.copy,null,o.copy?"보면서 그대로 써 봐요":"첫 글자를 보고 써 봐요");
  }
  window.DRILL={read:read,type:type,stop:stop,norm:norm};
})();
