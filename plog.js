/* 학부모 탭용 하루 기록 — 과목 화면마다 불러 쓴다 (/api/parent 로 보낸다).
   - 공부 시간: 화면이 켜져 있고 2분 안에 만지거나 누른 적이 있을 때만 5초씩 센다.
   - 문제: PLOG.q(맞음?, {nofast:1}) — 앞 답 뒤 2초 안에 또 답하면 '빨리 찍은 답'으로 센다.
   - 70% 미달: PLOG.fail() — 미션 기준을 못 채워 다시 풀기로 간 횟수(1분에 한 번만 센다).
   기록은 기기에 먼저 모아 두었다가 30초마다, 그리고 화면을 떠날 때 보낸다. */
(function(){
  var p=location.pathname, S=null;
  if(p.indexOf("/math")===0||p.indexOf("/Suahmath")===0) S="math";
  else if(p.indexOf("/voca")===0) S="eng";
  else if(p.indexOf("/chinese")===0) S="zh";
  else if(p.indexOf("/hanja")===0) S="hj";
  else if(p.indexOf("/eohwi")===0) S="eo";
  else if(p.indexOf("/tamgu")===0) S="tg";
  else if(p.indexOf("/malang")===0) S="ml";
  var noop=function(){};
  if(!S){ window.PLOG={q:noop,fail:noop}; return }
  var BK="plog-buf", IDLE=120e3, TICK=5e3, FAST=2000;
  var ymd=function(t){ return new Date((t||Date.now())+9*3600e3).toISOString().slice(0,10) };
  var buf; try{ buf=JSON.parse(localStorage.getItem(BK)||"{}")||{} }catch(e){ buf={} }
  function row(){ var d=ymd(), k=d+"|"+S; return buf[k]||(buf[k]={d:d,s:S,sec:0,q:0,ok:0,fast:0,fail:0}) }
  function keep(){ try{ localStorage.setItem(BK,JSON.stringify(buf)) }catch(e){} }
  /* 오늘 이 기기에서 공부한 시간(말랑이 빼고) — '오늘 할 일'의 30분 안내에 쓴다 */
  function dayAdd(){ try{ var d=ymd(), o=JSON.parse(localStorage.getItem("plog-today")||"{}")||{}; if(o.d!==d) o={d:d,sec:0}; o.sec+=TICK/1000; localStorage.setItem("plog-today",JSON.stringify(o)) }catch(e){} }
  var lastAct=Date.now(), lastQ=0, lastFail=0;
  ["pointerdown","keydown","touchstart","wheel","scroll","input"].forEach(function(e){ addEventListener(e,function(){ lastAct=Date.now() },{passive:true,capture:true}) });
  setInterval(function(){
    if(document.visibilityState!=="visible"||Date.now()-lastAct>IDLE) return;
    var r=row(), now=Date.now(); r.sec+=TICK/1000; if(S!=="ml") dayAdd(); if(!r.f) r.f=now; r.l=now; keep();
  },TICK);
  function q(ok,o){
    var r=row(), now=Date.now(); r.q++; if(ok) r.ok++;
    var fs=!(o&&o.nofast)&&lastQ&&now-lastQ<FAST; if(fs) r.fast++;
    window.XTRA&&XTRA.q(S,ok,fs);
    lastQ=now; lastAct=now; if(!r.f) r.f=now; r.l=now; keep();
  }
  function fail(){ var now=Date.now(); if(now-lastFail<60e3) return; lastFail=now; row().fail++; keep() }
  var sending=false;
  function rows(){ var a=[]; for(var k in buf){ var r=buf[k]; if(r.sec||r.q||r.fail) a.push(r) } return a }
  function flush(beacon){
    var a=rows(); if(!a.length||sending) return;
    var body=JSON.stringify({op:"log",rows:a});
    if(beacon&&navigator.sendBeacon){ if(navigator.sendBeacon("/api/parent",new Blob([body],{type:"text/plain"}))){ buf={}; keep() } return }
    sending=true; var sent=buf; buf={}; keep();
    fetch("/api/parent",{method:"POST",headers:{"Content-Type":"application/json"},body:body,keepalive:true})
      .then(function(r){ if(!r.ok) throw 0 })
      .catch(function(){ for(var k in sent){ var a2=sent[k], b2=buf[k]; if(!b2) buf[k]=a2; else ["sec","q","ok","fast","fail"].forEach(function(f){ b2[f]+=a2[f]||0 }) } keep() })
      .then(function(){ sending=false });
  }
  setInterval(function(){ flush(false) },30e3);
  addEventListener("visibilitychange",function(){ if(document.visibilityState==="hidden") flush(true) });
  addEventListener("pagehide",function(){ flush(true) });
  setTimeout(function(){ flush(false) },3000);
  window.PLOG={q:q,fail:fail,flush:flush};
})();
