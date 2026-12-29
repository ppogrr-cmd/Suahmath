/* ✏️ 모눈종이에 손으로 그리는 답안지 — 수학(평면도형의 이동)과 1분 개념 교실에서 같이 쓴다
   모양: {cells:[[행,열],…]} 또는 {poly:[[[x,y],…],…], open:[선…]}      움직이기 GD.move(모양,N,"F R1")  F 좌우 V 상하 R1~R3 시계 방향 90°씩
   답안지: {N:[열,행], snap:.5?, free:스스로 채점, P:[{t:이름, a:정답 모양, fix:자리까지 맞아야 함, show:미리 그려 둘 모양, dots:[[x,y,이름]]}]}
   GD.init(칸,답안지) → {check(),mark(결과),showAns(),n()}   GD.svg(답안지,"a"|"show") → 그림 */
(function(){
  var css='.gd{display:flex;flex-wrap:wrap;gap:14px 12px;justify-content:center}.gd .pn{text-align:center}.gd .pn b{display:block;font-size:15px;color:#334;margin-bottom:5px}.gd canvas{display:block;border-radius:12px;background:#fff;box-shadow:0 0 0 2px #cfd9ee;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none}.gd .bad canvas{box-shadow:0 0 0 3px #ff8787}.gd .good canvas{box-shadow:0 0 0 3px #51cf66}'+
    '.gd .tb{display:flex;gap:6px;justify-content:center;margin-top:6px}.gd .tb button{border:0;background:#edf2ff;border-radius:10px;padding:8px 12px;font:700 14px/1 inherit;color:#334}.gdsv{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:10px 0}.gdsv span{text-align:center;font-size:13px;font-weight:700}.gdsv svg{display:block!important;margin:4px auto 0!important;width:auto!important;max-width:100%!important}';
  var st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
  function pt(p,o,N){ var x=p[0],y=p[1]; if(o==="F") return [N-x,y]; if(o==="V") return [x,N-y]; for(var k=+o.charAt(1);k>0;k--){ var t=x; x=N-y; y=t } return [x,y] }
  function polys(s){ return s.cells?s.cells.map(function(c){ return [[c[1],c[0]],[c[1]+1,c[0]],[c[1]+1,c[0]+1],[c[1],c[0]+1]] }):(s.poly||[]) }
  function norm(s){ return s.cells?{cells:s.cells}:s }
  function move(s,N,ops){ var L=String(ops||"").split(" ").filter(Boolean), f=function(p){ return L.reduce(function(a,o){ return pt(a,o,N) },p) };
    if(s.cells) return {cells:s.cells.map(function(c){ var q=f([c[1]+.5,c[0]+.5]); return [Math.floor(q[1]),Math.floor(q[0])] })};
    return {poly:(s.poly||[]).map(function(p){ return p.map(f) }),open:(s.open||[]).map(function(p){ return p.map(f) })} }
  /* 바깥 선(꼭 그려야 함)과 칸 사이 선(그려도 됨) */
  function edges(s){ var out=[],inn=[];
    if(s.cells){ var m={}; polys(s).forEach(function(p){ p.forEach(function(a,i){ var b=p[(i+1)%4], k=[a.join(),b.join()].sort().join("|"); (m[k]=m[k]||[]).push([a,b]) }) }); Object.keys(m).forEach(function(k){ (m[k].length>1?inn:out).push(m[k][0]) }) }
    else { (s.poly||[]).forEach(function(p){ p.forEach(function(a,i){ out.push([a,p[(i+1)%p.length]]) }) }); (s.open||[]).forEach(function(p){ for(var i=1;i<p.length;i++) out.push([p[i-1],p[i]]) }) }
    return {out:out,inn:inn} }
  function dseg(p,s){ var a=s[0],b=s[1],dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0; return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy) }
  function samp(segs){ var o=[]; segs.forEach(function(s){ var n=Math.max(1,Math.ceil(Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1])/.12)); for(var i=0;i<=n;i++) o.push([s[0][0]+(s[1][0]-s[0][0])*i/n,s[0][1]+(s[1][1]-s[0][1])*i/n]) }); return o }
  function inside(p,L){ return L.some(function(g){ var c=false; for(var i=0,j=g.length-1;i<g.length;j=i++) if((g[i][1]>p[1])!==(g[j][1]>p[1])&&p[0]<(g[j][0]-g[i][0])*(p[1]-g[i][1])/(g[j][1]-g[i][1])+g[i][0]) c=!c; return c }) }
  function segsOf(stk){ var o=[]; stk.forEach(function(s){ if(s.length===1) o.push([s[0],s[0]]); for(var i=1;i<s.length;i++) o.push([s[i-1],s[i]]) }); return o }
  function grade(stk,p,N){   // 그린 선이 정답 선을 덮는지, 엉뚱한 선이 없는지
    var S=segsOf(stk); if(!S.length) return {ok:false,empty:true};
    if(p.point){ var ds=samp(S).map(function(q){ return Math.hypot(q[0]-p.point[0],q[1]-p.point[1]) }); return {ok:Math.min.apply(null,ds)<.4&&Math.max.apply(null,ds)<.75,dx:0,dy:0} }
    var E=edges(p.a), A=samp(E.out), all=E.out.concat(E.inn), Q=samp(S), PL=polys(p.a), best=null;
    for(var dx=p.fix?0:-N[0];dx<=(p.fix?0:N[0]);dx++) for(var dy=p.fix?0:-N[1];dy<=(p.fix?0:N[1]);dy++){
      if(A.some(function(q){ var x=q[0]+dx,y=q[1]+dy; return x<-.01||y<-.01||x>N[0]+.01||y>N[1]+.01 })) continue;
      var cov=A.filter(function(q){ var z=[q[0]+dx,q[1]+dy]; return S.some(function(s){ return dseg(z,s)<.27 }) }).length/A.length;
      var str=Q.filter(function(q){ var z=[q[0]-dx,q[1]-dy]; return !all.some(function(s){ return dseg(z,s)<.3 })&&!inside(z,PL) }).length/Q.length;
      if(!best||cov-str>best.v) best={v:cov-str,cov:cov,str:str,dx:dx,dy:dy} }
    return {ok:best.cov>=.92&&best.str<=.1,dx:best.dx,dy:best.dy,cov:best.cov,str:best.str} }
  /* 삐뚤빼뚤한 선을 모눈에 맞춰 곧게 */
  function rdp(p,e){ if(p.length<3) return p; var m=0,k=0; for(var i=1;i<p.length-1;i++){ var d=dseg(p[i],[p[0],p[p.length-1]]); if(d>m){ m=d; k=i } } return m>e?rdp(p.slice(0,k+1),e).slice(0,-1).concat(rdp(p.slice(k),e)):[p[0],p[p.length-1]] }
  function tidy(p,g){ var c=p; if(p.length>2&&Math.hypot(p[0][0]-p[p.length-1][0],p[0][1]-p[p.length-1][1])<.5){ var h=0,mi=0; p.forEach(function(q,i){ var d=Math.hypot(q[0]-p[0][0],q[1]-p[0][1]); if(d>h){ h=d; mi=i } }); c=rdp(p.slice(0,mi+1),.27).slice(0,-1).concat(rdp(p.slice(mi),.27)) } else c=rdp(p,.27);
    var o=[]; c.forEach(function(q){ var r=[Math.round(q[0]/g)*g,Math.round(q[1]/g)*g], z=Math.hypot(q[0]-r[0],q[1]-r[1])<.42*g+.05?r:q, l=o[o.length-1]; if(!l||l[0]!==z[0]||l[1]!==z[1]) o.push(z) }); return o }
  function init(el,sp){
    var W=el.clientWidth||340, N=sp.N, two=sp.P.length>1, M=12, c=Math.floor(Math.min(two?44:N[0]>8?60:56,((two?(W-14)/2:W)-2*M)/N[0])), pen=false, T=[];
    el.innerHTML='<div class="gd">'+sp.P.map(function(p,i){ return '<div class="pn" data-i="'+i+'">'+(p.t?'<b>'+p.t+'</b>':'')+'<canvas></canvas><div class="tb"><button data-u>↶ 되돌리기</button><button data-x>🗑 지우기</button></div></div>' }).join("")+'</div>';
    [].forEach.call(el.querySelectorAll(".pn"),function(d,i){
      var cv=d.querySelector("canvas"), x=cv.getContext("2d"), r=window.devicePixelRatio||1, w=N[0]*c+2*M, h=N[1]*c+2*M, S=[], cur=null, P=sp.P[i], ans=null;
      cv.width=w*r; cv.height=h*r; cv.style.width=w+"px"; cv.style.height=h+"px";
      var X=function(p){ return [(M+p[0]*c)*r,(M+p[1]*c)*r] };
      var path=function(p,close){ x.beginPath(); p.forEach(function(q,k){ var z=X(q); k?x.lineTo(z[0],z[1]):x.moveTo(z[0],z[1]) }); if(close) x.closePath() };
      var shape=function(s,col,fill,lw,dash,dx,dy){ var mv=function(p){ return p.map(function(q){ return [q[0]+(dx||0),q[1]+(dy||0)] }) }; x.lineWidth=lw*r; x.strokeStyle=col; x.setLineDash(dash?[7*r,5*r]:[]); polys(s).forEach(function(p){ if(fill){ path(mv(p),1); x.fillStyle=fill; x.fill() } }); edges(s).out.forEach(function(e){ path(mv(e)); x.stroke() }); x.setLineDash([]) };
      var draw=function(){ var k,z; x.clearRect(0,0,cv.width,cv.height); x.lineCap="round"; x.lineJoin="round"; x.lineWidth=r; x.strokeStyle="#c5d0e6"; for(k=0;k<=N[0];k++){ path([[k,0],[k,N[1]]]); x.stroke() } for(k=0;k<=N[1];k++){ path([[0,k],[N[0],k]]); x.stroke() }
        if(P.show) shape(P.show,"#495057","rgba(73,80,87,.18)",2);
        (P.dots||[]).forEach(function(q){ z=X(q); x.fillStyle="#1f2a4d"; x.beginPath(); x.arc(z[0],z[1],5*r,0,7); x.fill(); if(q[2]){ x.font="700 "+15*r+"px sans-serif"; x.fillText(q[2],z[0]+7*r,z[1]-7*r) } });
        if(ans){ if(P.point){ z=X(P.point); x.fillStyle="#2f9e44"; x.beginPath(); x.arc(z[0],z[1],7*r,0,7); x.fill() } else if(P.a) shape(P.a,"#2f9e44","rgba(81,207,102,.25)",4,1,ans.dx,ans.dy) }
        x.strokeStyle="#364fc7"; x.lineWidth=3.5*r; S.concat(cur?[cur]:[]).forEach(function(s){ if(s.length===1){ z=X(s[0]); x.fillStyle="#364fc7"; x.beginPath(); x.arc(z[0],z[1],5*r,0,7); x.fill() } else { path(s); x.stroke() } }) };
      var at=function(e){ var b=cv.getBoundingClientRect(), k=b.width/w; return [((e.clientX-b.left)/k-M)/c,((e.clientY-b.top)/k-M)/c] };
      cv.addEventListener("pointerdown",function(e){ if(e.pointerType==="pen") pen=true; else if(pen&&e.pointerType==="touch") return; if(cur) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId) }catch(_){} d.classList.remove("bad","good"); cur=[at(e)]; draw() });
      cv.addEventListener("pointermove",function(e){ if(!cur||(pen&&e.pointerType==="touch")) return; e.preventDefault(); cur.push(at(e)); draw() });
      var up=function(e){ if(!cur||(pen&&e.pointerType==="touch")) return; var far=0; cur.forEach(function(q){ far=Math.max(far,Math.hypot(q[0]-cur[0][0],q[1]-cur[0][1])) }); var g=sp.snap||1, t=far<.25?[[Math.round(cur[0][0]/g)*g,Math.round(cur[0][1]/g)*g]]:sp.free?tidy(cur,g):tidy(cur,g); if(t.length>1) t.raw=cur; S.push(t); cur=null; draw() };
      cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
      d.querySelector("[data-u]").onclick=function(){ S.pop(); d.classList.remove("bad","good"); draw() }; d.querySelector("[data-x]").onclick=function(){ S.length=0; d.classList.remove("bad","good"); draw() };
      T.push({n:function(){ return S.length },g:function(){ var pts=S.filter(function(s){ return s.length>1 }); var a=grade(P.point?S:pts,P,N); if(a.ok||P.point) return a; var b=grade(pts.map(function(s){ return s.raw||s }),P,N); return b.ok?b:a },mk:function(ok){ d.classList.remove("bad","good"); d.classList.add(ok?"good":"bad") },ans:function(b){ ans=b||{dx:0,dy:0}; draw() }}); draw() });
    var last=null;
    return {n:function(){ return T.reduce(function(a,t){ return a+t.n() },0) },
      check:function(){ var e=T.filter(function(t){ return !t.n() }).length; if(e) return {need:T.length>1?"아직 안 그린 모눈이 "+e+"개 있어요":"모눈종이에 먼저 그려 봐요"}; if(sp.free) return {free:true}; var R=T.map(function(t){ return t.g() }); last=R; return {ok:R.every(function(x){ return x.ok }),R:R,bad:R.filter(function(x){ return !x.ok }).length} },
      mark:function(g){ g.R&&g.R.forEach(function(x,i){ T[i].mk(x.ok) }) }, showAns:function(){ T.forEach(function(t,i){ if(sp.P[i].a||sp.P[i].point) t.ans(last&&last[i]&&last[i].ok?last[i]:null) }) }};
  }
  function svg(sp,w,z){ z=z||(sp.N[0]>8?20:24); return '<div class="gdsv">'+sp.P.map(function(p){ var W=sp.N[0]*z+8,H=sp.N[1]*z+8,h="",i,q=function(a){ return (4+a[0]*z)+" "+(4+a[1]*z) }, s=w==="a"?p.a:p.show;
    for(i=0;i<=sp.N[0];i++) h+='<path d="M'+q([i,0])+" L"+q([i,sp.N[1]])+'" stroke="#c5cbd8" stroke-width="1"/>'; for(i=0;i<=sp.N[1];i++) h+='<path d="M'+q([0,i])+" L"+q([sp.N[0],i])+'" stroke="#c5cbd8" stroke-width="1"/>';
    if(s){ polys(s).forEach(function(g){ h+='<path d="M'+g.map(q).join(" L")+' Z" fill="#74a0fc" fill-opacity=".35" stroke="none"/>' }); edges(s).out.forEach(function(e){ h+='<path d="M'+q(e[0])+" L"+q(e[1])+'" stroke="#1f2a4d" stroke-width="2.4" stroke-linecap="round"/>' }) }
    if(w==="a"&&p.point) h+='<circle cx="'+(4+p.point[0]*z)+'" cy="'+(4+p.point[1]*z)+'" r="5" fill="#2f9e44"/>';
    (p.dots||[]).forEach(function(d){ h+='<circle cx="'+(4+d[0]*z)+'" cy="'+(4+d[1]*z)+'" r="4" fill="#1f2a4d"/>'+(d[2]?'<text x="'+(9+d[0]*z)+'" y="'+(d[1]*z-1)+'" font-size="12" fill="#1f2a4d">'+d[2]+'</text>':'') });
    return '<span>'+(p.t||"")+'<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" fill="none">'+h+'</svg></span>' }).join("")+'</div>' }
  window.GD={init:init,svg:svg,move:move,edges:edges};
})();
