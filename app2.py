# 화면 전체가 결과 이미지인 시제품(app2.html). 저장용 그림 코드는 app.src.html 것을 그대로 씀
import base64,urllib.request
old=open('app.src.html',encoding='utf-8').read()
DRAW=old[old.index("const BG='#3d4047'"):old.index("const el=(t,c,s,f)")]
def d(a,b):
    global DRAW
    assert DRAW.count(a)==1,a; DRAW=DRAW.replace(a,b)
d("BG='#3d4047',DU='#969a9f'","BG='#3b3d42',DU='#8f9297'");d("O='#f3ae72',N='#222c44'","O='#62cf8d',N='#10302a'")
d("[[-10,690],[760,690],[760,620],[1020,787],[760,954],[760,884],[-10,884]]","[[-10,660],[770,660],[770,572],[1080,766],[770,960],[770,872],[-10,872]]")
d("[[S.gives,850,BG],[S.goals,1196,O]].forEach(([a,y,c])=>{const t=sum(a)+'시간';text(t,540,y,Math.min(170,560/lay(t).w),c,'c')})",
  "[[S.gives,766,BG,60],[S.goals,1154,O,1020,'r']].forEach(([a,y,c,px,al])=>{const t=hr(sum(a)),z=Math.min(196,700/lay(t).w);text(t,px,y+z*.357,z,c,al)})")
d("(n===3?564:552)","526")
d("gap=[0,0,76,56,44,36,30][r.length]","H=S.pen?378:464,gap=[0,0,34,34,30,26,22][r.length]")
d("(474-gap*(r.length-1))","(H-gap*(r.length-1))")
d("let y=1336;","let y=1378+Math.max(0,H-zs.reduce((s,z)=>s+z*k*.76,0)-gap*(r.length-1))/2;")
d(" $('cv').setAttribute('aria-label'"," if(S.pen){x.fillStyle=N;x.fillRect(0,1794,1080,126);const p='어기면 '+S.pen;text(p,60,1884,Math.min(74,WD/lay(p).w),O)}\n $('cv').setAttribute('aria-label'")
def font(n):
    u=f'https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-{n}.woff2'
    return 'data:font/woff2;base64,'+base64.b64encode(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})).read()).decode()
T=r'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>2027 등가교환</title>
<style>@font-face{font-family:P;src:url(@@F8@@)}@font-face{font-family:Q;src:url(@@F5@@)}
*{box-sizing:border-box;margin:0;padding:0}[hidden]{display:none!important}
body{background:#26282c;font-family:Q,"Malgun Gothic",sans-serif;font-size:16px;overflow:hidden}
button,input{font:inherit;color:inherit;background:none;border:0;border-radius:0;text-align:left}button{cursor:pointer;min-height:44px}
:focus-visible{outline:2px solid currentColor;outline-offset:3px}
#app{width:100%;max-width:480px;height:var(--h,100dvh);margin:auto;display:grid;grid-template-rows:1fr 1fr;transition:grid-template-rows .35s cubic-bezier(.3,.8,.3,1);position:relative}
#app.many{grid-template-rows:40fr 60fr}#app.get{grid-template-rows:34fr 66fr}#app.give{grid-template-rows:68fr 32fr}
.half{min-height:0;overflow:hidden;display:flex;flex-direction:column;padding:0 22px}
#give{background:#3b3d42;color:#a9adb2}#get{background:#62cf8d;color:#10302a}
header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-top:18px;color:#f1ede6;font-family:P;font-size:20px;flex:none}
header label{display:flex;align-items:center;min-width:0}#name{width:3.2em;height:44px;border-bottom:2px solid #f1ede666}#name::placeholder{color:#f1ede699}
.body{flex:1;min-height:0;display:flex;flex-direction:column;overflow-y:auto;scrollbar-width:none}
#give .body{justify-content:flex-end;padding:8px 0 10px}#get .body{padding:10px 0 18px}
#give .body>:first-child{margin-top:auto}
.arrow{position:relative;height:102px;margin:0 -22px;flex:none}
.arrow svg{position:absolute;inset:0;width:100%;height:100%}.arrow b{position:absolute;inset:0;display:grid;align-items:center;padding:0 22px;font:400 46px/1.2 P}
#give .arrow b{color:transparent;background:linear-gradient(90deg,#3b3d42 var(--p,100%),#f1ede6 0);-webkit-background-clip:text;background-clip:text}#get .arrow b{justify-items:end;color:#62cf8d}
#fill{transition:width .45s cubic-bezier(.3,.8,.3,1)}
.item{display:block;flex:none;font-family:P;line-height:1.12;letter-spacing:-.012em;white-space:nowrap;width:100%;min-height:0;padding:2px 0}
.item small{display:block;font:15px/1.4 Q;letter-spacing:0;padding-bottom:6px}
.off .item small,.off .act{display:none}
.act{display:flex;gap:18px;align-items:center;margin-top:auto;flex:none}.act button{font-size:16px}
.pen{font-family:P;font-size:20px;margin-top:auto;flex:none}.words button{color:inherit}#give .words button{color:#f1ede6}.save{background:#10302a;color:#62cf8d;font-family:P!important;font-size:20px!important;flex:1;min-height:56px;text-align:center}
.ask{font-size:17px;line-height:1.5;flex:none}.big{font-family:P;font-size:42px;line-height:1.25;width:100%;height:70px;border-bottom:4px solid;letter-spacing:-.02em;flex:none}
.big::placeholder{color:inherit;opacity:.35}.call{font-family:P;font-size:30px;line-height:1.25;color:#f1ede6;width:100%;flex:none}
.words{display:flex;flex-wrap:wrap;gap:0 18px;flex:none}.words button{font-family:P;font-size:28px;min-height:50px}
.step{display:flex;align-items:center;justify-content:space-between;flex:none;margin:6px 0}.step button{font:400 44px/1 P;width:64px;height:64px;text-align:center;border:3px solid;border-radius:50%}
.step button:disabled{opacity:.3;cursor:default}.step output{font:400 46px/1 P;letter-spacing:-.02em}
.seg{display:flex;gap:22px;flex:none}.seg button{font-size:18px;opacity:.6}.seg button[aria-pressed=true]{opacity:1;box-shadow:inset 0 -3px}.seg button:disabled{opacity:.25}
#say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media(prefers-reduced-motion:no-preference){.pop #give .arrow{animation:r .7s cubic-bezier(.2,.9,.2,1)}.pop #get .arrow{animation:l .7s cubic-bezier(.2,.9,.2,1)}@keyframes r{from{transform:translateX(-100%)}}@keyframes l{from{transform:translateX(100%)}}}
@media(prefers-reduced-motion:reduce){#app,#fill{transition:none}}
@media(max-height:640px){.arrow{height:72px}.arrow b{font-size:32px}header{padding-top:6px;font-size:17px}}
</style></head><body><main id="app">
<section class="half" id="give" aria-label="포기할 것"><header><label><input id="name" maxlength="8" placeholder="이름" aria-label="이름" autocomplete="off"><span>의 2027</span></label><span>등가교환</span></header><div class="body" id="gb"></div>
<div class="arrow"><svg viewBox="0 0 1080 388" preserveAspectRatio="none" aria-hidden="true"><clipPath id="c"><rect id="fill" width="0" height="388"/></clipPath><path d="M0 88H770V0L1080 194L770 388V300H0Z" fill="#8f9297" opacity=".22"/><path clip-path="url(#c)" d="M0 88H770V0L1080 194L770 388V300H0Z" fill="#8f9297"/></svg><b id="ga"></b></div></section>
<section class="half" id="get" aria-label="목표"><div class="arrow"><svg viewBox="0 0 1080 388" preserveAspectRatio="none" aria-hidden="true"><path d="M1080 88H310V0L0 194L310 388V300H1080Z" fill="#10302a"/></svg><b id="ta"></b></div><div class="body" id="tb"></div></section>
<p id="say" aria-live="polite"></p></main><canvas id="cv" width="1080" height="1920" hidden></canvas>
<script>
const $=i=>document.getElementById(i),KEY='deungga2027-v2';let S={name:'',goals:[],gives:[],pen:''},ui=null,was=false,armed=false;
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Array.isArray(o.goals)&&Array.isArray(o.gives))S=o}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const week=t=>t.h*(t.day?7:1),sum=a=>a.reduce((s,t)=>s+week(t),0),hr=h=>h===.5?'30분':h+'시간',lab=t=>t.n+(t.day?' 하루 ':' 주 ')+hr(t.h);
const PRE=['릴스','낮잠','웹툰','게임','넷플릭스','배달 앱 구경'];
@@DRAW@@
const el=(t,c,s,f)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;if(f)e.onclick=f;if(t==='button')e.type='button';return e};
const arr=k=>k==='get'?S.goals:S.gives,left=()=>sum(S.goals)-sum(S.gives),done=()=>S.goals.length&&S.gives.length&&left()===0;
function put(e,s){for(const c of s){if(c==='1'){const g=m('1'),p=el('span','',c);p.style.marginLeft=(.04-g.l)+'em';p.style.marginRight=(g.r+.05-g.a)+'em';e.append(p)}else e.append(c)}}
const num=(e,s)=>{const d=el('span');put(d,s);e.replaceChildren(d)};
function nm(){$('name').style.width=(lay($('name').value||'이름').w+.12)+'em'}
function size(){const v=visualViewport;$('app').style.setProperty('--h',(v?Math.round(v.height):innerHeight)+'px')}
function arrows(){const n=sum(S.goals),g=sum(S.gives);$('fill').setAttribute('width',0);$('fill').style.width=(n?Math.min(1,g/n):0)*1080+'px';num($('ga'),g?hr(g):'');num($('ta'),n?hr(n):'');
 $('ga').style.setProperty('--p',(n?Math.min(1,g/n)*100:0)+'%')}
const wid=()=>Math.min(480,innerWidth)-46,split=t=>wid()/lay(t).w<40?two(t):[t];
function item(k,t,i,cap){const w=wid(),ls=k==='get'?split(t.n):[lab(t)];
 const e=el('button','item',null,()=>open(k,'time',i));e.style.fontSize=Math.min(cap,...ls.map(s=>w/lay(s).w*.97))+'px';ls.forEach(s=>{const d=el('div');put(d,s);e.append(d)});
 if(k==='get')e.append(el('small','',(t.day?'매일 ':'일주일에 ')+hr(t.h)));e.setAttribute('aria-label',lab(t)+', 수정');return e}
function limit(k,t){if(k==='get')return t.day?12:40;const r=left()+week(t);return t.day?Math.min(12,Math.floor(r/7*2)/2):Math.min(40,r)}
function open(k,mode,i){ui=k?{k,mode,i}:null;render()}
function add(k,v){v=v.trim().replace(/\s+/g,' ');const a=arr(k);if(!v){open(null);return}const j=a.findIndex(t=>t.n===v);if(j>=0){open(k,'time',j);return}if(a.length>=3)return;
 let t={n:v,day:true,h:1};if(k==='give'){const r=left();if(r<.5){open(null);return}if(r<7)t={n:v,day:false,h:Math.min(r,40)}}a.push(t);open(k,'time',a.length-1)}
function addView(k,b){b.append(el('p','ask',k==='get'?'2027년엔 뭐 할 거야?':`일주일에 ${hr(left())}, 뭘 줄여서 만들래?`));
 if(k==='give'){const w=el('div','words');PRE.filter(p=>!S.gives.some(t=>t.n===p)).forEach(p=>w.append(el('button','',p,()=>add(k,p))));b.append(w)}
 const f=el('form'),i=el('input','big');i.placeholder=k==='get'?'토익 900':'직접 입력';if(k==='give')i.style.cssText='font-size:28px;height:54px';i.maxLength=16;i.enterKeyHint='done';i.autocomplete='off';i.setAttribute('aria-label',k==='get'?'목표':'포기할 것');f.append(i);f.style.flex='none';
 const a=el('div','act'),ok=el('button','','다음',()=>add(k,i.value));if(arr(k).length||k==='give')a.append(el('button','','취소',()=>open(null)));ok.style.marginLeft='auto';ok.hidden=true;a.append(ok);a.style.marginTop='6px';
 i.oninput=()=>ok.hidden=!i.value.trim();f.onsubmit=e=>{e.preventDefault();if(i.value.trim())add(k,i.value)};b.append(f,a);return k==='get'?i:null}
function timeView(k,b){const a=arr(k),t=a[ui.i],h=el('div','item');h.style.fontSize=Math.min(40,(Math.min(480,innerWidth)-46)/lay(t.n).w*.97)+'px';put(h,t.n);b.append(h);
 const seg=el('div','seg'),s=el('div','step'),mi=el('button','','−'),pl=el('button','','+'),o=el('output'),note=el('p','ask');mi.setAttribute('aria-label','30분 줄이기');pl.setAttribute('aria-label','30분 늘리기');
 const day=el('button','','매일',()=>{t.day=true;t.h=Math.min(1,limit(k,t));up()}),wk=el('button','','일주일에',()=>{if(t.day){t.day=false;t.h=1;t.h=k==='get'?3:Math.min(3,limit(k,t))}up()});
 mi.onclick=()=>{t.h=Math.max(.5,t.h-.5);up()};pl.onclick=()=>{t.h=Math.min(Math.max(.5,limit(k,t)),t.h+.5);up()};
 function up(){const L=limit(k,t);num(o,hr(t.h));mi.disabled=t.h<=.5;pl.disabled=t.h>=L;day.setAttribute('aria-pressed',t.day);wk.setAttribute('aria-pressed',!t.day);
 if(k==='give'){day.disabled=!t.day&&left()+week(t)<3.5;const l=left();note.textContent=l>0?`${hr(l)} 모자라`:l<0?`${hr(-l)} 넘었어`:'딱 맞아'}else note.textContent=t.day?`일주일이면 ${hr(week(t))}`:'';arrows();save()}
 seg.append(day,wk);s.append(mi,o,pl);const act=el('div','act'),ok=el('button',k==='get'?'save':'save','확인',()=>open(null));if(k==='give')ok.style.cssText='background:#f1ede6;color:#3b3d42';
 act.append(el('button','','삭제',()=>{a.splice(ui.i,1);open(null)}),ok);act.style.marginTop='8px';b.append(seg,s,note,act);up()}
const PEN=['치킨 쏨','커피 돌림','프사 한 달 맡김','만 원씩 냄'];
function penView(b){const set=v=>{S.pen=v.trim().replace(/\s+/g,' ');open(null)};b.append(el('p','ask','어기면 뭐 할래?'));const w=el('div','words');w.style.color='#10302a';PEN.forEach(p=>w.append(el('button','',p,()=>set(p))));
 const f=el('form'),i=el('input','big');i.style.cssText='font-size:28px;height:54px';i.placeholder='직접 입력';i.maxLength=14;i.value=S.pen||'';i.autocomplete='off';i.enterKeyHint='done';i.setAttribute('aria-label','어기면 할 것');f.style.flex='none';f.append(i);f.onsubmit=e=>{e.preventDefault();set(i.value)};
 const a=el('div','act'),ok=el('button','','확인',()=>set(i.value));ok.style.marginLeft='auto';a.style.marginTop='6px';a.append(S.pen?el('button','','삭제',()=>set('')):el('button','','취소',()=>open(null)),ok);b.append(w,f,a);return null}
function render(){if(!S.goals.length&&!ui){ui={k:'get',mode:'add'}}const k=ui&&ui.k;armed=false;$('app').className=k||(S.goals.reduce((s,t)=>s+split(t.n).length,0)>2?'many':'');const gb=$('gb'),tb=$('tb');gb.replaceChildren();tb.replaceChildren();gb.classList.toggle('off',k==='get');tb.classList.toggle('off',k==='give');let f;
 if(k==='give')f=ui.mode==='add'?addView(k,gb):timeView(k,gb);else{const n=S.gives.length;S.gives.forEach((t,i)=>gb.append(item('give',t,i,k?18:[0,40,36,28][n])));
 if(!k){const l=left();if(l>0&&n<3)gb.append(el('button','call',n?`+ ${hr(l)} 더 줄이기`:'대신 뭐 포기할래?',()=>open('give','add')));else if(l>0)gb.append(el('p','ask',`${hr(l)} 모자라. 위에 적은 걸 눌러서 늘려 봐`));else if(l<0)gb.append(el('p','ask',`${hr(-l)} 넘었어. 눌러서 줄여 봐`))}}
 if(k==='get')f=ui.mode==='pen'?penView(tb):ui.mode==='add'?addView(k,tb):timeView(k,tb);else{const n=S.goals.length,H=$('app').clientHeight,L=S.goals.reduce((s,t)=>s+split(t.n).length,0),fit=k?(H*.32-($('give').querySelector('.arrow').offsetHeight+44))/(L*1.16):(H*(L>2?.6:.5)-($('give').querySelector('.arrow').offsetHeight+94+n*31+(done()?46:0)))/(L*1.14);S.goals.forEach((t,i)=>tb.append(item('get',t,i,Math.max(14,Math.min((k?[0,48,34,24]:[0,92,66,44])[n],fit)))));
 if(!k){const a=el('div','act');if(done()){const p=el('button','pen',S.pen?'어기면 '+S.pen:'+ 어기면 뭐 할래?',()=>open('get','pen'));tb.append(p);a.style.marginTop='0'}if(done())a.append(el('button','save','이미지 저장',shot));if(n<3)a.append(el('button','','+ 목표 추가',()=>open('get','add')));
 const r=el('button','','처음부터',()=>{if(!armed){armed=true;r.textContent='다 지울까?';return}S={name:'',goals:[],gives:[],pen:''};$('name').value='';nm();ui=null;was=false;save();render()});r.style.marginLeft='auto';a.append(r);tb.append(a)}}
 arrows();save();const d=!k&&done();if(d&&!was){$('app').classList.add('pop');$('say').textContent='교환 성립'}if(!k)was=!!d;if(f&&booted)f.focus({preventScroll:true})}
function shot(){draw();$('cv').toBlob(async b=>{const f=new File([b],'등가교환-2027.png',{type:'image/png'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
 const u=URL.createObjectURL(b),l=el('a');l.href=u;l.download=f.name;l.click();setTimeout(()=>URL.revokeObjectURL(u),5000);$('say').textContent='저장했어';const s=document.querySelector('#get .save');if(s){s.textContent='저장했어';setTimeout(()=>s.textContent='이미지 저장',1800)}})}
$('name').value=S.name;$('name').oninput=()=>{nm();S.name=$('name').value.trim();save()};$('name').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)e.target.blur()};
let booted=false;size();if(window.visualViewport)visualViewport.onresize=()=>{size();scrollTo(0,0)};onresize=()=>{size();if(!ui&&booted)render()};
const boot=()=>{nm();render();booted=true};Promise.all([document.fonts.load('100px P','가1'),document.fonts.load('16px Q','가')]).then(boot,boot);
</script></body></html>'''
open('app2.html','w',encoding='utf-8').write(T.replace('@@DRAW@@',DRAW).replace('@@F8@@',font('8ExtraBold')).replace('@@F5@@',font('5Medium')))
