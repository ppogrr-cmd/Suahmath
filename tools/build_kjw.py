"""한자 앱(hanja/)을 독립 사이트 kjw/ 로 복사한다 — Vercel 프로젝트 kjwstudy (Root Directory: kjw).
한자 앱을 고친 뒤 `python3 tools/build_kjw.py` 를 다시 돌리면 kjw/ 도 같이 바뀐다.
기록은 따로 저장된다 (localStorage·Upstash 키: hanja-kjw)."""
import os, shutil, json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O=os.path.join(R,"kjw")
os.makedirs(os.path.join(O,"api"),exist_ok=True)
for f in ["hanzi-writer.min.js","strokes.js","data7.js"]: shutil.copy(os.path.join(R,"hanja",f),os.path.join(O,f))
shutil.copy(os.path.join(R,"apple-touch-icon.png"),os.path.join(O,"apple-touch-icon.png"))
s=open(os.path.join(R,"hanja","index.html")).read()
def rep(a,b,n=None):
    global s; assert a in s,a; s=s.replace(a,b)
rep('<script src="/nav.js"></script>\n','')
rep('/hanja/','/')
rep('content="Study"','content="한자 급수"'); rep('<title>Study</title>','<title>한자 급수 도전</title>')
rep('const LS="hanja-suah";','const LS="hanja-kjw";')
# 목소리는 suahstudy 서버에서 받아 온다 (Azure 키를 한 곳에만 둔다)
rep('AU.src="/api/tts?','AU.src="https://suahstudy.vercel.app/api/tts?')
rep('<nav data-subjects></nav>','<b style="font-size:17px;color:var(--subj-s)">한자 급수 도전</b>')
open(os.path.join(O,"index.html"),"w").write(s)
a=open(os.path.join(R,"api","hsync.js")).read()
assert 'const KEY = "hanja-suah";' in a
open(os.path.join(O,"api","hsync.js"),"w").write(a.replace('const KEY = "hanja-suah";','const KEY = "hanja-kjw";').replace("(suahstudy/hanja)","(kjwstudy)"))
shutil.copy(os.path.join(R,"api","tts.js"),os.path.join(O,"api","tts.js"))
json.dump({"headers":[{"source":"/","headers":[{"key":"Cache-Control","value":"no-cache, must-revalidate"}]},
                      {"source":"/index.html","headers":[{"key":"Cache-Control","value":"no-cache, must-revalidate"}]}]},
          open(os.path.join(O,"vercel.json"),"w"),indent=2)
print("kjw/ 만들었음")
