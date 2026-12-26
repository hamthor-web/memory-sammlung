'use strict';
const SOURCES=Array.from({length:10},(_,i)=>i===9?'wonder-assets/flirr-still.png':'wonder-assets/creature-'+i+'.png');
const POSE_SOURCES=Object.fromEntries([3,5,81,11].map(i=>[i,'wonder-assets/pose-'+i+'.webp']));
const FLIRR_SOURCES=Array.from({length:12},(_,i)=>'wonder-assets/frame-'+String(i+1).padStart(2,'0')+'.webp');
const flirrSheets=FLIRR_SOURCES.map(src=>{let im=new Image();im.src=src;return im});
const defs=[
['Funkel','der kleine Drache','Haucht die Scheibe an und wischt mit der Flügelspitze ein durchsichtiges Herz hinein.',7800],
['Luna','die Zaubereule','Neigt den Kopf neugierig zur Seite, flattert mit beiden Flügeln und blinzelt dir zu.',5300],
['Milo','das Waldkaninchen','Wackelt mit den Ohren, hüpft vor Freude und stupst mit seiner Nase an die Scheibe.',4600],
['Pippa','der Blütenigel','Igelt sich ein und schaut dann neugierig wieder hervor.',3900],
['Fina','der goldene Fuchs','Wedelt, verbeugt sich und legt eine Pfote an die Scheibe.',4900],
['Knuff','das Wolkenwesen','Kommt ganz nah, drückt seine Nase ans Glas und schmatzt einen Kuss darauf!',5700],
['Mo','die Moosschildkröte','Zieht den Kopf unter den Panzer und schaut vorsichtig wieder heraus.',4200],
['Stella','das kleine Einhorn','Schüttelt die Mähne und lässt ihr Horn aufleuchten.',3900],
['Pünktchen','das Pilzwesen','Nimmt den Hut ab, verbeugt sich, setzt ihn wieder auf und zwinkert dir zu.',6700],
['Flirr','der Sonnenschmetterling','Flattert zu dir ans Bildschirmglas, zwinkert dir zu und flattert wieder zurück.',8000]
];
const WIDE=[[.29,.70],[.14,.42],[.67,.70],[.84,.49],[.48,.76],[.52,.46],[.13,.82],[.86,.81],[.72,.34],[.32,.25]];
const TALL=[[.47,.65],[.16,.41],[.80,.64],[.16,.81],[.77,.84],[.51,.44],[.17,.64],[.81,.42],[.29,.23],[.69,.22]];
const scene=document.querySelector('#scene'),canvas=document.querySelector('#stage'),ctx=canvas.getContext('2d'),status=document.querySelector('#caption'),detail=document.querySelector('#message');
const params=new URLSearchParams(location.search);
const total=Math.max(0,Math.min(10,Math.floor(Number(params.get('count'))||0)));
const fresh=params.get('new')==='1'&&total>0;
let count=total,loaded=false,arrival=null;
// Audio clips are trimmed at the audible onset and have their fade baked in.
const fadeDuration=1250,arrivalDuration=()=>reduced?150:1000;
const cues=new Map();
function cueFor(ms){
 if(!cues.has(ms)){const cue=new Audio('wonder-assets/koshi-lichtung-'+ms+'.m4a');cue.preload='auto';cues.set(ms,cue);cue.addEventListener('ended',()=>{if(playingMusic===cue)stopCreatureMusic()});}
 return cues.get(ms);
}
let koshiMusic=null,playingMusic=null,disposed=false,frameRequest=0;
// A hidden iframe does not necessarily receive visibilitychange. The parent
// calls close synchronously before switching views, and a late decode or
// media play promise must never bring sound back into a closed clearing.
function canPlay(){return !disposed&&!document.hidden&&!window.frameElement?.closest('[hidden]')}
function silence(cue){cue.pause();try{cue.currentTime=0}catch(_){}}
function stopCreatureMusic(){const cue=playingMusic;playingMusic=null;if(cue)silence(cue)}
function playCreatureMusic(i,arrivalMs=0){
 stopCreatureMusic();if(!canPlay()||!document.querySelector('#audio').checked)return;
 koshiMusic=cueFor(defs[i][3]+arrivalMs);playingMusic=koshiMusic;koshiMusic.currentTime=0;
 const cue=koshiMusic;cue.play().then(()=>{if(!canPlay()||playingMusic!==cue)silence(cue)}).catch(()=>{if(playingMusic===cue)stopCreatureMusic()});
}
function dispose(){
 if(disposed)return;disposed=true;stop();for(const cue of cues.values())silence(cue);
 if(frameRequest)cancelAnimationFrame(frameRequest);frameRequest=0;
}
window.SynonymWonderLifecycle={close:dispose};
document.querySelector('#audio').addEventListener('change',e=>{if(!e.target.checked)stopCreatureMusic()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCreatureMusic()});
window.addEventListener('pagehide',e=>{if(e.persisted)stop();else dispose()});
const masks=[];
const flirrBounds=[[151,55,360,198],[151,55,360,198],[150,55,360,198],[150,55,360,199],[149,55,361,199],[149,55,361,199],[157,55,354,199],[171,56,341,200],[168,57,343,201],[168,57,343,201],[148,58,362,205],[156,60,354,208],[152,61,358,207],[152,61,358,207],[166,63,346,207],[166,64,347,208],[148,65,362,208],[148,65,362,208],[153,65,356,213],[148,65,361,209],[154,65,357,209],[154,65,357,209],[148,63,363,208],[141,62,369,208],[148,60,361,211],[148,60,361,211],[146,57,364,206],[162,55,350,205],[152,53,359,205],[152,53,359,205],[138,49,370,208],[144,47,366,208],[137,45,372,204],[137,45,372,204],[161,42,351,204],[151,41,360,204],[133,39,377,205],[133,39,377,205],[137,38,372,209],[134,37,374,208],[150,37,360,209],[150,37,360,209],[126,37,384,212],[127,37,380,217],[131,37,378,218],[131,38,378,218],[142,38,369,218],[155,38,357,219],[144,39,367,220],[144,39,367,220],[116,39,393,224],[124,39,384,228],[122,39,387,226],[122,39,387,226],[137,37,373,225],[143,36,368,225],[128,35,380,226],[128,35,380,226],[109,33,399,228],[115,31,392,230],[110,30,398,226],[110,30,398,226],[136,26,377,227],[133,25,379,227],[118,23,392,228],[118,23,392,228],[98,21,411,231],[104,19,405,234],[101,18,407,233],[101,18,407,233],[112,17,398,232],[130,16,380,233],[135,15,376,234],[135,15,376,234],[104,15,408,235],[88,14,421,236],[92,13,417,240],[92,13,417,240],[90,12,420,238],[106,11,405,239],[123,11,390,239],[123,11,390,239],[112,9,404,241],[90,8,423,241],[78,7,431,243],[78,7,431,243],[85,6,423,247],[82,5,428,245],[98,5,414,246],[98,5,414,246],[117,5,396,248],[104,5,409,249],[84,5,427,250],[84,5,427,250],[76,5,432,256],[75,5,433,256],[73,5,436,253],[73,5,436,253],[100,5,414,254],[106,4,408,254],[100,4,414,253],[100,4,414,253],[75,2,436,252],[70,1,441,252],[70,0,440,253],[70,0,440,253],[68,0,442,251],[70,0,441,250],[74,0,438,250],[74,0,438,250],[80,0,432,249],[80,0,432,249],[78,0,434,249],[78,0,434,249],[72,0,439,250],[69,0,441,250],[68,0,442,251],[68,0,442,251],[68,0,442,252],[68,0,442,252],[70,0,441,253],[70,0,441,253],[74,0,437,254],[76,0,435,255],[78,0,433,255],[78,0,433,255],[77,0,433,256],[76,0,434,256],[74,0,436,256],[74,0,436,256],[71,0,439,255],[70,0,440,255],[69,0,440,255],[69,0,440,255],[70,0,440,254],[70,0,440,253],[71,0,440,253],[71,0,440,253],[73,0,438,252],[75,0,437,251],[76,0,436,251],[76,0,436,251],[79,0,433,250],[80,0,432,250],[80,0,432,249],[80,0,432,249],[72,0,439,249],[66,0,444,248],[67,0,444,250],[67,0,444,250],[84,0,428,251],[83,0,427,248],[82,3,428,242],[82,3,428,242],[116,15,396,239],[136,22,376,237],[144,29,369,236],[144,29,369,236],[118,42,393,233],[112,48,398,233],[124,53,386,235],[124,53,386,235],[126,60,384,225],[137,61,375,223],[152,61,360,220],[152,61,360,220],[144,64,367,215],[137,65,373,214],[142,64,368,214],[142,64,368,214],[146,62,364,208],[146,61,364,205],[150,59,360,204],[150,59,360,204],[156,57,354,201],[155,57,355,200],[153,56,357,199],[153,56,357,199],[150,55,360,198],[150,55,360,198],[150,55,360,198],[150,55,360,198],[151,55,360,198],[151,55,360,198],[151,55,360,198],[151,55,360,198],[151,55,360,198],[151,55,360,198],[151,55,360,198],[151,55,360,198],[151,55,360,198],[151,55,360,198]];
const imgs=SOURCES.map(s=>{let i=new Image();i.src=s;return i});const sheets=Object.fromEntries(Object.entries(POSE_SOURCES).map(([k,s])=>{let im=new Image();im.src=s;return [k,im]}));const spriteFrames={};let w=0,h=0,ratio=1,boxes=[],active=null,serial=0,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(a,b=0,c=1)=>Math.max(b,Math.min(c,a)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)}, pulse=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c))), bell=(t,a,b)=>Math.sin(Math.PI*clamp((t-a)/(b-a))), lerp=(a,b,t)=>a+(b-a)*t, TAU=2*Math.PI;
const hitButtons=[];
for(let i=0;i<total;i++){
 const a=document.createElement('button');a.type='button';a.className='creature'+(fresh&&i===total-1?' arriving':'');a.setAttribute('aria-label',defs[i][0]+', '+defs[i][1]+' – Begrüßung wiederholen');a.title=defs[i][0];
 a.addEventListener('click',e=>{if(e.detail===0){e.stopPropagation();begin(i)}});
 a.addEventListener('focus',()=>{status.textContent=defs[i][0]+', '+defs[i][1];});
 scene.append(a);hitButtons.push(a);
}
function resize(){const rect=scene.getBoundingClientRect();w=scene.clientWidth;h=scene.clientHeight;if(!w||!h)return;ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
 const pos=w/h<1?TALL:WIDE;boxes=pos.map(([x,y],i)=>{let maxW=w*(w/h<1?.26:.18),maxH=h*(w/h<1?.205:.26),im=imgs[i],a=im.naturalWidth/im.naturalHeight||1,dw=Math.min(maxW,maxH*a),dh=dw/a;return{x:x*w,y:y*h,dw,dh}});
 for(let i=0;i<count;i++)positionButton(i,boxes[i]);
}
function positionButton(i,b){const el=hitButtons[i];if(!el)return;Object.assign(el.style,{left:b.x+'px',top:b.y+'px',width:Math.max(b.dw,44)+'px',height:Math.max(b.dh,44)+'px'});}
new ResizeObserver(resize).observe(scene);
function prepareMasks(){
 for(let i=0;i<10;i++){try{const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');g.drawImage(imgs[i],0,0,64,64);masks[i]=g.getImageData(0,0,64,64).data}catch{masks[i]=null}}
}
function visualBox(i,time=performance.now()){
 const b=boxes[i];if(!b)return null;let p=active?.i===i?pose(i,clamp((time-active.start)/defs[i][3]),b):{...b,y:b.y+Math.sin(time*.001+i*.85)*1.8,scale:1,rot:0,sx:1,sy:1};if(arrival?.i===i){const t=smooth(clamp((time-arrival.start)/(reduced?150:1000)));p={...p,x:lerp(w*.5,b.x,t),y:lerp(h*.5,b.y,t),scale:lerp(.5,1,t)}}if(active?.i===9&&i===9){const t=clamp((time-active.start)/defs[9][3]),[l,top,r,bottom]=flirrBounds[Math.min(191,Math.floor(t*192))],sx=b.dw*p.scale/224,sy=b.dh*p.scale/160;return{x:p.x+(l+r-512)*sx/2,y:p.y+(top+bottom-256)*sy/2,dw:(r-l)*sx,dh:(bottom-top)*sy};}
 return{x:p.x,y:p.y,dw:b.dw*p.scale*p.sx,dh:b.dh*p.scale*p.sy,rot:p.rot};
}
// A single geometric hit test handles all pointer clicks, even inside overlapping
// transparent button rectangles. Real artwork pixels win over generous edge padding.
function hitAt(x,y,time=performance.now()){
 const hits=[];
 for(let i=0;i<count;i++){const b=visualBox(i,time);if(!b)continue;const X=x-b.x,Y=y-b.y,angle=b.rot||0,dx=X*Math.cos(angle)+Y*Math.sin(angle),dy=-X*Math.sin(angle)+Y*Math.cos(angle),rx=b.dw/2,ry=b.dh/2;
  const padX=Math.max(8,(44-b.dw)/2),padY=Math.max(8,(44-b.dh)/2);
  if(Math.abs(dx)>rx+padX||Math.abs(dy)>ry+padY)continue;
  const u=Math.floor((dx/b.dw+.5)*64),v=Math.floor((dy/b.dh+.5)*64),mask=masks[i];
  const opaque=u>=0&&u<64&&v>=0&&v<64&&(!mask||mask[(v*64+u)*4+3]>35);
  hits.push({i,opaque,dist:(dx/Math.max(1,rx))**2+(dy/Math.max(1,ry))**2});
 }
 hits.sort((a,b)=>Number(b.dist<.035)-Number(a.dist<.035)||Number(b.opaque)-Number(a.opaque)||(a.opaque&&b.opaque?Number(b.i===active?.i)-Number(a.i===active?.i):0)||a.dist-b.dist||b.i-a.i);
 return hits[0]?.i??-1;
}
scene.addEventListener('click',e=>{if(!loaded||e.detail===0)return;const r=scene.getBoundingClientRect(),i=hitAt(e.clientX-r.left-scene.clientLeft,e.clientY-r.top-scene.clientTop);if(i>=0)begin(i)});
function begin(i,fromArrival=false){
 if(disposed||!loaded||i<0||i>=count)return;
 if(active){hitButtons[active.i]?.classList.remove('greeting');positionButton(active.i,boxes[active.i]);}if(arrival){hitButtons[arrival.i]?.classList.remove('arriving');arrival=null;}
 if(!fromArrival)playCreatureMusic(i);active={i,start:performance.now(),id:++serial};hitButtons[i]?.classList.add('greeting');
 status.textContent=defs[i][0]+', '+defs[i][1];
}
function stop(){stopCreatureMusic();if(active){hitButtons[active.i]?.classList.remove('greeting');positionButton(active.i,boxes[active.i]);}active=null;if(arrival){hitButtons[arrival.i]?.classList.remove('arriving');arrival=null;}detail.textContent='Tippe ein Wunderwesen an, um es wieder zum Leben zu erwecken.';}
document.getElementById('boardZoom').oninput=e=>{scene.style.width=e.target.value+'%';resize()};
document.getElementById('fontZoom').oninput=e=>{document.documentElement.style.setProperty('--textzoom',e.target.value/100);document.body.style.fontSize=20*e.target.value/100+'px'};
// A single transparent WebGL canvas animates the original illustration through a smooth mesh.
// The still source images are never edited.
const mesh=document.createElement('canvas');mesh.width=640;mesh.height=640;const gl=mesh.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});let program,vertices,uvs,indices,tex,texIndex=-1,positionLoc;
const N=35, stride=N+1;let ready=false;
if(gl){try{const shader=(type,source)=>{let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 aPos;attribute vec2 aUV;varying vec2 vUV;void main(){gl_Position=vec4(aPos,0.,1.);vUV=aUV;}'));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 vUV;uniform sampler2D uTex;void main(){vec4 c=texture2D(uTex,vUV);gl_FragColor=vec4(c.rgb*c.a,c.a);}'));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);vertices=new Float32Array(stride*stride*2);uvs=new Float32Array(vertices.length);let ix=[];for(let y=0;y<=N;y++)for(let x=0;x<=N;x++){let k=(y*stride+x)*2;uvs[k]=x/N;uvs[k+1]=y/N;if(x<N&&y<N){let q=y*stride+x;ix.push(q,q+1,q+stride,q+1,q+stride+1,q+stride)}}indices=new Uint16Array(ix);let vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);positionLoc=gl.getAttribLocation(program,'aPos');gl.enableVertexAttribArray(positionLoc);gl.vertexAttribPointer(positionLoc,2,gl.FLOAT,false,0,0);let uvb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,uvb);gl.bufferData(gl.ARRAY_BUFFER,uvs,gl.STATIC_DRAW);let ul=gl.getAttribLocation(program,'aUV');gl.enableVertexAttribArray(ul);gl.vertexAttribPointer(ul,2,gl.FLOAT,false,0,0);let eb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,vb);tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);ready=true}catch(e){console.warn(e)}}
const orbit=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
function deformation(i,t,x,y){
 let dx=0,dy=0;const g=(cx,cy,sx,sy)=>orbit(x,y,cx,cy,sx,sy), move=(cx,cy,sx,sy,a,b)=>{let k=g(cx,cy,sx,sy);dx+=a*k;dy+=b*k}, spin=(cx,cy,sx,sy,rot)=>{let k=g(cx,cy,sx,sy),X=x-cx,Y=y-cy;dx+=k*(X*(Math.cos(rot)-1)-Y*Math.sin(rot));dy+=k*(X*Math.sin(rot)+Y*(Math.cos(rot)-1))};
 let s=Math.sin(t*TAU*5),f=bell(t,.02,.58),q=pulse(t,.30,.51,.73,.94),blink=(a,b,c)=>{let b1=bell(t,a,b);dy+=(c-y)*.65*b1*g(.55,c,.32,.075)};
 if(i===0){let fly=bell(t,.015,.34),flap=Math.sin(t*TAU*7);move(.34,.61,.18,.20,0,.13*flap*fly);move(.93,.54,.19,.23,0,-.14*flap*fly);move(.86,.85,.18,.14,.035*flap*fly,0);const write=pulse(t,.43,.55,.86,.96), hp=heartUnit(smooth((t-.55)/.30));move(.98,.56,.22,.21,hp[0]*.15*write,hp[1]*.20*write);move(.67,.47,.19,.23,.015*q,-.014*q)}
 if(i===1){spin(.48,.35,.55,.42,.20*Math.sin(t*TAU*2)*f);move(.11,.72,.20,.25,-.08*f,-.10*s*f);move(.90,.72,.20,.25,.08*f,-.10*s*f);blink(.44,.55,.39)}
 if(i===2){spin(.56,.13,.19,.25,.24*s*f);spin(.87,.13,.17,.25,-.27*s*f);move(.72,.53,.10,.10,.025*Math.sin(t*TAU*8)*q,-.025*q)}
 if(i===3){let curl=pulse(t,.09,.27,.54,.78);move(.66,.62,.25,.28,-.16*curl,-.12*curl);move(.60,.90,.27,.18,.02*curl,-.12*curl);move(.35,.25,.35,.35,.045*curl,.06*curl);move(.64,.50,.23,.23,.05*bell(t,.58,.90),-.06*bell(t,.58,.90))}
 if(i===4){spin(.84,.72,.26,.29,.26*s*f);move(.50,.40,.26,.30,0,.08*bell(t,.15,.45));move(.55,.88,.15,.15,-.025*q,-.12*q)}
 if(i===5){let press=pulse(t,.32,.51,.76,.93);move(.16,.47,.20,.18,-.045*press,-.06*press);move(.86,.47,.20,.18,.045*press,-.06*press);move(.50,.39,.27,.21,0,.035*press);let m=g(.51,.61,.19,.15);dx+=(.51-x)*.43*press*m;dy+=(.61-y)*.40*press*m;move(.50,.48,.12,.13,0,.018*press)}
 if(i===6){let tuck=pulse(t,.07,.29,.54,.86);move(.79,.30,.23,.28,-.15*tuck,.08*tuck);move(.72,.50,.18,.19,-.10*tuck,.025*tuck);move(.24,.83,.14,.15,0,-.018*Math.sin(t*TAU*2)*f)}
 if(i===7){spin(.29,.34,.29,.35,.22*s*f);spin(.82,.66,.23,.25,-.25*s*f);move(.63,.43,.22,.21,.025*s*f,-.025*s*f)}
 if(i===8){let cap=pulse(t,.08,.28,.58,.85);move(.50,.22,.55,.24,0,-.15*cap);move(.21,.62,.18,.20,-.025*s*f,-.055*cap);move(.80,.62,.18,.20,.025*s*f,-.055*cap)}
 if(i===9){let fl=Math.pow(Math.sin(t*TAU*11),2)*(.72+.28*f);let le=g(.21,.43,.36,.53),ri=g(.79,.43,.36,.53);dx+=(.49-x)*.68*fl*(le+ri);dy+=.07*Math.sin(t*TAU*11)*(le+ri);move(.42,.10,.17,.19,.017*s*f,0);move(.60,.10,.17,.19,-.017*s*f,0)}
 return [x+dx,y+dy];
}
const fallback=document.createElement('canvas');fallback.width=420;fallback.height=420;const fc=fallback.getContext('2d');
function deformFallback(i,t){
 const im=imgs[i],n=12,d=420,scale=d*.72;fc.clearRect(0,0,d,d);
 const pts=[];for(let j=0;j<=n;j++)for(let k=0;k<=n;k++){let [x,y]=deformation(i,t,k/n,j/n);pts.push([d/2+(x-.5)*scale,d/2+(y-.5)*scale])}
 const drawTri=(a,b,c,u,v,z)=>{let ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1],ux=u[0],uy=u[1],vx=v[0],vy=v[1],zx=z[0],zy=z[1];let D=(vx-ux)*(zy-uy)-(zx-ux)*(vy-uy);if(!D)return;let A=((bx-ax)*(zy-uy)-(cx-ax)*(vy-uy))/D,B=((by-ay)*(zy-uy)-(cy-ay)*(vy-uy))/D,C=((cx-ax)*(vx-ux)-(bx-ax)*(zx-ux))/D,E=((cy-ay)*(vx-ux)-(by-ay)*(zx-ux))/D;fc.save();fc.beginPath();fc.moveTo(ax,ay);fc.lineTo(bx,by);fc.lineTo(cx,cy);fc.closePath();fc.clip();fc.setTransform(A,B,C,E,ax-A*ux-C*uy,ay-B*ux-E*uy);fc.drawImage(im,0,0,1,1);fc.restore()};
 for(let j=0;j<n;j++)for(let k=0;k<n;k++){let m=j*(n+1)+k, a=pts[m],b=pts[m+1],c=pts[m+n+1],e=pts[m+n+2],u=[k/n,j/n],v=[(k+1)/n,j/n],z=[k/n,(j+1)/n],q=[(k+1)/n,(j+1)/n];drawTri(a,b,c,u,v,z);drawTri(b,e,c,v,q,z)}
 return fallback
}
function deformImage(i,t){if(!ready)return deformFallback(i,t);gl.viewport(0,0,mesh.width,mesh.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(texIndex!==i){gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,imgs[i]);texIndex=i}for(let y=0;y<=N;y++)for(let x=0;x<=N;x++){let j=(y*stride+x)*2,[X,Y]=deformation(i,t,x/N,y/N);vertices[j]=(X-.5)*1.44;vertices[j+1]=(.5-Y)*1.44}gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);return mesh;}
function star(x,y,r,alpha,color='#ffdf86'){ctx.save();ctx.globalAlpha=clamp(alpha);ctx.translate(x,y);ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=10;ctx.beginPath();for(let j=0;j<8;j++){let a=j*Math.PI/4-Math.PI/2,rr=j%2?r*.27:r;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();ctx.fill();ctx.restore()}
function sparks(x,y,t,n=12,col='#ffd884'){for(let k=0;k<n;k++){let p=clamp((t-k*.012)*1.3),angle=k*2.39996;let d=(10+p*70)*(w/h<1?.8:1);star(x+Math.cos(angle)*d,y+Math.sin(angle)*d,3+5*Math.sin(Math.PI*p),Math.sin(Math.PI*p)*.95,col)}}
// A continuous cubic path from the bottom point, along both lobes, and back.
function cubic(a,b,c,d,p){const v=1-p;return v*v*v*a+3*v*v*p*b+3*v*p*p*c+p*p*p*d}
function heartUnit(u){u=clamp(u);const t=u<.5?u*2:(u-.5)*2;if(u<.5)return [cubic(0,-.79,-.56,0,t),cubic(.36,-.09,-.78,-.31,t)];return [cubic(0,.56,.79,0,t),cubic(-.31,-.78,-.09,.36,t)]}
function heartGeometry(){return {x:w*.69,y:h*.44,s:Math.min(w,h)*.30}}
function heartPoint(u){const q=heartGeometry(),a=heartUnit(u);return{x:q.x+a[0]*q.s,y:q.y+a[1]*q.s}}
const glass=document.createElement('canvas'),gc=glass.getContext('2d');
function glassHeart(t){
 const haze=pulse(t,.44,.55,.91,.995);if(haze<=0)return;
 const W=Math.round(w*ratio),H=Math.round(h*ratio);if(glass.width!==W||glass.height!==H){glass.width=W;glass.height=H}
 gc.setTransform(ratio,0,0,ratio,0,0);gc.clearRect(0,0,w,h);gc.globalCompositeOperation='source-over';gc.globalAlpha=1;
 const q=heartGeometry(),r=q.s*1.2,grad=gc.createRadialGradient(q.x,q.y-r*.08,0,q.x,q.y,r);
 grad.addColorStop(0,'rgba(239,243,235,'+(.88*haze)+')');grad.addColorStop(.52,'rgba(231,239,231,'+(.76*haze)+')');grad.addColorStop(.84,'rgba(220,229,234,'+(.34*haze)+')');grad.addColorStop(1,'rgba(220,229,234,0)');
 gc.fillStyle=grad;gc.beginPath();gc.arc(q.x,q.y,r,0,TAU);gc.fill();
 // Tiny condensation droplets make the incoming breath visible as moisture, not white paint.
 for(let j=0;j<90;j++){const a=j*2.399963,dr=r*Math.sqrt((j+.5)/90)*.93;const px=q.x+Math.cos(a)*dr,py=q.y+Math.sin(a)*dr;gc.globalAlpha=(1-dr/r)*haze*.24;gc.fillStyle='#fff';gc.beginPath();gc.arc(px,py,.5+(j%4)*.26,0,TAU);gc.fill()}
 gc.globalAlpha=1;
 // Erase the condensation from the separate glass layer; actual forest and dragon show through.
 const u=smooth((t-.55)/.30);
 if(u>0){gc.globalCompositeOperation='destination-out';gc.lineCap='round';gc.lineJoin='round';const line=Math.max(7,q.s*.105);const draw=()=>{let p=heartPoint(0);gc.beginPath();gc.moveTo(p.x,p.y);const n=Math.max(2,Math.ceil(u*120));for(let j=1;j<=n;j++){let v=heartPoint(u*j/n);gc.lineTo(v.x,v.y)}gc.stroke()};gc.strokeStyle='rgba(0,0,0,.35)';gc.lineWidth=line*1.5;draw();gc.strokeStyle='#000';gc.lineWidth=line;draw();gc.globalCompositeOperation='source-over'}
 ctx.drawImage(glass,0,0,w,h);
}
function heartPath(x,y,s){ctx.beginPath();ctx.moveTo(x,y+s*.27);ctx.bezierCurveTo(x-s*.72,y-s*.12,x-s*.38,y-s*.70,x,y-s*.33);ctx.bezierCurveTo(x+s*.38,y-s*.70,x+s*.72,y-s*.12,x,y+s*.27)}
function lips(x,y,s,a){ctx.save();ctx.translate(x,y);ctx.globalAlpha=a;ctx.shadowColor='#502044';ctx.shadowBlur=s*.09;ctx.fillStyle='#ed6b99';ctx.beginPath();ctx.moveTo(-s*.5,0);ctx.bezierCurveTo(-s*.28,-s*.26,-s*.10,-s*.29,0,-s*.13);ctx.bezierCurveTo(s*.10,-s*.29,s*.28,-s*.26,s*.5,0);ctx.bezierCurveTo(s*.24,s*.27,-s*.24,s*.27,-s*.5,0);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#9b285b';ctx.lineWidth=Math.max(1,s*.035);ctx.beginPath();ctx.moveTo(-s*.44,0);ctx.quadraticCurveTo(0,s*.055,s*.44,0);ctx.stroke();ctx.restore()}
function fog(x,y,r,a){ctx.save();const gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(249,242,219,'+(.66*a)+')');gr.addColorStop(.54,'rgba(229,219,229,'+(.39*a)+')');gr.addColorStop(1,'rgba(219,219,245,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.restore()}
function pose(i,t,b){let x=b.x,y=b.y,scale=1,rot=0,sx=1,sy=1,front=0;let A=pulse(t,.05,.22,.73,.96);
if(i===0){front=pulse(t,.28,.46,.88,.995);y-=12*bell(t,.02,.32);rot=.04*Math.sin(t*TAU*2)*bell(t,.03,.35)}
if(i===1){let f=pulse(t,.05,.22,.85,.98);scale=1+.14*f;y-=5*bell(t,.30,.75)}
if(i===2){y-=35*Math.abs(Math.sin(t*TAU*2.5))*bell(t,.05,.47);front=pulse(t,.47,.63,.77,.96)*.72}
if(i===3){let p=bell(t,.08,.30);y+=4*p;rot=.10*Math.sin(t*TAU*3)*bell(t,.27,.60)-.045*bell(t,.59,.79)}
if(i===4){rot=-.15*bell(t,.07,.37);y+=11*bell(t,.07,.37);front=.76*pulse(t,.40,.57,.78,.96)}
if(i===5){front=pulse(t,.10,.46,.74,.98);let bounce=bell(t,.03,.19);y-=10*bounce;}
if(i===6){y+=8*bell(t,.1,.75);sx=1+.035*A}
if(i===7){rot=.06*Math.sin(t*TAU*3)*A;y-=7*bell(t,.12,.8)}
if(i===8){let greeting=pulse(t,.03,.18,.89,.99);x=lerp(x,w*.58,greeting*.58);y=lerp(y,h*.43,greeting*.55);scale=1+.26*greeting;rot=.035*bell(t,.27,.54)}
if(i===9){let approach=pulse(t,.03,.43,.69,.99);x=lerp(x,w*.50,approach);y=lerp(y,h*.45,approach);scale=1+.22*approach;}
if(front){let target=i===5?Math.min(w*1.08,h*1.10):Math.min(w*.73,h*.78),desired=target/b.dw;scale=lerp(1,desired,front);x=lerp(x,w*(i===0?.48:.50),front);y=lerp(y,h*(i===5?.49:.47),front)}
if(i===0){let touch=pulse(t,.43,.55,.87,.99);if(touch>0){const target=heartPoint(smooth((t-.55)/.30)),tip=deformation(0,t,.992,.567);const dX=(tip[0]-.5)*b.dw*scale,dY=(tip[1]-.5)*b.dh*scale;x=lerp(x,target.x-dX,touch);y=lerp(y,target.y-dY,touch);rot=lerp(rot,0,touch)}}
return {x,y,scale,rot,sx,sy,front};}
// Pose changes for Pippa and Knuff use painted, anatomical keyframes, not deformation.
// Each generated panel is cut at the 2x2 sheet boundary and tightly alpha-bounded.
const poseBounds={
3:{base:[1,2,200,178],panels:[[71,40,519,501],[670,66,512,464],[102,687,475,453],[685,671,493,472]]},
5:{base:[16,16,315,257],panels:[[19,20,596,537],[647,21,601,536],[28,633,586,560],[648,639,605,552]]},
81:{"base":[16,16,327,280],"panels":[[71,66,394,358],[570,65,397,360],[1071,68,395,358],[26,633,479,290],[525,590,487,340],[1150,632,258,223]]},
11:{"base":[1,3,189,199],"panels":[[55,66,415,359],[566,66,416,359],[1097,161,366,294],[35,616,432,271],[558,616,431,271],[1179,588,249,370]]}};
function preparePoses(){for(const id of [3,5,81,11]){const im=sheets[id];if(!im?.naturalWidth)continue;const crop=([x,y,w,h])=>({x,y,w,h}),p=poseBounds[id];const panels=p.panels.map(crop);spriteFrames[id]={im,panels,base:crop(p.base),ref:panels[0]}}}
const pippaTimeline=[[0,-1],[.12,1],[.27,2],[.60,3],[.81,1],[.94,-1]];
const knuffTimeline=[[0,-1],[.28,1],[.47,2],[.71,1],[.85,3],[.97,-1]];
function selectedPose(i,t){let timeline=i===3?pippaTimeline:knuffTimeline;let current=-1;for(let [at,id] of timeline)if(t>=at)current=id;return current}
// Pünktchen: a genuinely articulated character, not a series of full-figure frames.
// All positions below are expressed in units of his standing body height.
const punktBlend=document.createElement('canvas'),pb=punktBlend.getContext('2d'),punktRigLayer=document.createElement('canvas'),prb=punktRigLayer.getContext('2d');
const rigKeys=[
 // time, cap x, cap y, cap rotation, bow, right hand grip, left arm hand in front
 [0,    0,-.735,0,    0,0,0],
 [.09,  0,-.735,0,    0,0,0],
 [.17,  0,-.735,0,    0,1,0],
 [.28,.14,-.845,.42,  0,1,0],
 [.38,.47,-.700,1.34, 0,1,.25],
 [.48,.47,-.700,1.34, 1,1,1],
 [.56,.47,-.700,1.34, 1,1,1],
 [.66,.47,-.700,1.34, 0,1,.25],
 [.75,.14,-.835,.42,  0,1,0],
 [.84,  0,-.735,0,    0,1,0],
 [.89,  0,-.735,0,    0,0,0],
 [1,    0,-.735,0,    0,0,0]
];
function rigAt(t){let n=1;while(n<rigKeys.length-1&&t>rigKeys[n][0])n++;const a=rigKeys[n-1],b=rigKeys[n],u=smooth((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>lerp(v,b[j+1],u))}
function part(target,f,j,x,y,W,H,rot=0,flip=false,alpha=1){const cell=f.panels[j];target.save();target.translate(x,y);target.rotate(rot);if(flip)target.scale(-1,1);target.globalAlpha*=alpha;target.drawImage(f.im,cell.x,cell.y,cell.w,cell.h,-W/2,-H/2,W,H);target.restore()}
function arm(target,f,shoulder,hand,mirror=false){const cell=f.panels[5];const dx=hand.x-shoulder.x,dy=hand.y-shoulder.y,d=Math.hypot(dx,dy);if(d<.1)return;
 // The isolated arm points from its upper-left shoulder to its lower-right hand.
 const ax=.19*cell.w,ay=.19*cell.h,bx=.83*cell.w,by=.80*cell.h,orig=Math.hypot(bx-ax,by-ay),origAngle=Math.atan2(by-ay,bx-ax);
 const scale=d/orig;target.save();target.translate(shoulder.x,shoulder.y);target.rotate(Math.atan2(dy,dx)-origAngle);target.drawImage(f.im,cell.x,cell.y,cell.w,cell.h,-ax*scale,-ay*scale,cell.w*scale,cell.h*scale);target.restore()
}
function renderPunktRig(target,t,dw,dh){
 const f=spriteFrames[81],source=imgs[8];if(!f){target.drawImage(source,-dw/2,-dh/2,dw,dh);return}
 const base=f.base,W=dw*base.w/source.naturalWidth,H=dh*base.h/source.naturalHeight;
 const cx=-dw/2+(base.x+base.w/2)/source.naturalWidth*dw,baseY=-dh/2+(base.y+base.h)/source.naturalHeight*dh;
 const [hx,hy,hr,bow,hold,leftGrip]=rigAt(t);
 // The body and head bend toward the viewer smoothly; the feet remain planted.
 const capX=cx+hx*W,capY=baseY+hy*H,capW=W,capH=.61*H;
 const bodyW=.75*W,bodyH=bodyW*(290/479)*(1-.075*bow),bodyY=baseY-bodyH/2;
 const headX=cx,headY=baseY-(.52-.105*bow)*H,headW=.48*W*(1+.07*bow),headH=headW*(358/394);
 // Cap is a completely separate sprite. Its lower brim stays gripped as it moves sideways.
 part(target,f,4,capX,capY,capW,capH,hr);
 part(target,f,3,cx,bodyY,bodyW,bodyH,0);
 const closed=pulse(t,.435,.485,.56,.63),wink=pulse(t,.895,.918,.952,.975),eyeMix=Math.max(closed,wink);
 part(target,f,0,headX,headY,headW,headH,0,false,1);
 if(eyeMix>0)part(target,f,wink>closed?1:2,headX,headY,headW,headH,0,false,eyeMix);
 const cap=f.panels[4];target.save();target.translate(capX,capY);target.rotate(hr);const brim=Math.floor(cap.h*.56);target.drawImage(f.im,cap.x,cap.y,cap.w,brim,-capW/2,-capH/2,capW,capH*brim/cap.h);target.restore();
 const shoulderY=baseY-(.35-.045*bow)*H;
 const rightShoulder={x:cx+.185*W,y:shoulderY},leftShoulder={x:cx-.185*W,y:shoulderY};
 const restR={x:cx+.32*W,y:baseY-.27*H},restL={x:cx-.32*W,y:baseY-.27*H};
 // The right palm follows the very same brim point in the cap's rotation, continuously.
 const gx=.26*W,gy=.13*H,grip={x:capX+gx*Math.cos(hr)-gy*Math.sin(hr),y:capY+gx*Math.sin(hr)+gy*Math.cos(hr)};
 const handR={x:lerp(restR.x,grip.x,hold),y:lerp(restR.y,grip.y,hold)};
 const handL={x:lerp(restL.x,cx-.055*W,leftGrip),y:lerp(restL.y,baseY-.29*H,leftGrip)};
 arm(target,f,leftShoulder,handL);arm(target,f,rightShoulder,handR)
}
function drawPunkt(t,dw,dh){
 const blend=pulse(t,.0,.07,.975,1);
 if(blend<=.001){ctx.drawImage(imgs[8],-dw/2,-dh/2,dw,dh);return}
 if(blend>=.999){renderPunktRig(ctx,t,dw,dh);return}
 const size=Math.ceil(Math.max(dw,dh)*3.1*ratio),cx=size/2,cy=size/2;
 if(punktBlend.width!==size||punktBlend.height!==size){punktBlend.width=size;punktBlend.height=size}
 pb.setTransform(ratio,0,0,ratio,cx,cy);pb.clearRect(-cx/ratio,-cy/ratio,size/ratio,size/ratio);
 pb.globalCompositeOperation='source-over';pb.globalAlpha=1-blend;pb.drawImage(imgs[8],-dw/2,-dh/2,dw,dh);
 if(punktRigLayer.width!==size||punktRigLayer.height!==size){punktRigLayer.width=size;punktRigLayer.height=size}prb.setTransform(ratio,0,0,ratio,cx,cy);prb.clearRect(-cx/ratio,-cy/ratio,size/ratio,size/ratio);prb.globalAlpha=1;prb.globalCompositeOperation='source-over';renderPunktRig(prb,t,dw,dh);
 pb.setTransform(1,0,0,1,0,0);pb.globalCompositeOperation='lighter';pb.globalAlpha=blend;pb.drawImage(punktRigLayer,0,0);
 pb.globalAlpha=1;pb.globalCompositeOperation='source-over';ctx.drawImage(punktBlend,-cx/ratio,-cy/ratio,size/ratio,size/ratio)
}
// Luna: actual independent feather wings, head and torso. No mesh deformation.
const lunaBlend=document.createElement('canvas'),lb=lunaBlend.getContext('2d'),lunaRigLayer=document.createElement('canvas'),lrb=lunaRigLayer.getContext('2d');
function lunaState(t){
 const open=pulse(t,.24,.34,.76,.87),beat=Math.sin((t-.34)*TAU*10.2);
 const flapping=open*beat;
 // Each head tilt has its own deliberately eased movement, independent of chest or wings.
 const tilt=-.21*pulse(t,.075,.16,.205,.28)+.20*pulse(t,.27,.34,.38,.45)-.13*pulse(t,.51,.58,.64,.72)+.19*pulse(t,.79,.86,.92,.99);
 const blink=Math.max(pulse(t,.225,.245,.255,.278),pulse(t,.90,.925,.94,.965));
 return {open,flapping,tilt,blink,bob:open*(.015+.018*beat)}
}
function lunaWing(target,f,k,rootX,rootY,ww,hh,angle,alpha,flip=false,folded=false){
 if(alpha<=.001)return;const cell=f.panels[k];target.save();target.translate(rootX,rootY);target.rotate(angle);if(flip)target.scale(-1,1);target.globalAlpha*=alpha;
 // The wing's shoulder joint remains anchored; only its own articulated angle changes.
 const anchor=folded?[.81,.16]:k===3?[.89,.16]:[.11,.16];
 target.drawImage(f.im,cell.x,cell.y,cell.w,cell.h,-ww*anchor[0],-hh*anchor[1],ww,hh);target.restore();
}
function renderLunaRig(target,t,dw,dh){
 const f=spriteFrames[11],source=imgs[1];if(!f){target.drawImage(source,-dw/2,-dh/2,dw,dh);return}
 const base=f.base,W=dw*base.w/source.naturalWidth,H=dh*base.h/source.naturalHeight,cx=-dw/2+(base.x+base.w/2)/source.naturalWidth*dw,baseY=-dh/2+(base.y+base.h)/source.naturalHeight*dh;
 const {open,flapping,tilt,blink,bob}=lunaState(t),y=baseY-bob*H;const shoulderY=y-.43*H,rootX=.26*W;
 const foldedW=.34*W,foldedH=.40*H,wideW=.69*W*(.66+.34*open),wideH=wideW*f.panels[3].h/f.panels[3].w,spread=smooth(open/.25);
 // Folded position opens out into full feathered wings, then several alternating up/down strokes.
 lunaWing(target,f,5,cx-rootX,shoulderY,foldedW,foldedH,0,1-spread,false,true);
 lunaWing(target,f,5,cx+rootX,shoulderY,foldedW,foldedH,0,1-spread,true,true);
 const leftAngle=lerp(-.90,.14+flapping*.83,open),rightAngle=-leftAngle;
 lunaWing(target,f,3,cx-rootX,shoulderY,wideW,wideH,leftAngle,spread,false,false);
 lunaWing(target,f,4,cx+rootX,shoulderY,wideW,wideH,rightAngle,spread,false,false);
 const bodyW=.70*W,bodyH=bodyW*f.panels[2].h/f.panels[2].w;
 part(target,f,2,cx,y-bodyH/2,bodyW,bodyH);
 // The entire rounded face plus antlers rotates around the neck, instead of deforming.
 const headW=.98*W,headH=headW*f.panels[0].h/f.panels[0].w;
 target.save();target.translate(cx,y-.34*H);target.rotate(tilt);
 part(target,f,0,0,-headH*.41,headW,headH);
 if(blink>0)part(target,f,1,0,-headH*.41,headW,headH,0,false,blink);
 target.restore()
}
function drawLuna(t,dw,dh){
 const blend=pulse(t,0,.065,.97,1);
 if(blend<=.001){ctx.drawImage(imgs[1],-dw/2,-dh/2,dw,dh);return}
 if(blend>=.999){renderLunaRig(ctx,t,dw,dh);return}
 const size=Math.ceil(Math.max(dw,dh)*3.1*ratio),cx=size/2,cy=size/2;
 if(lunaBlend.width!==size||lunaBlend.height!==size){lunaBlend.width=size;lunaBlend.height=size}
 if(lunaRigLayer.width!==size||lunaRigLayer.height!==size){lunaRigLayer.width=size;lunaRigLayer.height=size}
 lb.setTransform(ratio,0,0,ratio,cx,cy);lb.clearRect(-cx/ratio,-cy/ratio,size/ratio,size/ratio);lb.globalCompositeOperation='source-over';lb.globalAlpha=1-blend;lb.drawImage(imgs[1],-dw/2,-dh/2,dw,dh);
 lrb.setTransform(ratio,0,0,ratio,cx,cy);lrb.clearRect(-cx/ratio,-cy/ratio,size/ratio,size/ratio);lrb.globalAlpha=1;lrb.globalCompositeOperation='source-over';renderLunaRig(lrb,t,dw,dh);
 lb.setTransform(1,0,0,1,0,0);lb.globalCompositeOperation='lighter';lb.globalAlpha=blend;lb.drawImage(lunaRigLayer,0,0);lb.globalAlpha=1;lb.globalCompositeOperation='source-over';ctx.drawImage(lunaBlend,-cx/ratio,-cy/ratio,size/ratio,size/ratio)
}
function drawPose(i,t,dw,dh){if(i===1){drawLuna(t,dw,dh);return}if(i===8){drawPunkt(t,dw,dh);return}let f=spriteFrames[i],index=selectedPose(i,t);if(!f||index===-1){ctx.drawImage(imgs[i],-dw/2,-dh/2,dw,dh);return}const cell=f.panels[index],base=f.base,ref=f.ref,source=imgs[i];const bodyW=dw*base.w/source.naturalWidth,bodyH=dh*base.h/source.naturalHeight;const k=Math.min(bodyW/ref.w,bodyH/ref.h);let outW=cell.w*k,outH=cell.h*k;if(i===3&&index===2){let mx=bodyW*.93,my=bodyH*.88,scale=Math.min(1,mx/outW,my/outH);outW*=scale;outH*=scale}
const bottom=-dh/2+(base.y+base.h)/source.naturalHeight*dh;const center=-dw/2+(base.x+base.w/2)/source.naturalWidth*dw;ctx.drawImage(f.im,cell.x,cell.y,cell.w,cell.h,center-outW/2,bottom-outH,outW,outH)}
// Flirr is drawn from the supplied video, with transparent background and no mesh deformation.
function drawFlirr(t,dw,dh){
 const frame=Math.min(191,Math.max(0,Math.floor(t*192))),local=frame%16,im=flirrSheets[Math.floor(frame/16)];
 if(!im?.naturalWidth){ctx.drawImage(imgs[9],-dw/2,-dh/2,dw,dh);return}
 const outW=dw*512/224,outH=dh*256/160;
 ctx.drawImage(im,(local%4)*512,Math.floor(local/4)*256,512,256,-outW/2,-outH/2,outW,outH);
}
function drawCreature(i,time,selected,t){let b=boxes[i];if(!b||!imgs[i]?.naturalWidth)return;let p=selected?pose(i,t,b):{x:b.x,y:b.y+Math.sin(time*.001+i*.85)*1.8,scale:1,rot:0,sx:1,sy:1,front:0};let dw=b.dw*p.scale,dh=b.dh*p.scale;
ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.scale(p.sx,p.sy);ctx.shadowBlur=selected?10:4;ctx.shadowColor=selected?'rgba(255,230,151,.56)':'rgba(18,9,38,.85)';ctx.shadowOffsetY=selected?0:3;
if(selected&&i===9){drawFlirr(t,dw,dh)}else if(selected&&(i===1||i===3||i===5||i===8)){drawPose(i,t,dw,dh)}else if(selected){const m=deformImage(i,t);const f=2/1.44;ctx.drawImage(m,-dw*f/2,-dh*f/2,dw*f,dh*f)}else ctx.drawImage(imgs[i],-dw/2,-dh/2,dw,dh);ctx.restore();
if(!selected)return;
let X=(fx)=>p.x+(fx-.5)*dw*p.sx,Y=(fy)=>p.y+(fy-.5)*dh*p.sy;
if(i===0){if(t>.10&&t<.33)sparks(X(.65),Y(.53),(t-.10)/.23,14);glassHeart(t)}
if(i===1&&t>.49&&t<.83)sparks(X(.5),Y(.32),(t-.49)/.34,6,'#dec1ff');
if(i===2){let a=pulse(t,.61,.69,.79,.94);if(a>0){fog(X(.72),Y(.53),dw*.12,a*.55);star(X(.73),Y(.52),9,a,'#fff8c7')}}
if(i===3&&t>.67&&t<.94)sparks(X(.70),Y(.45),(t-.67)/.27,5,'#ffb2dc');
if(i===4){let a=pulse(t,.57,.67,.80,.95);if(a>0){fog(X(.55),Y(.77),dw*.10,a*.65);star(X(.55),Y(.77),10,a)}}
if(i===5){let pr=pulse(t,.47,.54,.66,.74);if(pr>0){ctx.save();ctx.globalAlpha=pr*.11;ctx.strokeStyle='#fff9e6';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(w*.16,h*.17);ctx.lineTo(w*.34,h*.06);ctx.stroke();ctx.beginPath();ctx.moveTo(w*.70,h*.90);ctx.lineTo(w*.88,h*.79);ctx.stroke();ctx.restore()}}
if(i===6&&t>.64&&t<.96)sparks(X(.80),Y(.35),(t-.64)/.32,6,'#a4f6df');
if(i===7){let q=pulse(t,.32,.44,.73,.93);let r=dw*.16;ctx.save();const g=ctx.createRadialGradient(X(.65),Y(.18),0,X(.65),Y(.18),r);g.addColorStop(0,'rgba(255,255,190,'+q+')');g.addColorStop(1,'rgba(255,221,130,0)');ctx.fillStyle=g;ctx.fillRect(X(.65)-r,Y(.18)-r,r*2,r*2);ctx.restore();star(X(.65),Y(.18),r*.47,q);if(t>.4&&t<.89)sparks(X(.65),Y(.18),(t-.4)/.49,10)}


}
function frame(time){if(disposed)return;if(w&&h&&loaded&&!document.hidden){
 ctx.clearRect(0,0,w,h);
 const sorted=boxes.map((b,i)=>i).filter(i=>i<count).sort((a,b)=>boxes[a].y-boxes[b].y);
 for(let i of sorted){positionButton(i,visualBox(i,time));if(i!==active?.i&&i!==arrival?.i)drawCreature(i,time,false,0)}
 if(arrival){const i=arrival.i,b=boxes[i],t=clamp((time-arrival.start)/(reduced?150:1000));ctx.save();ctx.globalAlpha=smooth(t*3);let s=lerp(.5,1,smooth(t)),x=lerp(w*.5,b.x,smooth(t)),y=lerp(h*.5,b.y,smooth(t));ctx.drawImage(imgs[i],x-b.dw*s/2,y-b.dh*s/2,b.dw*s,b.dh*s);ctx.restore();if(t>=1){hitButtons[i].classList.remove('arriving');arrival=null;begin(i,true)}}
 if(active){let t=clamp((time-active.start)/defs[active.i][3]);drawCreature(active.i,time,true,t);if(t>=1){hitButtons[active.i].classList.remove('greeting');positionButton(active.i,boxes[active.i]);active=null;detail.textContent='Tippe ein Wunderwesen an, um es wieder zum Leben zu erwecken.'}}
 }frameRequest=requestAnimationFrame(frame)}
document.getElementById('count').textContent=count+' von 10';
status.textContent=count===10?'Alle zehn Wunderwesen sind angekommen!':count?'Deine Wunderwesen warten auf dich.':'Hier zieht nach jeder Runde ein Wesen ein.';
for(let i=0;i<total;i++)cueFor(defs[i][3]);if(fresh)cueFor(defs[count-1][3]+arrivalDuration());
Promise.all([...imgs,...Object.values(sheets),...flirrSheets].map(im=>im.decode().catch(()=>{}))).then(()=>{if(disposed)return;preparePoses();prepareMasks();resize();loaded=true;if(fresh){arrival={i:count-1,start:performance.now()};playCreatureMusic(count-1,arrivalDuration());hitButtons[count-1].classList.add('arriving');status.textContent=defs[count-1][0]+', '+defs[count-1][1];}frameRequest=requestAnimationFrame(frame);reportSize()});
function reportSize(){parent.postMessage({type:'syn-wonder-height',height:Math.ceil(document.documentElement.scrollHeight)},location.origin);}
new ResizeObserver(reportSize).observe(document.body);addEventListener('load',reportSize);addEventListener('resize',reportSize);
