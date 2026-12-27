# 화살표 카드 구성 + 색 고르기 앱 -> app3.html
import base64,urllib.request
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
OUT=Path(__file__).with_name('app3.html')
def font(n):
    u=f'https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-{n}.woff2'
    return 'data:font/woff2;base64,'+base64.b64encode(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read()).decode()
T=r'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>2027 등가교환</title>
<style>@font-face{font-family:P;src:url(@@F8@@)}@font-face{font-family:Q;src:url(@@F5@@)}
*{box-sizing:border-box;margin:0;padding:0}[hidden]{display:none!important}
body{background:#e4e4e2;font-family:Q,"Malgun Gothic",sans-serif;font-size:16px;overflow:hidden}
button,input{font:inherit;color:inherit;background:none;border:0;border-radius:0;text-align:inherit}button{cursor:pointer;min-height:44px}
:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
#app{--g1:#a5a6a8;--g2:#3f4145;--d:#1b1c1f;width:100%;max-width:480px;height:var(--h,100dvh);margin:auto;background:#fff;color:var(--d);display:flex;flex-direction:column;overflow:hidden}
header{height:60px;flex:none;display:flex;align-items:center;padding:8px 20px 0;font:25px P;letter-spacing:-.02em;white-space:nowrap}
#name{font-size:1em;height:44px;box-shadow:inset 0 -2px #0002;letter-spacing:inherit}#name::placeholder{color:inherit;opacity:.4}
section{position:relative;flex:none;overflow:hidden;transition:height .35s cubic-bezier(.3,.8,.3,1),clip-path .35s cubic-bezier(.3,.8,.3,1)}
#give{color:var(--g2);background:linear-gradient(var(--g1),var(--g1)) 0 0/var(--p,100%) 100% no-repeat #dededd;transition:height .35s cubic-bezier(.3,.8,.3,1),clip-path .35s cubic-bezier(.3,.8,.3,1),background-size .45s;clip-path:polygon(0 11.3%,73.1% 11.3%,73.1% 0,97.2% 50%,73.1% 100%,73.1% 88.7%,0 88.7%)}
#get{color:var(--at);background:var(--a);text-align:right;clip-path:polygon(100% 11.3%,26.9% 11.3%,26.9% 0,2.8% 50%,26.9% 100%,26.9% 88.7%,100% 88.7%)}
#pen{color:#fff;background:var(--d)}
#give.ed{clip-path:polygon(0 0,73.1% 0,100% 0,100% 50%,100% 100%,73.1% 100%,0 100%)}#get.ed{text-align:left;clip-path:polygon(100% 0,26.9% 0,0 0,0 50%,0 100%,26.9% 100%,100% 100%)}
.body{position:absolute;inset:11.3% 0;padding:6px 20px;display:flex;flex-direction:column;justify-content:center;overflow:hidden}
#give .body{right:14%}#get .body{left:14%}.ed .body,#pen .body{inset:0!important;padding:12px 20px;justify-content:flex-start;overflow-y:auto;scrollbar-width:none}
.lab{font:21px/28px P;letter-spacing:-.02em;flex:none}.item{display:block;flex:none;font-family:P;line-height:1.14;white-space:nowrap;min-height:0;letter-spacing:-.012em}.item small{display:block;font:14px/20px Q;letter-spacing:0}
.call{font:26px/40px P;letter-spacing:-.02em;color:#1b1c1f;flex:none;white-space:nowrap}
#band{display:block;width:100%;height:100%;text-align:center;font-family:P;letter-spacing:-.02em;white-space:nowrap}
.top{display:flex;justify-content:flex-end;align-items:center;gap:14px;flex:none}
.more{font-size:17px;height:44px;flex:none;align-self:flex-end}
.ask{font-size:17px;line-height:1.5;flex:none}.big{font-family:P;font-size:42px;line-height:1.25;width:100%;height:66px;border-bottom:4px solid;letter-spacing:-.02em}.big.s{font-size:28px;height:54px}
.big::placeholder{color:inherit;opacity:.4}form{flex:none}
.ln{display:flex;align-items:baseline}#get .ln{justify-content:flex-end}.tm{flex:none}.bar{display:grid;place-items:center;height:.86em;margin:.14em 0;background:currentColor}.bar span{font-size:.56em;line-height:1;color:var(--a)}
.hid{display:flex;align-items:center;gap:10px;font-size:18px;flex:none;align-self:flex-start}.hid::before{content:"";width:24px;height:24px;border:3px solid}.hid[aria-pressed=true]::before{background:currentColor;box-shadow:inset 0 0 0 3px var(--a)}
.words{display:flex;flex-wrap:wrap;gap:0 18px;flex:none}.words button{font-family:P;font-size:22px;min-height:44px;color:#1b1c1f}#pen .words button{color:#fff}
.words [aria-pressed=true]{box-shadow:inset 0 -4px}.words button:disabled{opacity:.3;cursor:default}.act:has([hidden]:only-child){display:none}
.row{display:flex;align-items:center;gap:8px;min-height:48px;flex:none;color:#1b1c1f}.row b{font:21px P;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.row output{font:18px P;width:92px;text-align:center;white-space:nowrap}.row button{font:26px/1 P;width:44px;height:44px;text-align:center;border:2px solid;border-radius:50%}.row button:disabled{opacity:.3}
.step{display:flex;align-items:center;justify-content:space-between;flex:none;margin:6px 0}.step button{font:400 44px/1 P;width:62px;height:62px;text-align:center;border:3px solid;border-radius:50%}
.step button:disabled{opacity:.3;cursor:default}.step output{font:400 46px/1 P;letter-spacing:-.02em}
.seg{display:flex;gap:22px;flex:none}.seg button{font-size:18px;opacity:.65}.seg button[aria-pressed=true]{opacity:1;box-shadow:inset 0 -3px}.seg button:disabled{opacity:.3}
.act{display:flex;gap:18px;align-items:center;flex:none;margin-top:6px}.ok{font:20px P;flex:1;min-height:54px;text-align:center;background:var(--at);color:var(--a)}#give .act:has(.ok){position:sticky;bottom:0}#give .ok{background:var(--g2);color:#fff}
#ctl{flex:1;min-height:0;padding:4px 20px 0;display:flex;flex-direction:column;justify-content:center}#ctl .act{margin:0}#ctl .ok{background:var(--a);color:var(--at)}
.cols{display:flex;justify-content:space-between}.cols>*{flex:1;height:44px;min-width:0;display:grid;place-items:center;position:relative;cursor:pointer}.cols i{width:23px;height:23px;border-radius:50%;background:var(--c)}.cols .on i{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--d)}
.cols label i{background:conic-gradient(#f2564b,#ffd02e,#62cf8d,#86cbff,#2456e6,#a58bf5,#ff9cc4,#f2564b)}.cols label.on i{background:var(--c)}.cols input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.cols label:focus-within{outline:2px solid}
#say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media(prefers-reduced-motion:no-preference){.pop #give{animation:r .7s cubic-bezier(.2,.9,.2,1)}.pop #get{animation:l .7s cubic-bezier(.2,.9,.2,1)}@keyframes r{from{transform:translateX(-100%)}}@keyframes l{from{transform:translateX(100%)}}}
@media(prefers-reduced-motion:reduce){section,#give{transition:none}}
</style></head><body><main id="app"><header><input id="name" maxlength="8" placeholder="이름" aria-label="이름" autocomplete="off"><span>의 2027 등가교환</span></header>
<section id="give" aria-label="포기할 것"><div class="body"></div></section><section id="get" aria-label="목표"><div class="body"></div></section><section id="pen" aria-label="벌칙"><div class="body"></div></section>
<div id="ctl"></div><p id="say" aria-live="polite"></p></main><canvas id="cv" width="1080" height="1920" hidden></canvas>
<script>
const $=i=>document.getElementById(i),B=i=>$(i).firstElementChild,KEY='deungga2027-v3',x=$('cv').getContext('2d');
// 목표 화살표 색만 바뀜. 글씨는 더 잘 보이는 쪽(검정/흰색)으로 자동
const G1='#a5a6a8',G2='#3f4145',INK='#1b1c1f',COL=[['초록','#62cf8d'],['연두','#b6dc3c'],['노랑','#ffd02e'],['주황','#ff8a3d'],['빨강','#f2564b'],['분홍','#ff9cc4'],['보라','#a58bf5'],['파랑','#2456e6'],['하늘','#86cbff'],['청록','#12a59b']];
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lum=c=>{const v=rgb(c).map(n=>(n/=255)<=.03928?n/12.92:((n+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
function tone(){let c=S.color;while(1.05/(lum(c)+.05)<1.3)c='#'+rgb(c).map(n=>Math.max(0,n-5).toString(16).padStart(2,'0')).join('');const l=lum(c)+.05;return[c,l/(lum(INK)+.05)>=1.05/l?INK:'#ffffff']}
const fresh=()=>({name:'',goals:[],gives:[],pen:'',color:COL[0][1]});let S=fresh(),ui=null,was=false,armed=false,booted=false;
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Array.isArray(o.goals)&&Array.isArray(o.gives))S=Object.assign(fresh(),o)}catch(e){}
if(!/^#[0-9a-f]{6}$/i.test(S.color))S.color=COL[0][1];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const week=t=>t.h*(t.day?7:1),sum=a=>a.reduce((s,t)=>s+week(t),0),hr=h=>h===.5?'30분':h+'시간',when=t=>week(t)%3.5?'주 '+hr(week(t)):'하루 '+hr(week(t)/7),lab=t=>t.n+' '+when(t);
const MAX=6,PRE=['숏폼','누워서 폰','게임','새벽 유튜브','5분만 더 자기','배달 앱 구경','장바구니 구경','넷플 고르기','나무위키 정주행','커뮤 눈팅','연프 몰아보기','술자리 2차'],PEN=['치킨 쏨','커피 돌림','프사 한 달 맡김','만 원씩 냄'];
// 이모지가 쪼개지지 않게 눈에 보이는 글자 단위로 나눔
const seg=self.Intl&&Intl.Segmenter?new Intl.Segmenter('ko'):null,chars=s=>seg?[...seg.segment(s)].map(g=>g.segment):[...s];
const memo={};
function m(c){if(memo[c])return memo[c];x.font='1000px P';x.textAlign='left';const r=x.measureText(c);return memo[c]={a:r.width/1000,l:-r.actualBoundingBoxLeft/1000,r:r.actualBoundingBoxRight/1000}}
function lay(s){let p=0,end=0;const o=[];chars(s).forEach((c,i)=>{if(c===' '){p+=.24;return}const g=m(c),one=c==='1';let q=one?p+.045-g.l:p;if(!i){q=-g.l;p=one?-.045:q}
o.push([c,q]);end=q+g.r;p+=one?g.r-g.l+.09:g.a-(/\d/.test(c)?0:.012)});return{o,w:end||.01}}
function text(s,px,y,z,c,al){const L=lay(s);px-=al==='r'?L.w*z:al==='c'?L.w*z/2:0;x.font=z+'px P';x.fillStyle=c;L.o.forEach(([ch,q])=>x.fillText(ch,px+q*z,y))}
function two(s){const w=s.split(' ');let b=null;for(let i=1;i<w.length;i++){const a=[w.slice(0,i).join(' '),w.slice(i).join(' ')],v=Math.max(...a.map(t=>lay(t).w));if(!b||v<b.v)b={v,a}}return b?b.a:[s]}
function arrow(c,b,h,col,flip){x.save();if(flip){x.translate(1080,2*c);x.rotate(Math.PI)}x.fillStyle=col;x.beginPath();[[-10,c-b],[790,c-b],[790,c-h],[1050,c],[790,c+h],[790,c+b],[-10,c+b]].forEach(p=>x.lineTo(...p));x.fill();x.restore()}
// 비밀 목표는 이름 대신 막대로 그림. 길이로 짐작 못 하게 폭은 이름과 상관없이 정함
// 한 줄 = 이름(n) 또는 막대(bar) + 시간(t). 시간은 이름의 TR배 크기로 옆에 붙음
const TR=.46,GAP=.2,nw=l=>l.bar||lay(l.n).w,tw=l=>l.t?lay(l.t).w:0,lw=l=>nw(l)+(l.t?GAP+TR*tw(l):0);
function lines(t,i,W,min){const h=when(t);if(t.hide)return[{bar:[3.9,3.2,4.4][i],t:h}];const one={n:t.n,t:h};if(W/lw(one)>=min)return[one];const p=two(t.n);return p.length>1?[{n:p[0]},{n:p[1],t:h}]:[one]}
// 4개부터는 시간을 빼고 이름만 이어 씀. 글씨가 제일 커지는 줄바꿈을 고름
function pack(ns,W,Ht){let best=null;for(let b=0;b<1<<(ns.length-1);b++){const ls=[];let c=ns[0];for(let i=1;i<ns.length;i++){if(b>>(i-1)&1){ls.push(c+',');c=ns[i]}else c+=', '+ns[i]}ls.push(c);const z=Math.min(Ht/(ls.length*1.05),...ls.map(t=>W/lay(t).w));if(!best||z>best.z)best={z,ls}}return best.ls}
function block(ls,max,W,top,bot,px,col,al){if(!ls.length)return;const n=ls.length,R=al==='r';let z=Math.min(max,...ls.map(l=>W/lw(l)));z=Math.min(z,(bot-top)/(n*.76+(n-1)*.28));let y=top+(bot-top-z*(n*.76+(n-1)*.28))/2+z*.76;
 ls.forEach(l=>{const w=nw(l)*z;if(l.bar){x.fillStyle=col;x.fillRect(R?px-w:px,y-z*.8,w,z*.86);text('비밀',R?px-w/2:px+w/2,y-z*.17,z*.56,tone()[0],'c')}else text(l.n,px,y,z,col,al);if(l.t)text(l.t,R?px-w-GAP*z:px+w+GAP*z,y,z*TR,col,al);y+=z*1.04});return z}
function draw(){const g1=G1,g2=G2,d=INK,[a,at]=tone(),[c1,c2,b,h]=S.pen?[592,1236,240,310]:[660,1450,300,385];
 x.setTransform(1,0,0,1,0,0);x.fillStyle='#fff';x.fillRect(0,0,1080,1920);const ti=(S.name?S.name+'의 ':'')+'2027 등가교환';text(ti,60,206,Math.min(98,WD/lay(ti).w),d);
 arrow(c1,b,h,g1);arrow(c2,b,h,a,true);text(hr(sum(S.gives))+' 있어요',60,c1-b+100,74,g2);text(hr(sum(S.goals))+' 구해요',1020,c2-b+100,74,at,'r');
 const gz=block(S.goals.flatMap((t,i)=>lines(t,i,800,86)),S.pen?164:176,800,c2-b+130,c2+b-24,1020,at,'r');block(S.gives.length>3?pack(S.gives.map(t=>t.n),760,2*b-174).map(n=>({n})):S.gives.map(t=>({n:t.n,t:when(t)})),Math.min(S.pen?122:140,Math.max(gz,84)),760,c1-b+134,c1+b-28,60,g2);
 if(S.pen){x.fillStyle=d;x.fillRect(0,1620,1080,300);const p='어기면 '+S.pen,z=Math.min(156,WD/lay(p).w);text(p,540,1770+z*.37,z,'#fff','c')}}
const WD=960,el=(t,c,s,f)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;if(f)e.onclick=f;if(t==='button')e.type='button';return e};
const arr=k=>k==='get'?S.goals:S.gives,done=()=>S.goals.length&&S.gives.length;
// 포기할 시간의 합을 목표 시간에 항상 맞춤. 지금 비율을 지키면서 되도록 1시간 단위로 나눔
function match(){const T=sum(S.goals),g=S.gives;if(!T||!g.length)return;if(g.length>T*2)g.length=T*2;if(sum(g)===T&&!g.some(t=>t.day))return;const st=T%1||g.length>T?.5:1,u=T/st;const w=g.map(week),t=w.reduce((a,b)=>a+b,0)||1,q=w.map(v=>v/t*u),n=q.map(v=>Math.max(1,Math.floor(v+1e-9)));
 let d=u-n.reduce((a,b)=>a+b,0);while(d>0){let b=0;q.forEach((v,i)=>{if(v-n[i]>q[b]-n[b]+1e-9)b=i});n[b]++;d--}while(d<0){n[n.indexOf(Math.max(...n))]--;d++}
 g.forEach((x,i)=>{x.day=false;x.h=n[i]*st})}
function toggle(v){v=v.trim().replace(/\s+/g,' ');if(!v)return;const g=S.gives,i=g.findIndex(t=>t.n===v);if(i>=0)g.splice(i,1);else if(g.length<Math.min(MAX,sum(S.goals)*2))g.push({n:v,day:false,h:g.length?sum(g)/g.length:1});match()}
function shift(i,by){const g=S.gives,o=g.filter((_,j)=>j!==i);if(by>0){const m=o.reduce((a,b)=>b.h>a.h?b:a);if(m.h<=.5)return;m.h-=.5}else{if(g[i].h<=.5)return;o.reduce((a,b)=>b.h<a.h?b:a).h+=.5}g[i].h+=by}
function put(e,s){for(const c of chars(s)){if(c==='1'){const g=m('1'),p=el('span','',c);p.style.marginLeft=(.04-g.l)+'em';p.style.marginRight=(g.r+.05-g.a)+'em';e.append(p)}else e.append(c)}return e}
const num=(e,s)=>{e.replaceChildren(put(el('span'),s))},wid=()=>Math.min(480,innerWidth);
function nm(){const w=lay($('name').value||'이름').w+.08;$('name').style.width=w+'em';$('name').parentNode.style.fontSize=Math.min(25,(wid()-44)/(w+lay('의 2027 등가교환').w))+'px'}
let H=700;function size(){const v=visualViewport;H=v?Math.round(v.height):innerHeight;$('app').style.setProperty('--h',H+'px')}
function paint(){const[a,t]=tone(),r=$('app').style;r.setProperty('--a',a);r.setProperty('--at',t)}
function fill(){$('give').style.setProperty('--p',S.gives.length?'100%':'0%')}
const limit=(k,t)=>t.day?12:40;
function open(k,mode,i){ui=k?{k,mode,i}:null;render()}
function add(k,v){v=v.trim().replace(/\s+/g,' ');const a=arr(k);if(!v){open(null);return}const j=a.findIndex(t=>t.n===v);if(j>=0){open(k,'time',j);return}if(a.length>=3)return;
 a.push({n:v,day:true,h:1});open(k,'time',a.length-1)}
function field(b,o){const f=el('form'),i=el('input','big'+(o.small?' s':''));i.placeholder=o.ph;i.maxLength=o.max;i.value=o.val||'';i.enterKeyHint='done';i.autocomplete='off';i.setAttribute('aria-label',o.name);f.append(i);
 const a=el('div','act'),ok=el('button','',o.ok,()=>o.go(i.value));if(o.side)a.append(o.side);ok.style.marginLeft='auto';const up=()=>ok.hidden=!i.value.trim();up();i.oninput=up;a.append(ok);f.onsubmit=e=>{e.preventDefault();if(i.value.trim())o.go(i.value)};b.append(f,a);return i}
function addView(k,b){b.append(el('p','ask','2027년엔 뭐 할 거야?'));return field(b,{ph:['토익 900','10km 완주','책 24권 읽기'][S.goals.length],max:16,name:'목표',ok:'다음',go:v=>add(k,v),side:S.goals.length?el('button','','취소',()=>open(null)):null})}
function giveView(b){const again=()=>{save();b.replaceChildren();giveView(b);fill()},g=S.gives,full=g.length>=Math.min(MAX,sum(S.goals)*2);b.append(el('p','ask','대신 뭐 포기할래? 여러 개 골라도 돼'));
 const w=el('div','words');[...new Set([...PRE,...g.map(t=>t.n)])].forEach(p=>{const on=g.some(t=>t.n===p),e=el('button','',p,()=>{toggle(p);again()});e.setAttribute('aria-pressed',on);e.disabled=full&&!on;w.append(e)});b.append(w);
 if(!full){const i=field(b,{small:true,ph:'직접 입력',max:16,name:'포기할 것',ok:'추가',go:v=>{if(!g.some(t=>t.n===v.trim()))toggle(v);again()}});i.parentNode.lastChild.style.marginTop='0';if(!i.value)i.parentNode.lastChild.style.minHeight='0'}
 if(g.length<4)g.forEach((t,i)=>{const e=el('div','row'),n=put(el('b'),t.n),o=put(el('output'),when(t));e.append(n);if(g.length>1){const mk=(c,by,l)=>{const q=el('button','',c,()=>{shift(i,by);again();const z=b.querySelectorAll('.row')[i].querySelectorAll('button')[by>0?1:0];if(!z.disabled)z.focus({preventScroll:true})});q.setAttribute('aria-label',t.n+' 30분 '+l);q.disabled=by>0?g.every((x,j)=>j===i||x.h<=.5):t.h<=.5;return q};e.append(mk('−',-.5,'줄이기'),o,mk('+',.5,'늘리기'))}else e.append(o);b.append(e)});
 if(g.length){const a=el('div','act');a.append(el('button','ok','확인',()=>open(null)));b.append(a)}else b.append(el('button','','취소',()=>open(null)));return null}
function penView(b){const set=v=>{S.pen=v.trim().replace(/\s+/g,' ');open(null)};b.append(el('p','ask','어기면 뭐 할래?'));const w=el('div','words');PEN.forEach(p=>w.append(el('button','',p,()=>set(p))));b.append(w);
 field(b,{small:true,ph:'직접 입력',max:14,name:'어기면 할 것',ok:'확인',val:S.pen,go:set,side:S.pen?el('button','','삭제',()=>set('')):el('button','','취소',()=>open(null))});return null}
function timeView(k,b){const a=arr(k),t=a[ui.i],h=el('div','item');h.style.fontSize=Math.min(40,(wid()-44)/lay(t.n).w*.97)+'px';put(h,t.n);b.append(h);
 const seg=el('div','seg'),s=el('div','step'),mi=el('button','','−'),pl=el('button','','+'),o=el('output'),note=el('p','ask');mi.setAttribute('aria-label','30분 줄이기');pl.setAttribute('aria-label','30분 늘리기');
 const day=el('button','','매일',()=>{t.day=true;t.h=Math.min(1,limit(k,t));up()}),wk=el('button','','일주일에',()=>{if(t.day){t.day=false;t.h=1;t.h=k==='get'?3:Math.min(3,limit(k,t))}up()});
 mi.onclick=()=>{t.h=Math.max(.5,t.h-.5);up()};pl.onclick=()=>{t.h=Math.min(Math.max(.5,limit(k,t)),t.h+.5);up()};
 function up(){const L=limit(k,t);num(o,hr(t.h));mi.disabled=t.h<=.5;pl.disabled=t.h>=L;day.setAttribute('aria-pressed',t.day);wk.setAttribute('aria-pressed',!t.day);
 hid.setAttribute('aria-pressed',!!t.hide);note.textContent=t.day?`일주일이면 ${hr(week(t))}`:'일주일에 '+hr(t.h);save()}
 seg.append(day,wk);s.append(mi,o,pl);const act=el('div','act'),hid=el('button','hid','비밀로 하기',()=>{t.hide=!t.hide;up()});act.append(el('button','','삭제',()=>{a.splice(ui.i,1);open(null)}),el('button','ok','확인',()=>open(null)));b.append(seg,s,note,hid,act);up()}
// 화살표 안에 항목을 채움. h는 이 화살표의 높이
let goalZ=99;
function items(k,b,h,mini){const a=arr(k),w=wid()*.76-22,room=h*.774-12-(mini||!a.length?0:28);let extra=0,tail=null;
 if(!mini&&k==='give'&&!a.length){extra=40;tail=el('button','call','대신 뭐 포기할래?',()=>open('give','add'))}
 if(!mini&&k==='get'&&a.length&&a.length<3){extra=H<680?16:44;tail=el('button','more','+ 목표 추가',()=>open('get','add'))}
 const many=k==='give'&&a.length>3;let ls=many?[pack(a.map(t=>t.n),w,room).map(n=>({n}))]:k==='get'?a.map((t,i)=>lines(t,i,w,27)):a.map(t=>[{n:t.n,t:when(t)}]);if(mini)ls=ls.map(q=>q.map(l=>({n:l.n,bar:l.bar})));
 const n=ls.flat().length,fw=l=>{const z=w/lw(l);return l.t&&z*TR<13?(w-13*tw(l))/(nw(l)+GAP):z},z=Math.max(12,Math.min(mini?22:k==='get'?58:Math.min(46,Math.max(20,goalZ)),(room-extra)/(n*1.14),...ls.flat().map(l=>fw(l)*.97)));
 if(k==='get')goalZ=mini||!n?99:z;
 if(a.length&&!mini)b.append(put(el('p','lab'),hr(sum(a))+(k==='get'?' 구해요':' 있어요')));
 ls.forEach((q,i)=>{const t=a[i],e=el('button','item',null,()=>k==='give'?open('give','add'):open(k,'time',i));e.style.fontSize=z+'px';
 q.forEach(l=>{const d=el('div','ln'),nm=l.bar?el('span','bar'):put(el('span'),l.n);if(l.bar){nm.style.width=l.bar+'em';nm.append(el('span','','비밀'))}d.append(nm);if(l.t){const o=put(el('span','tm'),l.t);o.style.fontSize=Math.max(13,z*TR)+'px';o.style.margin=k==='get'?`0 ${z*GAP}px 0 0`:`0 0 0 ${z*GAP}px`;k==='get'?d.prepend(o):d.append(o)}e.append(d)});
 e.setAttribute('aria-label',(many?a.map(t=>t.n).join(', '):lab(t))+', 수정');b.append(e)});if(tail){if(k==='get'&&H<680){const q=el('div','top');q.append(tail,b.firstChild);b.prepend(q)}else b.append(tail)}}
function render(){if(!S.goals.length&&!(ui&&ui.k==='get'))ui={k:'get',mode:'add'};match();const k=ui&&ui.k,d=!k&&done(),av=H-60-(k?0:d?120:64);armed=false;paint();
 const hs=k==='pen'?[av*.2,av*.2,av*.6]:k==='get'?[av*.24,av*.76,0]:k==='give'?[av*.76,av*.24,0]:d?[(av-64)/2,(av-64)/2,64]:[av/2,av/2,0];let f=null;
 [1,0,2].forEach(i=>{const s=['give','get','pen'][i],e=$(s),b=B(s);e.style.height=hs[i]+'px';e.classList.toggle('ed',k===s);b.replaceChildren();b.scrollTop=0;
 if(k===s)f=s==='pen'?penView(b):s==='give'?giveView(b):ui.mode==='add'?addView(s,b):timeView(s,b);else if(s!=='pen')items(s,b,hs[i],!!k);
 else if(d){const p=S.pen?'어기면 '+S.pen:'+ 어기면 뭐 할래?',q=el('button','',p,()=>open('pen'));q.id='band';q.style.fontSize=Math.min(S.pen?34:24,(wid()-44)/lay(p).w)+'px';b.style.padding='0';b.append(q)}if(s==='pen'&&!d)b.style.padding=''});
 const c=$('ctl');c.replaceChildren();c.hidden=!!k;if(!k){if(d){const r=el('div','cols');r.setAttribute('role','group');r.setAttribute('aria-label','색');const mark=()=>{let hit=false;[...r.children].forEach((q,j)=>{const on=j<COL.length?COL[j][1]===S.color:!hit;hit=hit||on;q.classList.toggle('on',on);if(j<COL.length)q.setAttribute('aria-pressed',on);else q.firstChild.style.setProperty('--c',S.color)})},pick=v=>{S.color=v;save();paint();mark()};
 COL.forEach(v=>{const e=el('button','',null,()=>pick(v[1])),o=el('i');o.style.setProperty('--c',v[1]);e.append(o);e.setAttribute('aria-label',v[0]);r.append(e)});const w=el('label'),q=el('input');q.type='color';q.value=S.color;q.setAttribute('aria-label','색 직접 고르기');q.oninput=()=>pick(q.value);w.append(el('i'),q);r.append(w);mark();c.append(r)}
 const a=el('div','act');if(d)a.append(el('button','ok','이미지 저장',shot));
 const r=el('button','','처음부터',()=>{if(!armed){armed=true;r.textContent='다 지울까?';setTimeout(()=>{if(r.isConnected){armed=false;r.textContent='처음부터'}},4000);return}S=fresh();$('name').value='';nm();ui=null;was=false;save();render()});r.style.marginLeft='auto';a.append(r);c.append(a)}
 fill();save();$('app').classList.toggle('pop',!!(d&&!was));if(d&&!was)$('say').textContent='교환 성립';if(!k)was=!!d;if(f&&booted)f.focus({preventScroll:true})}
function shot(){draw();$('cv').toBlob(async b=>{const f=new File([b],'등가교환-2027.png',{type:'image/png'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
 const u=URL.createObjectURL(b),l=el('a');l.href=u;l.download=f.name;l.click();setTimeout(()=>URL.revokeObjectURL(u),5000);$('say').textContent='저장했어';const s=document.querySelector('#ctl .ok');if(s){s.textContent='저장했어';setTimeout(()=>s.textContent='이미지 저장',1800)}})}
$('name').value=S.name;$('name').oninput=()=>{nm();S.name=$('name').value.trim();save()};$('name').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)e.target.blur()};
// 키보드가 올라와 높이만 바뀔 때는 적던 글을 지우지 않고 칸 높이만 맞춤
function fit(){size();if(!booted)return;nm();if(!ui){if(document.activeElement!==$('name'))render();return}const av=H-60,k=ui.k,r=k==='pen'?[.2,.2,.6]:k==='get'?[.24,.76,0]:[.76,.24,0];['give','get','pen'].forEach((s,i)=>$(s).style.height=av*r[i]+'px')}
size();if(window.visualViewport)visualViewport.onresize=()=>{fit();scrollTo(0,0)};onresize=fit;
const boot=()=>{nm();render();booted=true};Promise.all([document.fonts.load('100px P','가1'),document.fonts.load('16px Q','가')]).then(boot,boot);
</script></body></html>'''
with ThreadPoolExecutor() as ex: f8,f5=ex.map(font,['8ExtraBold','5Medium'])
OUT.write_text(T.replace('@@F8@@',f8).replace('@@F5@@',f5),encoding='utf-8')
