const N=12,$=id=>document.getElementById(id),cv=$('c'),g=cv.getContext('2d');
let S=32,snake,dir,queue,food,gold,rocks,parts,score,eaten,level,combo,since,tail,state='ready',bumps=[],wait=0,bg,item=null,ghost=0,slow=0,texts=[],demo=false,note=0,acc=0,last=0,sound=true,ac,shake=0;
const arcade=()=>$('mode').value==='1';
const key=()=>'snake-best12-'+$('mode').value+'-'+$('spd').value+'-'+$('wall').value;
const best=()=>{try{return +localStorage.getItem(key())||0}catch(e){return 0}};
const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
function beep(f,d=.08,vol=.15){if(!sound)return;try{ac=ac||new AudioContext();ac.resume();const o=ac.createOscillator(),v=ac.createGain();o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(vol,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function free(){const a=[];for(let x=0;x<N;x++)for(let y=0;y<N;y++){const p={x,y};if(![...snake,...rocks,food,gold,item].some(q=>same(p,q)))a.push(p)}return a[Math.random()*a.length|0]||null}
function reset(){snake=[{x:4,y:6},{x:3,y:6},{x:2,y:6}];dir={x:1,y:0};queue=[];rocks=[];parts=[];food=gold=tail=null;score=eaten=combo=0;level=1;since=99;acc=0;item=null;ghost=slow=0;texts=[];bumps=[];food=free();hud()}
function hud(){$('hbest').textContent=best();if($('score').textContent!=String(score)){$('score').textContent=score;$('score').animate([{transform:'scale(1.5)'},{transform:'scale(1)'}],250)}$('best').textContent=demo?best():Math.max(best(),score);$('info').textContent=(arcade()?'レベル '+level:'長さ '+snake.length)+(arcade()&&combo>1?'　コンボ ×'+Math.min(combo,5):'')+(ghost?'　すり抜け中':'')+(slow?'　スロー中':'')+(demo?'　AI操作中':'')}
function overlay(t,m,b){$('title').textContent=t;$('msg').textContent=m;$('go').textContent=b;$('over').hidden=false}
function start(d){if(state!=='pause'){demo=d===true;reset()}state='play';wait=1.2;$('home').hidden=true;$('over').hidden=true;$('go').blur();beep(520)}
function pause(){if(state==='play'){state='pause';overlay('一時停止中','スペースキーでも再開できます','再開する')}else if(state==='pause')start()}
function end(win){state='over';shake=win?0:14;const rec=!demo&&score>best();if(rec)try{localStorage.setItem(key(),score)}catch(e){}beep(win?880:110,.5);snake.forEach((s,i)=>i%2||burst(s,win?'#f5d04c':'#b7e34f'));setTimeout(()=>{if(state==='over')overlay(win?'庭を制覇！':'ゲームオーバー',`得点 ${score}　長さ ${snake.length}${rec?'　新記録！':''}`,'もう一度')},650);hud()}
const wrap=p=>$('wall').value==='1'?{x:(p.x+N)%N,y:(p.y+N)%N}:p;
const blocked=p=>p.x<0||p.y<0||p.x>=N||p.y>=N||(!ghost&&(rocks.some(r=>same(r,p))||snake.slice(0,-1).some(s=>same(s,p))));
function scan(s){const q=[[s,0]],seen=new Set([s.x+','+s.y]);let dist=999;for(let i=0;i<q.length;i++){const[p,n]=q[i];if(same(p,gold||food))dist=Math.min(dist,n);for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){const c=wrap({x:p.x+x,y:p.y+y}),k=c.x+','+c.y;if(!seen.has(k)&&!blocked(c)){seen.add(k);q.push([c,n+1])}}}return{area:q.length,dist}}
function ai(){const o=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>({x,y,p:wrap({x:snake[0].x+x,y:snake[0].y+y})})).filter(d=>!(d.x===-dir.x&&d.y===-dir.y)&&!blocked(d.p)).map(d=>({...d,...scan(d.p)}));
const ok=d=>d.area>snake.length?1:0;o.sort((a,b)=>ok(b)-ok(a)||(ok(a)?a.dist-b.dist:b.area-a.area));return o[0]?{x:o[0].x,y:o[0].y}:dir}
function turn(x,y){if(state!=='play'||demo)return;const l=queue[queue.length-1]||dir;if(queue.length<3&&!(l.x===x&&l.y===y)&&!(l.x===-x&&l.y===-y))queue.push({x,y})}
function burst(p,c){for(let i=0;i<14;i++){const a=Math.random()*7,s=1+Math.random()*3;parts.push({x:p.x+.5,y:p.y+.5,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,c})}}
const D=[[1,0],[-1,0],[0,1],[0,-1]];
function isOpen(w){const set=new Set(w.map(p=>p.x+','+p.y)),ok=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&!set.has(x+','+y),all=[];
for(let x=0;x<N;x++)for(let y=0;y<N;y++)if(ok(x,y))all.push([x,y]);
if(all.some(([x,y])=>D.filter(([a,b])=>ok(x+a,y+b)).length<2))return false;
const q=[all[0]],seen=new Set([all[0]+'']);for(const[x,y]of q)for(const[a,b]of D){const c=[x+a,y+b];if(ok(...c)&&!seen.has(c+'')){seen.add(c+'');q.push(c)}}
return q.length===all.length}
function addRocks(){if(rocks.length>=24)return;const h=snake[0];
for(let i=0;i<400;i++){let[dx,dy]=D[Math.random()*4|0],x=Math.random()*N|0,y=Math.random()*N|0;const len=3+(Math.random()*2|0),w=[];
for(let k=0;k<len;k++){w.push({x,y});if(k===1&&Math.random()<.5)[dx,dy]=[dy,dx];x+=dx;y+=dy}
if(w.every(p=>p.x>=0&&p.y>=0&&p.x<N&&p.y<N&&Math.abs(p.x-h.x)+Math.abs(p.y-h.y)>4&&![...snake,food,gold,item].some(s=>same(s,p))&&rocks.every(r=>Math.abs(r.x-p.x)>1||Math.abs(r.y-p.y)>1))&&isOpen([...rocks,...w])){rocks.push(...w);return}}}
function step(){
dir=demo?ai():queue.shift()||dir;
const h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
if($('wall').value==='1'){h.x=(h.x+N)%N;h.y=(h.y+N)%N}
const ate=same(h,food),au=same(h,gold);
if(h.x<0||h.y<0||h.x>=N||h.y>=N||(!ghost&&(rocks.some(r=>same(r,h))||snake.some((s,i)=>same(s,h)&&(ate||au||i<snake.length-1)))))return end();
const got=same(h,item)?item:null;if(ghost)ghost--;if(slow)slow--;
snake.unshift(h);since++;
tail=ate||au?null:snake.pop();
if(gold&&--gold.t<=0)gold=null;
if(item&&--item.t<=0)item=null;
if(got){item=null;burst(h,'#8fe4ff');beep(760,.25);if(got.k===0)slow=45;if(got.k===1)ghost=40;if(got.k===2){snake.length=Math.max(3,snake.length-4);tail=null}texts.push({x:h.x+.5,y:h.y,l:1,s:['スロー','すり抜け','短くなった'][got.k]})}
if(ate||au){bumps.push(0);
combo=since<=18?combo+1:1;since=0;
const pt=arcade()?(au?50:10)*Math.min(combo,5):1;score+=pt;texts.push({x:h.x+.5,y:h.y,l:1,s:'+'+pt});
burst(h,au?'#f5d04c':'#ff6f93');beep(au?1000:440+Math.min(combo,8)*60,.12);
if(au)gold=null;else{
food=null;eaten++;
if(arcade()&&eaten%3===0&&!item){const p=free();if(p)item={...p,t:55,k:Math.random()*3|0}}
if(arcade()&&eaten%5===0){level++;addRocks();const p=free();if(p)gold={...p,t:45}}
food=free();
if(!food)return end(true)}
}else if(since>18)combo=0;
hud()}
function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x*S,y*S,r*S,0,7);g.fill()}
function smooth(a){const o=[],near=(p,q)=>q&&Math.abs(p.x-q.x)+Math.abs(p.y-q.y)<=1.5,mid=(p,q)=>near(p,q)?{x:(p.x+q.x)/2,y:(p.y+q.y)/2}:p;
a.forEach((p,i)=>{const s=i?mid(p,a[i-1]):p,e=a[i+1]?mid(p,a[i+1]):p;for(let k=0;k<6;k++){const u=k/6,v=1-u;o.push({x:v*v*s.x+2*u*v*p.x+u*u*e.x,y:v*v*s.y+2*u*v*p.y+u*u*e.y,i:i+u})}});return o}
function draw(t,now,dt){
g.save();
if(shake>.5){g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.9}
g.drawImage(bg,0,0);
if(food){const q=(now/900)%1;g.strokeStyle=`rgba(255,93,135,${.6*(1-q)})`;g.lineWidth=S*.07;g.beginPath();g.arc((food.x+.5)*S,(food.y+.5)*S,S*(.4+q*.6),0,7);g.stroke()}
for(const[col,o]of[['#3f6274',.1],['#7d9aa8',0]]){g.fillStyle=col;rocks.forEach(r=>{const box=(x,y,w,h)=>g.fillRect((r.x+x)*S,(r.y+y+o)*S,w*S,h*S);box(.08,.08,.84,.84);if(rocks.some(s=>s.x===r.x+1&&s.y===r.y))box(.9,.08,.2,.84);if(rocks.some(s=>s.y===r.y+1&&s.x===r.x))box(.08,.9,.84,.2)})}
if(food){const b=Math.sin(now/200)*.03;dot(food.x+.5,food.y+.55,.36+b,'#ff5d87');dot(food.x+.38,food.y+.43,.09,'#ffd3de');dot(food.x+.62,food.y+.18,.12,'#a5e06a')}
if(gold&&(gold.t>12||now%300<200)){dot(gold.x+.5,gold.y+.5,.55,'#f5d04c44');dot(gold.x+.5,gold.y+.5,.36,'#f5d04c')}
if(item){dot(item.x+.5,item.y+.5,.46,'#8fe4ff');g.fillStyle='#102a20';g.font=`900 ${S*.55}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('氷霊切'[item.k],(item.x+.5)*S,(item.y+.53)*S)}
g.globalAlpha=ghost&&(ghost>8||now%200<100)?.5:1;
const lerp=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>1?b:{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
const pts=snake.map(p=>({...p}));
if(state!=='ready'){pts[0]=lerp(snake[1],snake[0]);if(tail)pts.push(lerp(tail,snake[snake.length-1]))}
const path=smooth(pts);bumps=bumps.map(v=>v+dt*16).filter(v=>v<pts.length);
const rad=p=>.43-.1*p.i/pts.length+bumps.reduce((s,v)=>s+.14*Math.exp(-((p.i-v)**2)),0);
for(const layer of[0,1,2])for(let i=path.length-1;i>=0;i--){const p=path[i],r=rad(p),x=p.x+.5,y=p.y+.5;
if(layer===0)dot(x+.08,y+.14,r,'#2f6f8f30');
else if(layer===1)dot(x,y,r,'#f2703f');
else dot(x-r*.25,y-r*.3,r*.3,'#f4ffc02e')}
const h=pts[0],x=h.x+.5,y=h.y+.5;
if(state==='play'&&now%1400<180){g.strokeStyle='#ff5d87';g.lineWidth=S*.08;g.beginPath();g.moveTo(x*S,y*S);g.lineTo((x+dir.x*.85)*S,(y+dir.y*.85)*S);g.stroke()}
dot(x,y,.47,'#f2703f');
for(const s of[-1,1]){const ex=x+dir.x*.15-dir.y*.22*s,ey=y+dir.y*.15+dir.x*.22*s;dot(ex,ey,.19,'#fff');dot(ex+dir.x*.07,ey+dir.y*.07,.1,'#123a50')}
g.globalAlpha=1;
if(arcade()&&combo&&since<18){g.fillStyle='#f5d04c';g.fillRect(0,0,cv.width*(1-since/18),S*.18)}
texts=texts.filter(p=>p.l>0);
texts.forEach(p=>{p.y-=dt*1.5;p.l-=dt*1.2;g.globalAlpha=Math.max(p.l,0);g.fillStyle='#123a50';g.font=`900 ${S*.8}px sans-serif`;g.textAlign='center';g.fillText(p.s,Math.min(Math.max(p.x,2.5),N-2.5)*S,Math.max(p.y,1)*S)});g.globalAlpha=1;
parts=parts.filter(p=>p.l>0);
parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*2;g.globalAlpha=Math.max(p.l,0);dot(p.x,p.y,.1,p.c)});
if(state==='play'&&wait>0){g.fillStyle='#123a50';g.textAlign='center';g.textBaseline='middle';g.font=`900 ${S*2.5*(1+(wait*2.5%1)*.25)}px sans-serif`;g.fillText(Math.ceil(wait*2.5),cv.width/2,cv.width*.3)}
g.restore()}
function loop(now){
const dt=Math.min((now-last)/1000,.05);last=now;
const ms=1.25*Math.max(+$('spd').value-(level-1)*5,+$('spd').value*.6)*(slow?1.6:1);
if(state==='play'&&wait>0)wait-=dt;else if(state==='play'){acc+=dt*1000;while(acc>=ms&&state==='play'){acc-=ms;step()}}
draw(state==='over'?1:Math.min(acc/ms,1),now,dt);
requestAnimationFrame(loop)}
function size(){const w=Math.round(cv.clientWidth*Math.min(devicePixelRatio||1,2));cv.width=cv.height=w;S=w/N;
bg=document.createElement('canvas');bg.width=bg.height=w;const b=bg.getContext('2d');
for(let x=0;x<N;x++)for(let y=0;y<N;y++){b.fillStyle=(x+y)%2?'#c2e2f3':'#d3ecf8';b.fillRect(x*S,y*S,S+1,S+1)}}
const K={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(K[k]){e.preventDefault();turn(...K[k])}else if(k===' '||k==='enter'){if(e.target.tagName==='BUTTON'||e.target.tagName==='SELECT')return;e.preventDefault();if(state==='play'){if(k===' ')pause()}else start()}else if(k==='p'||k==='escape')pause();else if(k==='r'&&!e.ctrlKey&&!e.metaKey){state='ready';start()}});
let px,py;
cv.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!e.buttons)return;const x=e.clientX-px,y=e.clientY-py;if(Math.max(Math.abs(x),Math.abs(y))<22)return;Math.abs(x)>Math.abs(y)?turn(Math.sign(x),0):turn(0,Math.sign(y));px=e.clientX;py=e.clientY});
document.querySelectorAll('[data-d]').forEach(b=>b.onpointerdown=()=>turn(...b.dataset.d.split(',').map(Number)));
$('go').onclick=()=>start();
$('hopts').append($('mode'),$('spd'),$('wall'));
$('hplay').onclick=e=>{e.target.blur();state='ready';start()};
$('back').onclick=()=>{state='ready';demo=false;reset();$('home').hidden=false};
$('demo').onclick=e=>{e.target.blur();state='ready';start(true)};
setInterval(()=>{if(state==='play'&&sound)beep([131,196,262,196,147,220,294,220][note++%8],.2,.04)},230);
$('pause').onclick=e=>{e.target.blur();pause()};
const save=(k,v)=>{try{localStorage.setItem('snake-set-'+k,v)}catch(e){}},load=k=>{try{return localStorage.getItem('snake-set-'+k)}catch(e){return null}};
for(const id of['mode','spd','wall']){const v=load(id);if(v&&[...$(id).options].some(o=>o.value===v))$(id).value=v}
sound=load('snd')!=='0';$('snd').textContent='音：'+(sound?'あり':'なし');
$('snd').onclick=e=>{sound=!sound;save('snd',sound?1:0);e.target.textContent='音：'+(sound?'あり':'なし')};
for(const id of['mode','spd','wall'])$(id).onchange=e=>{save(id,e.target.value);e.target.blur();state='ready';reset();overlay('準備はいい？','設定を変更しました。記録は設定ごとに保存されます','はじめる')};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()});
addEventListener('blur',()=>{if(state==='play')pause()});
addEventListener('resize',size);
for(const[id,name]of[['mode','モード'],['spd','速さ'],['wall','壁']]){const sel=$(id),row=document.createElement('div');row.className='seg';row.setAttribute('role','group');row.setAttribute('aria-label',name);row.innerHTML=`<span>${name}</span>`;
for(const o of sel.options){const b=document.createElement('button');b.textContent=id==='wall'?(o.value==='1'?'すり抜け':'あり'):o.text;b.setAttribute('aria-pressed',o.value===sel.value);b.onclick=()=>{sel.value=o.value;row.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));sel.dispatchEvent(new Event('change'));b.blur()};row.append(b)}
$('hopts').append(row)}
reset();size();requestAnimationFrame(loop);
