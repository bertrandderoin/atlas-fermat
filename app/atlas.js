const tau=2*Math.PI;
const el=id=>document.getElementById(id),put=(id,val)=>el(id).textContent=val,f=(x,n=5)=>x==null?'—':Number(x).toLocaleString('fr-FR',{maximumFractionDigits:n}),sci=x=>x==null?'—':x===0?'0':x.toExponential(2).replace('.',','),rad=x=>x*Math.PI/180,clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),unit=(x,s)=>[Math.cos(rad(x))*s,Math.sin(rad(x))*s],on=id=>el(id).checked,press=(e,v)=>e.setAttribute('aria-pressed',String(!!v));
const params=new URLSearchParams(location.hash.startsWith('#?')?location.hash.slice(1):location.search),dark='#173c55',sea='#006e62',orange='#c85b1e',purple='#792d8e',blue='#2b6ea9';
let model=params.get('m')==='F2'?'F2':'F1',disk=params.get('view')==='disk'||(!params.has('view')&&location.hash!=='#frontieres'),pos=0,zoom=clamp(Number(params.get('z'))||0,0,9),cam,profileX,parCam;
const active=()=>DB[model],models={F1:'Fermat-1',F2:'Fermat-5'},pt=()=>active().rows[pos],interval=(a,b)=>a+(b-a)/2;
const legend=[[5,'Limite extrapolée',purple],[6,'Bande empirique','#c291d3'],[4,'r₁₂',sea],[3,'r₁₁',orange],[2,'r₁₀',blue],[1,'r₉','#7f6a52'],[12,'Directe r₁₀','#c12e68'],[15,'β = ¾','#a27a16'],[8,'r₈','#7295ae'],[7,'r₇','#8b9977'],[19,'Loupes r₁₂','#172d4c']];
const enabled=k=>on('h'+k),recent=()=>el('scope').value==='fine',lower=p=>p[recent()?17:6],upper=p=>p[recent()?18:7];
function saveState(){
 if(!pt())return;
 const query=new URLSearchParams({m:model,scope:el('scope').value,view:disk?'disk':'map',a:pt()[0],z:zoom,measure:el('measure').value,w:el('window').value,l:legend.map(([k])=>+enabled(k)).join(''),x:el('real').value,y:el('imag').value,n:el('nb').value,p:el('proj').value});
 try{history.replaceState(null,'',location.protocol==='file:'?'#?'+query:'?'+query)}catch{}
}
function canvas(id,factor=1){
 const v=el(id),rect=v.getBoundingClientRect(),D=Math.max(1.7,Math.min(3,devicePixelRatio))*factor,w=rect.width||420,h=rect.height||390;v.width=w*D;v.height=h*D;
 const c=v.getContext('2d');c.scale(D,D);c.fillStyle='#fbfcf9';c.fillRect(0,0,w,h);return {c,w,h,D}
}
function frame(w,h,x,y,span){
 const scale=Math.min(w,h)/span;
 return {X:q=>w/2+(q-x)*scale,Y:q=>h/2-(q-y)*scale,inv:(a,b)=>[(a-w/2)/scale+x,(h/2-b)/scale+y]}
}
function line(c,a,X,Y,col,width=1.7,dash=[],closed=false){
 c.beginPath();c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=width;c.lineJoin='round';let pen=false;
 for(let q of a){if(!q||!Number.isFinite(q[0]+q[1])){pen=false;continue}let x=X(q[0]),y=Y(q[1]);if(!pen)c.moveTo(x,y);else c.lineTo(x,y);pen=true}
 if(closed)c.closePath();c.stroke();c.setLineDash([])
}
function dot(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
function plane(c,w,h,g){
 const {X,Y,inv}=g,[a,v]=inv(0,h),[b,u]=inv(w,0),d=Math.min(b-a,u-v)/5,ten=10**Math.floor(Math.log10(d)),step=[1,2,5,10].find(q=>q*ten>=d)*ten;
 c.font='11px Segoe UI, sans-serif';c.fillStyle='#476677';
 for(let i=Math.ceil(a/step);i<=b/step;i++){let p=i*step;line(c,[[p,u],[p,v]],X,Y,i?'#e1e9e5':'#88acab',1);c.textAlign='center';if(X(p)>15&&X(p)<w-22)c.fillText(f(p,6),X(p),h-7)}
 for(let i=Math.ceil(v/step);i<=u/step;i++){let p=i*step;line(c,[[a,p],[b,p]],X,Y,i?'#e1e9e5':'#88acab',1);c.textAlign='left';if(i&&Y(p)>21&&Y(p)<h-20)c.fillText(f(p,6),5,Y(p)-4)}
 c.fillStyle=dark;c.fillText('Im ε',8,14);c.textAlign='right';c.fillText('Re ε',w-8,h-24)
}
function areaX(c,pts,X,Y){
 c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(X(a),Y(b)):c.moveTo(X(a),Y(b)));c.closePath();c.fillStyle='#9e59c73d';c.fill('evenodd')
}
function mapRows(k){
 if(k===19)return Object.values(active().loupes).map(v=>v.xs.map((x,i)=>[x,v.s[i]]));
 if(k===7||k===8)return [active().tour[k-7].map((s,i)=>[i/8,s])];
 return [active().rows.map(p=>[p[0],p[k]])]
}
function limitLine(c,pts,X,Y,convert,full){
 for(let type of [false,true]){
  let seq=[];
  for(let i=0;i<pts.length-Number(!full);i++){
   const a=pts[i],b=pts[(i+1)%pts.length];
   if(!!(a[9]&&b[9])!==type){if(seq.length&&seq.at(-1))seq.push(null);continue}
   if(!seq.length||!seq.at(-1))seq.push(convert(a));seq.push(convert(b))
  }
  line(c,seq,X,Y,purple,2.1,type?[]:[3,4])
 }
}
function drawMap(){
 if(disk)return;
 const {c,w,h}=canvas('carte'),d=active(),a=pt(),center=unit(a[0],a[4]);
 const span=(model==='F1'?2.17:7.45)/2**zoom;
 cam=frame(w,h,zoom?center[0]:0,zoom?center[1]:0,span);plane(c,w,h,cam);const {X,Y}=cam;
 if(enabled(6)){const loop=d.rows.concat([d.rows[0]]);areaX(c,loop.map(p=>unit(p[0],lower(p))).concat(loop.reverse().map(p=>unit(p[0],upper(p)))),X,Y)}
 for(let [k,,col] of legend.slice(2).reverse())if(enabled(k))for(let seq of mapRows(k))line(c,seq.map(p=>unit(...p)),X,Y,col,k===4?2:1.55,k===3?[6,3]:[],k!==19);
 if(enabled(5))limitLine(c,d.rows,X,Y,p=>unit(p[0],p[5]),true);
 line(c,[[0,0],center],X,Y,dark,1,[3,4]);dot(c,X(center[0]),Y(center[1]),6,'#fff');dot(c,X(center[0]),Y(center[1]),3.8,sea);
 plotContacts(c,X,Y);put('vue','×'+(2**zoom)+' · ε = s exp(iα)');put('issue',models[model]+'   /   3 240 directions');
 put('direction',f(a[0],6)+'°');el('az').value=pos;
 const row=(k,v)=>'<div><span>'+k+'</span><b>'+v+'</b></div>';
 el('mesures').innerHTML=row('s₁₁',f(a[3],8))+row('s₁₂',f(a[4],8))+row('Recul',sci(a[3]-a[4]))+row('β local',f(a[8],5))+row(a[9]?'s extrapolé':'Scénario β = ¾',f(a[5],8))+row('Bande','['+f(lower(a),6)+' · '+f(upper(a),6)+']')+row('Trois maillages',sci(a[10]))+row('Dernier raffinement',sci(a[16]));
 let label=['Pointillé · les deux derniers reculs ne déterminent pas un ajustement retenu. La courbe illustre ici l’hypothèse β = ¾.','Ajustement local fragile · certains contrôles de maille ou de convergence ne concordent pas.','Ajustement local concordant avec les contrôles. La bande reste empirique.'][a[9]];
 if(a[3]<a[4])label='Recul négatif. Vérifier ce contact avant toute interprétation. '+label;
 put('qualif',(a[20]?'Alerte de croisement sur le tracé principal. ':'')+(a[19]?'Témoin fin à vérifier. ':'')+label+' Le repère indique la mesure à r₁₂. La largeur de la bande tient aussi compte de la comparaison des méthodes à r₁₀.');el('qualif').classList.toggle('warn',a[9]!==2);
 const info=d.info;put('stat',f(info.local,0)+' ajustements locaux sur 3 240 directions, dont '+f(info.robuste,0)+' passent les contrôles renforcés. Sur '+f(info.fin,0)+' directions, le dernier raffinement du maillage à r₁₂ dépasse en valeur absolue le recul de r₁₁ à r₁₂.');
 drawProfile()
}
function drawProfile(){
 const {c,w,h}=canvas('profil'),d=active(),a=pt(),mode=el('measure').value,span=+el('window').value,l=span===360?0:a[0]-span/2,r=l+span;
 const angle=x=>span===360?x:a[0]+(x-a[0]+540)%360-180;
 const convert=pts=>pts.map(p=>[angle(p[0]),...p.slice(1)]).filter(p=>p[0]>=l&&p[0]<=r).sort((a,b)=>a[0]-b[0]);
 const rows=convert(d.rows),tracks=[],vals=[];
 function append(seq,col,text){tracks.push({seq,col,text});for(let p of seq)if(p&&Number.isFinite(p[1]))vals.push(p[1])}
 if(mode==='s'){
  for(let [k,name,col] of legend.slice(2).reverse())if(enabled(k))for(let seq of mapRows(k)){const q=convert(seq);if(q.length>1)append(q,col,name)}
  if(enabled(6))for(let p of rows)vals.push(lower(p),upper(p));
  if(enabled(5))for(let p of rows)vals.push(p[5])
 }else if(mode==='d'){
  for(let j=2;j<=4;j++)append(rows.map(p=>[p[0],p[j-1]-p[j]]),[blue,orange,sea][j-2],'d'+['₁₀','₁₁','₁₂'][j-2])
 }else if(mode==='b'){
  append(rows.map(p=>p[8]==null?null:[p[0],p[8]]),sea,'β mesuré');append([[l,.75],[r,.75]],orange,'β = ¾')
 }else{append(rows.map(p=>[p[0],p[10]]),purple,'Trois maillages');append(rows.map(p=>[p[0],p[16]]),orange,'Dernier raffinement');append(rows.map(p=>[p[0],Math.abs(p[3]-p[4])]),sea,'|d₁₂|')}
 if(!vals.length)vals.push(0,1);
 let low=Math.min(...vals),high=Math.max(...vals),dh=Math.max(high-low,1e-6);low-=.08*dh;high+=.08*dh;
 const L=w<370?57:72,R=w-13,T=16,B=h-34,X=x=>L+(x-l)*(R-L)/span,Y=y=>B-(y-low)*(B-T)/(high-low),nx=w<450?3:6;
 c.font='11px Segoe UI, sans-serif';c.fillStyle='#3b6170';
 for(let i=0;i<=nx;i++){const t=l+i*span/nx;line(c,[[t,low],[t,high]],X,Y,'#dbe6e3',1);c.textAlign=i===0?'left':i===nx?'right':'center';c.fillText(f(t,3)+'°',X(t),B+20,(R-L)/nx)}
 for(let i=0;i<=5;i++){const t=low+i*(high-low)/5;line(c,[[l,t],[r,t]],X,Y,'#dbe6e3',1);c.textAlign='right';c.fillText(Math.abs(t)<.0001?sci(t):f(t,Math.min(10,Math.max(3,2-Math.floor(Math.log10(dh))))),L-5,Y(t)+4,L-7)}
 if(mode==='s'&&enabled(6))areaX(c,rows.map(p=>[p[0],lower(p)]).concat(rows.slice().reverse().map(p=>[p[0],upper(p)])),X,Y);
 for(let t of tracks){line(c,t.seq,X,Y,t.col,1.7);if(mode==='b'&&t.col===sea)for(let p of t.seq)if(p)dot(c,X(p[0]),Y(p[1]),1.8,t.col)}
 if(mode==='s'&&enabled(5))limitLine(c,rows,X,Y,p=>[p[0],p[5]],false);
 line(c,[[a[0],low],[a[0],high]],X,Y,dark,1,[4,3]);
 if(mode==='s')plotContacts(c,X,Y,true,angle,l,r);profileX=x=>l+(x-L)*span/(R-L);
 el('serie').innerHTML=mode==='s'?'Même sélection de calques que sur la carte. Les pointillés violets correspondent au scénario β = ¾.':tracks.map(t=>'<b style="color:'+t.col+'">'+t.text+'</b>').join('　 ')
}
function nearest(x){let best=1e9,k=0;active().rows.forEach((p,i)=>{const a=Math.abs((p[0]-x+900)%360-180);if(a<best){best=a;k=i}});return k}
function choose(i){pos=(i+active().rows.length)%active().rows.length;drawMap();saveState()}
function clickX(id,fn){el(id).onclick=e=>{const box=e.currentTarget.getBoundingClientRect();fn(e.clientX-box.left,e.clientY-box.top)}}
function savePNG(v,name){const a=document.createElement('a');a.href=v.toDataURL();a.download=name+'.png';a.click()}
function drawCSV(){const d=active(),s=d.columns.join(',')+'\r\n'+d.rows.map(q=>q.join(',')).join('\r\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',s],{type:'text/csv'}));a.download='Horizon_'+model+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}


let xx=0,yy=0,shape,g,view,signature='',drag=null,delay;
const pk=['#fcfbf7','#92dac2','#2e8eb2','#464899','#924caa','#d55573','#f28f50','#b63848','#792343','#382648','#257b77','#52af86','#a8ca75','#e0ab41','#efcc87'],rel=['#143458','#306fa0','#83b2cd','#fcfbf7','#8ad8bf','#238b85','#583385','#efcc87'];
function point(x,y){xx=clamp(x,-5,5);yy=clamp(y,-5,5);el('real').value=+xx.toFixed(12);el('imag').value=+yy.toFixed(12)}
function square(){
 const {c,w,h}=canvas('param');parCam=frame(w,h,0,0,11.65);const {X,Y}=parCam;
 for(let i=-5;i<=5;i++){line(c,[[i,-5],[i,5]],X,Y,i?'#cddcd8':'#779393',i?.7:1.15);line(c,[[-5,i],[5,i]],X,Y,i?'#cddcd8':'#779393',i?.7:1.15)}
 c.fillStyle='#496878';c.font='11px Segoe UI, sans-serif';
 for(let i of [-5,-3,-1,1,3,5]){c.textAlign='center';c.fillText(String(i),X(i),Y(-5)+14);c.textAlign='right';c.fillText(String(i),X(-5)-5,Y(i)+3)}
 if(on('border')){const a=active().rows.map(p=>unit(p[0],p[4]));line(c,a,X,Y,sea,1.8,[],true);c.fillStyle='#89ccbb48';c.fill()}
 line(c,[[xx,0],[xx,yy],[0,yy]],X,Y,orange,1,[3,3]);dot(c,X(xx),Y(yy),6,'#fff');dot(c,X(xx),Y(yy),4,'#c64936')
}
const hues=['#127769','#336fa7','#8d337e'],rlabels=['0,999','0,9999','0,99999'],namesY=['w','1/w','(w + 1)/(1 − w)'];
let workerY,task='',ready=false,workerModel='',reqId=0,scene,baseCam,shownCam,viewY,infos,projectionY,dragY,focused=-1,sendTimer,startY;
const exeps={F1:[[1,1],[0,1.2],[1.3,0],[1.5,.4],[1.4,1.5],[.85,.04],[0,0],[4,-1]],F2:[[4,4],[5,0],[3.5,2.4],[4.5,-1.5],[5,5],[4,-1],[0,0],[-5,5]]};
const baseColors=['#fcfbf7','#87d5ba','#2888ad','#484fa2','#954b9f','#d85779','#e57743','#a92c46','#782b51','#48234a'];
const inkY=k=>k===-1000000?'#e7c789':k<baseColors.length?baseColors[k]:'hsl('+((k*137.508+128)%360).toFixed(2)+' 50% '+(48+(k%4)*6)+'%)';
const sheet=()=>[0,1,2],readY=()=>[model,xx,yy,+el('proj').value,+el('nb').value].join('/');
function msg(t,wait=false){put('progress',t);el('progress').classList.toggle('busy',wait)}
function changeCam(mode){
 if(!ready)return;
 if(!mode)viewY={...baseCam};
 else viewY.size=clamp(viewY.size*mode,baseCam.size/4096,baseCam.size*10);
 paintY()
}
function paintY(hd=false){
 if(!ready)return;
 const id=++reqId,cam={...viewY};
 const w=hd?1600:focused>=0?1280:832;
 el('pngY').disabled=true;
 msg(hd?'Calcul de la planche haute définition…':'Vérification des recouvrements…',true);
 workerY.postMessage({kind:'paint',cam,id,w})
}
function drawPanel(canvas,j,list,legend){
 const q=list[j],g=infos[j],w=q.w;
 canvas.width=w;canvas.height=w;
 const c=canvas.getContext('2d'),colors=new Map(),paint=on('fill')&&g.valid&&!(on('strict')&&q.diff);
 c.fillStyle=baseColors[0];c.fillRect(0,0,w,w);
 const pixels=c.getImageData(0,0,w,w),rgba=new Uint32Array(pixels.data.buffer);
 if(paint){
  for(let i=0;i<q.pixels.length;i++){
   const k=q.pixels[i];let val=colors.get(k);
   if(val==null){c.fillStyle=inkY(k);c.fillRect(0,0,1,1);val=new Uint32Array(c.getImageData(0,0,1,1).data.buffer)[0];colors.set(k,val)}
   rgba[i]=val
  }
  c.putImageData(pixels,0,0)
 }
 if(on('outline')||on('overlay')||!paint){
  for(let k of on('overlay')?[...sheet().filter(i=>i!==j),j]:[j]){
   const pts=list[k].pts;
   c.strokeStyle=on('overlay')?hues[k]:(paint?'#112c41ad':'#163b54');c.lineJoin='round';c.lineWidth=(on('overlay')?.90:.60)*w/590;c.beginPath();let move=true;
   for(let i=0;i<pts.length;i+=2){if(!Number.isFinite(pts[i])){move=true;continue}if(move)c.moveTo(pts[i],pts[i+1]);else c.lineTo(pts[i],pts[i+1]);move=false}
   c.stroke()
  }
 }
 if(!legend)return;
 const values=[...colors.keys()].sort((a,b)=>a-b);
 el('leg'+j).innerHTML=values.map(k=>'<span><i style="background:'+inkY(k)+'"></i>'+(k===-1000000?'Désaccord':f(k,0))+'</span>').join('');
 put('met'+j,f(g.n,0)+' sommets · '+(g.valid?f(g.poles[0],0)+(g.poles[0]===1?' pôle estimé':' pôles estimés'):'contrôle non résolu')+' · '+f(q.diff,0)+(q.diff===1?' pixel en désaccord sur ':' pixels en désaccord sur ')+w+'².'+(!g.valid?' Remplissage suspendu.':on('strict')&&q.diff?' Couleur suspendue en mode strict.':''));
 el('met'+j).classList.toggle('bad',!g.valid);
 put('probe'+j,g.valid?(q.lo===q.hi?f(q.lo,0):f(q.lo,0)+' à '+f(q.hi,0))+' préimages':'À vérifier')
}
function redrawY(){
 if(!scene||!ready)return;
 sheet().forEach(j=>drawPanel(el('image'+j),j,scene,true));
 put('zoomY','Zoom commun ×'+f(baseCam.size/shownCam.size,2));
 document.querySelectorAll('.picY').forEach(p=>p.classList.toggle('zoom',shownCam.size<baseCam.size));
 el('pngY').disabled=false
}
function exportY(list){
 const v=document.createElement('canvas'),u=document.createElement('canvas'),w=list[0].w;v.width=w*3+160;v.height=w+370;
 const c=v.getContext('2d');c.fillStyle='#fcfbf7';c.fillRect(0,0,v.width,v.height);c.fillStyle=dark;c.font='56px Georgia';c.fillText(models[model]+'     '+el('value').textContent,50,80);c.font='34px Segoe UI';c.fillText(el('projection').textContent+'     ·     Zoom ×'+f(baseCam.size/viewY.size,2),52,139);
 for(let j of sheet()){
  const x=40+j*(w+40);drawPanel(u,j,list,false);c.drawImage(u,x,233);c.strokeStyle='#cdded9';c.strokeRect(x,233,w,w);
  c.fillStyle=hues[j];c.font='43px Georgia';c.fillText('r = '+rlabels[j],x,209);
  const a=infos[j],q=list[j];c.fillStyle=dark;c.font='30px Segoe UI';c.fillText(f(a.n,0)+' sommets    ·    '+(a.valid?f(a.poles[0],0)+(a.poles[0]===1?' pôle estimé':' pôles estimés'):'Indice incertain')+'    ·    '+q.diff+(q.diff===1?' pixel en désaccord':' pixels en désaccord'),x,w+287);
  if(a.valid&&on('fill')&&!(on('strict')&&q.diff)){
   const vals=[...new Set(q.pixels)].sort((a,b)=>a-b),d=Math.min(117,(w-5)/vals.length);
   c.font='25px Segoe UI';vals.forEach((k,i)=>{const a=x+i*d;c.fillStyle=inkY(k);c.fillRect(a,w+310,24,24);c.fillStyle=dark;c.fillText(k===-1000000?'?':String(k),a+29,w+331,d-30)})
  }
 }
 savePNG(v,model+'-triptyque-'+xx+'_'+yy)
}
function makeWorker(){
 if(workerY)workerY.terminate();
 workerY=new Worker('app/calcul.js');workerModel=model;
 workerY.onerror=e=>{if(e.target!==workerY)return;msg('Calcul interrompu. Essayer le mode Précis puis Tracer.');ready=false;workerModel='';task=''};
 workerY.onmessage=e=>{
  let d=e.data;
  if(e.target!==workerY||task!==readY())return;
  if(d.kind==='error'){msg(d.text);ready=false;task='';workerModel='';return}
  if(d.kind==='progress'){msg(d.text+'…',true);return}
  if(d.kind==='done'){
   infos=d.info;projectionY=d.projection;ready=true;baseCam=d.cam;viewY={...d.cam};
   put('projection','Projection commune '+namesY[projectionY]+'   ·   '+models[model]);paintY();return
  }
  if(d.id!==reqId)return;
  if(d.v[0].w===1600){exportY(d.v);msg('Planche PNG préparée.');el('pngY').disabled=false;return}
  scene=d.v;shownCam=d.cam;redrawY();
  msg('Même cadrage aux trois rayons · '+(infos.every(g=>g.valid)?'phases concordantes':'contrôle incomplet')+(d.inversions?' · '+d.inversions+' inversions signalées en sable':'')+' · '+el('value').textContent)
 }
}
const coeffFiles={"F1": [["app/F1-1-a6ada32fe1.bin", "sha256-pq2jL+FfR+K8dUdg/dLhmPS710llfA3gAKDKmsf6cbg="], ["app/F1-2-e9ed8305e4.bin", "sha256-6e2DBeTDH8b9x9/CnjvNDDgJE4t0OcpIScsI7dIdEkc="], ["app/F1-3-4440861ddd.bin", "sha256-RECGHd0I1Z7DzQtRyHd1ZoPTYvl6tAVgVFP5VO2hA/M="], ["app/F1-4-1b47385dbc.bin", "sha256-G0c4XbwHyrk3pzblOsubdKiSCaGsgm6Id0KkMtBuHh8="]], "F2": [["app/F2-1-cebba69d47.bin", "sha256-zrumnUczeAwKuP20DfKO8xDUnVkRyPYCgall14DpDwI="], ["app/F2-2-9fa790a34f.bin", "sha256-n6eQo08s1lnfKfX+EWoZto0xrDFubMsXiuTNTGN1GcE="], ["app/F2-3-267a576356.bin", "sha256-JnpXY1Yix7gJKtI4Naw0KzIZ4kGoikuI+ND23enYsGc="], ["app/F2-4-2e17c3b887.bin", "sha256-LhfDuIcrdiqsIK82A4r0Xuy3kFA0nYmx7ItL9rT1kBc="]]};
let selection=0;
const coeffLoads=new Map();
async function coefficients(m){
 if(!coeffLoads.has(m)){
  const chunks=coeffFiles[m].map(async ([name,integrity])=>{
   const response=await fetch(name,{integrity});
   if(!response.ok)throw Error('HTTP '+response.status);
   const data=await response.arrayBuffer();
   if(data.byteLength!==4227072)throw Error('Bloc incomplet');
   return new Uint8Array(data);
  });
  const result=Promise.all(chunks).catch(err=>{coeffLoads.delete(m);throw err});
  coeffLoads.set(m,result)
 }
 const blocks=await coeffLoads.get(m);
 const data=new Uint8Array(16908288);
 blocks.forEach((b,i)=>data.set(b,i*4227072));
 return data.buffer
}
function develop(){
 if(!disk)return;
 square();saveState();put('value','ε = '+f(xx,10)+(yy<0?' − ':' + ')+f(Math.abs(yy),10)+' i');
 if(task===readY()){if(ready)redrawY();return}
 const fresh=workerModel!==model||!ready;
 ready=false;scene=null;task=readY();el('pngY').disabled=true;
 msg('Préparation des séries pour '+models[model]+'…',true);put('projection','Trois rayons   ·   '+models[model]);put('zoomY','');
 for(let i of sheet()){const v=el('image'+i);v.width=1;v.height=1;put('leg'+i,'');put('met'+i,'');put('probe'+i,'Calcul…');el('pt'+i).hidden=true}
 const key=task, serial=++selection, m=model;
 requestAnimationFrame(()=>setTimeout(async ()=>{
  if(serial!==selection||key!==task||m!==model)return;
  try{
   let bytes;
   if(fresh){
    if(!coeffLoads.has(m))msg('Chargement des données de '+models[m]+' (16,9 Mo)…',true);
    bytes=await coefficients(m);
    if(serial!==selection||key!==task||m!==model||key!==readY())return;
    makeWorker();
   }
   workerY.postMessage({kind:'new',ex:xx,ey:yy,c:+el('proj').value,rate:+el('nb').value,bytes},bytes?[bytes]:[])
  }catch(e){if(serial!==selection)return;task='';workerModel='';msg('Chargement interrompu. Vérifier la connexion puis cliquer sur Tracer. '+e.message)}
 },20))
}
function gotoY(){if(window.innerWidth<=1050||el('dessins').classList.contains('screenY'))el('planches').scrollIntoView({block:'start'})}
function parameter(x,y,scroll=true){
 if(!Number.isFinite(x+y))return;
 point(x,y);square();clearTimeout(delay);delay=setTimeout(()=>{develop();if(disk&&scroll)gotoY()},85)
}
function resetProbe(){
 if(!scene)return;
 sheet().forEach(i=>{el('pt'+i).hidden=true;const q=scene[i];put('probe'+i,infos[i].valid?f(q.lo,0)+' à '+f(q.hi,0)+' préimages':'À vérifier')})
}
function eventPoint(v,e){
 const b=v.getBoundingClientRect();
 return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]
}
function hoverY(v,e){
 if(!scene||!ready)return;
 const [x,y]=eventPoint(v,e);
 if(x<0||y<0||x>=1||y>=1){resetProbe();return}
 for(let i of sheet()){
  let q=scene[i],k=q.pixels[Math.floor(q.w*y)*q.w+Math.floor(x*q.w)],pt=el('pt'+i);
  pt.hidden=false;pt.style.left=x*100+'%';pt.style.top=y*100+'%';
  put('probe'+i,!infos[i].valid||k===-1000000?'Incertain':f(k,0)+' préimage'+(k>1?'s':''))
 }
}
function selectY(j){
 focused=j;el('plates').classList.toggle('single',j>=0);sheet().forEach(k=>{el('plate'+k).classList.toggle('picked',j===k);put('focus'+k,'r = '+rlabels[k]+(j===k?'  ↙':'  ↗'))});paintY();el('planches').scrollIntoView({block:'start'})
}
function setupY(){
 el('plates').innerHTML=sheet().map(i=>'<article id="plate'+i+'" class="plate" style="--tc:'+hues[i]+'"><div class="row"><button id="focus'+i+'" class="titleY">r = '+rlabels[i]+'  ↗</button><span class="readout" id="probe'+i+'"></span></div><div class="picY"><canvas id="image'+i+'" width="1" height="1" aria-label="Disque développé à '+rlabels[i]+'"></canvas><i id="pt'+i+'" hidden></i></div><div class="legendY" id="leg'+i+'"></div><div class="metricY" id="met'+i+'"></div></article>').join('');
 for(let i of sheet()){
  const v=el('image'+i);
  el('focus'+i).onclick=()=>selectY(focused===i?-1:i);
  v.onpointerdown=e=>{if(!scene||!ready)return;hoverY(v,e);dragY={p:eventPoint(v,e),cam:{...viewY}};v.setPointerCapture(e.pointerId)};
  v.onpointermove=e=>{if(!dragY)return hoverY(v,e);let [x,y]=eventPoint(v,e),[a,b]=dragY.p;
   if(Math.abs(x-a)+Math.abs(y-b)<.006)return;
   viewY.x=dragY.cam.x-(x-a)*dragY.cam.size;viewY.y=dragY.cam.y+(y-b)*dragY.cam.size;dragY.moved=true;
   clearTimeout(sendTimer);sendTimer=setTimeout(()=>paintY(),110)
  };
  v.onpointerup=v.onpointercancel=()=>{clearTimeout(sendTimer);if(dragY?.moved)paintY();dragY=null};
  v.onpointerleave=()=>{if(!dragY)resetProbe()};
  v.ondblclick=e=>{if(!ready)return;let [x,y]=eventPoint(v,e);viewY.x+=(x-.5)*viewY.size;viewY.y-=(y-.5)*viewY.size;changeCam(.5)}
 }
 for(const id of ['fill','strict','outline','overlay'])el(id).onchange=()=>{if(!on('fill')&&!on('overlay')&&!on('outline'))el('outline').checked=true;redrawY()};
 for(const id of ['proj','nb'])el(id).onchange=develop;
 el('reset').onclick=()=>changeCam(0);el('out').onclick=()=>changeCam(1.7);el('in').onclick=()=>changeCam(1/1.7);
 el('pngY').onclick=()=>paintY(true);el('trio').onclick=()=>selectY(-1);
 el('enlarge').onclick=()=>{const big=el('dessins').querySelector('.chooser').classList.toggle('large');put('enlarge',big?'Réduire le carré':'Agrandir le carré');square()};
 el('jumpY').onclick=gotoY;el('backY').onclick=()=>changePage(false);el('backSquare').onclick=()=>{el('dessins').classList.remove('screenY');put('screenY','Présentation');square();el('param').scrollIntoView({block:'center'})};
 el('screenY').onclick=()=>{const v=el('dessins').classList.toggle('screenY');put('screenY',v?'Afficher le carré':'Présentation');if(!v)square();el(v?'planches':'param').scrollIntoView({block:v?'start':'center'})};
 let timer;window.onresize=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(disk)square();else drawMap()},120)}
}

function showContacts(){
 const t=CONTACTS[model],ok=t.filter(p=>p.s12!=null).length;
 put('effectifs',t.length+' directions ciblées · '+ok+' branches suivies jusqu’à r₁₂');
 el('contactsY').innerHTML=t.map((p,i)=>'<option value="'+i+'">'+f(p.x,6)+'° · '+(p.s12!=null?'r₁₂':p.s11!=null?'arrêt après r₁₁':'arrêt avant r₁₁')+'</option>').join('');
 const initial=t.findIndex(p=>p.x===(model==='F1'?7.625:325));
 el('contactsY').value=String(Math.max(initial,0));readContact(false)
}
function readContact(move){
 const t=CONTACTS[model],p=t[+el('contactsY').value];if(!p)return;
 const i=nearest(p.x),z=active().rows[i],u=p.s12??p.s11??p.s10;
 el('infoContacts').innerHTML='<b>α = '+f(p.x,6)+'°</b>　 Tangences de la branche suivie　 r₁₀ ≈ '+f(p.s10,9)+'　 r₁₁ '+(p.s11==null?'—':'≈ '+f(p.s11,9))+'　 r₁₂ '+(p.s12==null?'—':'≈ '+f(p.s12,9))+'<br>'+(p.s12!=null&&z[0]===p.x?'Écart signé au polygone à r₁₂　'+sci(p.s12-z[4])+'. ':z[0]!==p.x?'La coupe polygonale la plus proche est à '+f(z[0],6)+'°. ':'')+(p.s12==null?'Le suivi a été interrompu. Le tiret indique une valeur indisponible. ':'Un contact antérieur sur une autre branche reste possible. ')+'Le dessin reprend ε à la dernière tangence retrouvée.';
 el('contactDisk').onclick=()=>{point(...unit(p.x,u));el('proj').value='-1';changePage(true);gotoY()};
 if(move){el('addPoints').checked=true;zoom=4;el('window').value='1';el('measure').value='s';choose(i);el('carte').scrollIntoView({block:'center'})}
}
function plotContacts(c,X,Y,profile=false,ang=v=>v,l=0,r=360){
 if(!on('addPoints'))return;
 for(let p of CONTACTS[model]){
  for(let k of [11,12]){
   const s=p['s'+k];if(s==null)continue;
   const [u,v]=profile?[ang(p.x),s]:unit(p.x,s);if(profile&&(u<l||u>r))continue;
   const x=X(u),y=Y(v);c.save();c.strokeStyle=k===11?'#c45316':'#004459';c.lineWidth=1.45;c.fillStyle='#fffcf6';c.beginPath();if(k===11)c.rect(x-2.8,y-2.8,5.6,5.6);else c.arc(x,y,3.2,0,Math.PI*2);c.fill();c.stroke();c.restore()
  }
 }
}
function bindContacts(){
 el('addPoints').onchange=drawMap;
 el('contactsY').onchange=()=>readContact(true);
 el('contactGo').onclick=()=>readContact(true)
}

function switches(){
 el('frontieres').hidden=disk;el('dessins').hidden=!disk;press(el('modeF'),!disk);press(el('modeD'),disk);
 document.querySelectorAll('[data-m]').forEach(v=>press(v,v.dataset.m===model));
 put('famille',models[model]+' · ε dans [−5, 5]²');
 el('exemples').replaceChildren();
 for(const [x,y] of exeps[model]){let a=document.createElement('button');a.textContent=f(x)+(y===0?'':(y<0?' − ':' + ')+f(Math.abs(y))+'i');a.onclick=()=>parameter(x,y);el('exemples').append(a)}
 el('loupes').replaceChildren();
 for(let [key,t] of Object.entries(active().loupes)){
  const a=document.createElement('button');a.textContent='Loupe '+({N:'Nord',S:'Sud-ouest',SE:'Sud-est',NE:'Nord-est'}[key]);
  a.onclick=()=>{el('window').value='4';el('measure').value='s';el('h19').checked=true;zoom=3;choose(nearest(t.xs[384]))};el('loupes').append(a)
 }
 el('az').max=active().rows.length-1;
 showContacts();if(disk)develop();else{drawMap();saveState()}
}
function changePage(to){disk=to;switches();window.scrollTo(0,0)}
function attach(){
 el('layers').innerHTML=legend.map(([k,label,col],i)=>'<label><input id="h'+k+'" type="checkbox" '+((params.has('l')?params.get('l')[i]==='1':[2,3,4,5,6].includes(k))?'checked':'')+'><i class="sw" style="--c:'+col+'"></i>'+label+'</label>').join('');
 for(const [k] of legend)el('h'+k).onchange=()=>{drawMap();saveState()};
 for(const [id,p] of [['scope','scope'],['measure','measure'],['window','w'],['proj','p'],['nb','n']])if([...el(id).options].some(o=>o.value===params.get(p)))el(id).value=params.get(p);
 el('scope').onchange=()=>{el('h6').checked=true;drawMap();saveState()};
 for(const id of ['window','measure'])el(id).onchange=()=>{drawProfile();saveState()};
 for(const id of ['last','all'])el(id).onclick=()=>{for(const [k] of legend)el('h'+k).checked=id==='all'||[3,4,5,6].includes(k);drawMap();saveState()};
 for(const [id,delta] of [['minus',-1],['plus',1],['home',0]])el(id).onclick=()=>{zoom=delta?clamp(zoom+delta,0,9):0;drawMap();saveState()};
 el('prev').onclick=()=>choose(pos-1);el('next').onclick=()=>choose(pos+1);el('az').oninput=e=>choose(+e.target.value);
 clickX('carte',(x,y)=>{const [a,b]=cam.inv(x,y);choose(nearest(Math.atan2(b,a)*180/Math.PI))});
 clickX('profil',x=>choose(nearest(profileX(x))));
 el('peak').onclick=()=>{zoom=5;el('measure').value='s';el('window').value='1';const rows=active().rows;choose(rows.reduce((j,p,i)=>p[3]-p[4]>rows[j][3]-rows[j][4]?i:j,0));el('carte').scrollIntoView({block:'center'})};
 el('consistent').onclick=()=>{const a=active().rows;for(let i=1;i<=a.length;i++)if(a[(i+pos)%a.length][9]===2){choose(pos+i);break}};
 el('worst').onclick=()=>{zoom=5;el('measure').value='s';el('window').value='1';choose(nearest(active().info.maxx));el('carte').scrollIntoView({block:'center'})};
 el('saveMap').onclick=()=>savePNG(el('carte'),model+'-frontieres');el('csv').onclick=drawCSV;
 el('paint').onclick=()=>{point(...unit(pt()[0],pt()[4]));el('proj').value='-1';changePage(true);gotoY()};
 el('modeF').onclick=()=>changePage(false);el('modeD').onclick=()=>changePage(true);
 document.querySelectorAll('a[href="#dessins"],a[href="#frontieres"]').forEach(a=>a.onclick=e=>{e.preventDefault();changePage(a.hash==='#dessins')});
 document.querySelectorAll('[data-m]').forEach(a=>a.onclick=()=>{if(model===a.dataset.m)return;let ang=pt()[0];model=a.dataset.m;pos=nearest(ang);if(disk){point(...exeps[model][0]);el('proj').value='-1'}switches()});
 clickX('param',(x,y)=>{const p=parCam.inv(x,y);if(on('snap'))parameter(...p.map(v=>Math.round(20*v)/20));else parameter(...p)});
 el('param').tabIndex=0;
 el('param').onkeydown=e=>{let sh={ArrowUp:[0,.05],ArrowDown:[0,-.05],ArrowLeft:[-.05,0],ArrowRight:[.05,0]}[e.key];if(sh){e.preventDefault();parameter(xx+sh[0],yy+sh[1],false)}};
 function apply(){for(const id of ['real','imag'])if(!el(id).reportValidity()||el(id).value==='')return;parameter(+el('real').value,+el('imag').value)}
 el('apply').onclick=apply;for(let id of ['real','imag'])el(id).onkeydown=e=>{if(e.key==='Enter')apply()};
 el('border').onchange=square;setupY();bindContacts();
 pos=nearest(params.has('a')?+params.get('a'):model==='F1'?93:321);
 point(...(params.get('x')!=null&&params.get('y')!=null?[+params.get('x'),+params.get('y')]:exeps[model][0]));
 switches()
}
attach();
el('shareView').onclick=async()=>{
 saveState();
 const href=location.href;
 try{
  await navigator.clipboard.writeText(href);
  put('shareView','Lien copié');
  setTimeout(()=>put('shareView','Copier le lien'),2000)
 }catch{window.prompt('Copier ce lien vers le paramètre sélectionné',href)}
};
