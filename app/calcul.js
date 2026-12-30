"use strict";
const pi2=2*Math.PI;
function decodeY(buffer){
 const head=16384*2,a=new Float64Array(4194304);
 a.set(new Float64Array(buffer,0,head));a.set(new Float32Array(buffer,head*8),head);
 return a
}
const rootsY=new Map();
function roots(n){
 if(rootsY.has(n))return rootsY.get(n);
 let t=new Float64Array(n);for(let j=0;j<n;j+=2){t[j]=Math.cos(Math.PI*j/n);t[j+1]=Math.sin(Math.PI*j/n)}
 rootsY.set(n,t);return t
}
// DIF et DIT, avec la même permutation des fréquences pour les produits.
function dif(a,n){
 for(let h=n;h>=2;h/=2){
  const t=roots(h);
  for(let k=0;k<2*n;k+=2*h)for(let j=0;j<h;j+=2){
    let p=k+j,q=p+h,r=a[p]-a[q],i=a[p+1]-a[q+1];
    a[p]+=a[q];a[p+1]+=a[q+1];
    a[q]=t[j]*r+t[j+1]*i;a[q+1]=t[j]*i-t[j+1]*r
  }
 }
}
function dit(a,n){
 for(let h=2;h<=n;h*=2){
  const t=roots(h);
  for(let k=0;k<2*n;k+=2*h)for(let j=0;j<h;j+=2){
   let p=k+j,q=p+h,r=t[j]*a[q]-t[j+1]*a[q+1],i=t[j]*a[q+1]+t[j+1]*a[q];
   a[q]=a[p]-r;a[q+1]=a[p+1]-i;
   a[p]+=r;a[p+1]+=i
  }
 }
}
function solveY(phi,ex,ey,n){
 const fs=new Map(),tmp=new Float64Array(2*n);
 for(let m=64;m<=n;m*=2){let z=phi.slice(0,2*m);dif(z,m);fs.set(m,z)}
 function solve(offset){
  let y=new Float64Array(n*2);y[2*offset]=1;
  function block(l,m){
   if(m<=32){
    for(let i=l;i<l+m;i++){
     if(i<2)continue;
     let r=y[2*i],s=y[2*i+1];
     for(let j=l;j<i-1;j++){
      const u=2*(i-j),a=2*j;
      r+=phi[u]*y[a]-phi[u+1]*y[a+1];
      s+=phi[u]*y[a+1]+phi[u+1]*y[a]
     }
     const d=1/(i*(i-1));
     y[2*i]=(r*ex-s*ey)*d;y[2*i+1]=(r*ey+s*ex)*d
    }
    return
   }
   block(l,m/2);
   const p=fs.get(m),start=2*l;
   tmp.set(y.subarray(start,start+m));tmp.fill(0,m,2*m);dif(tmp,m);
   for(let j=0;j<2*m;j+=2){
    const a=tmp[j],b=tmp[j+1];
    tmp[j]=p[j]*a-p[j+1]*b;tmp[j+1]=p[j]*b+p[j+1]*a
   }
   dit(tmp,m);
   for(let j=m;j<2*m;j++)y[start+j]+=tmp[j]/m;
   block(l+m/2,m/2)
  }
  block(0,n);return y
 }
 if(!ex&&!ey){const a=new Float64Array(2*n),b=new Float64Array(2*n);a[0]=1;b[2]=.99999;return [a,b]}
 const u=solve(0),v=solve(1);
 for(let j=0;j<v.length;j++)v[j]*=.99999;
 return [u,v]
}
function valuesY(sol,r,n){
 const y=new Float64Array(n*4),k=Math.min(sol[0].length/2,n);
 for(let j=0;j<2;j++){
  const a=sol[j],z=new Float64Array(2*n);let scale=1;
  for(let i=0,b=0;i<n;i++){
   if(i<k){z[2*b]=a[2*i]*scale;z[2*b+1]=a[2*i+1]*scale;scale*=r/.99999}
   let h=n>>1;for(;b&h;h>>=1)b^=h;b^=h
  }
  dit(z,n);
  for(let i=0;i<n;i++){y[4*i+2*j]=z[2*i];y[4*i+2*j+1]=z[2*i+1]}
 }
 return y
}

function localValue(y,i,h){
 const n=y.length/4,k=10;
 let den=0,w=1,u=0,v=0,s=0,t=0;
 for(let j=1-k;j<=k;j++){
  const b=w/(h-j),l=((n+i+j)%n)*4;
  den+=b;u+=b*y[l];v+=b*y[l+1];s+=b*y[l+2];t+=b*y[l+3];
  w*=-(k-j)/(j+k)
 }
 return [u/den,v/den,s/den,t/den]
}
function norm2(a){return a[0]**2+a[1]**2+a[2]**2+a[3]**2}
function chord2(a,b){
 let u=a[0]*b[2]-a[1]*b[3]-a[2]*b[0]+a[3]*b[1],v=a[0]*b[3]+a[1]*b[2]-a[2]*b[1]-a[3]*b[0];
 return (u*u+v*v)/(norm2(a)*norm2(b))
}
function cart(p,c){
 const [a,b,x,y]=p;
 if(!c)return p;
 if(c===1)return [x,y,a,b];
 return [a-x,b-y,x+a,y+b]
}
const rr=[.999,.9999,.99999],sz=[65536,524288,2097152];
function at(y,i){return [y[i*4],y[i*4+1],y[i*4+2],y[i*4+3]]}
function chartY(y){
 let mins=[1,1,1];
 for(let i=0;i<y.length;i+=4){
  const u=y[i],v=y[i+1],a=y[i+2],b=y[i+3],n=u*u+v*v,w=a*a+b*b,s=n+w;
  if(!(s>0&&Number.isFinite(s)))throw Error('État non résolu');
  mins[0]=Math.min(mins[0],n/s);mins[1]=Math.min(mins[1],w/s);mins[2]=Math.min(mins[2],((u-a)**2+(v-b)**2)/(2*s))
 }
 return mins
}
function refineY(y,c,rate=1){
 const n=y.length/4,tol=(n>1000000?.0025:.0010)/rate,nmax=n+12000000;
 let cap=n+16384,xy=new Float64Array(2*cap),size=0;
 let minx=Infinity,maxx=-Infinity,miny=Infinity,maxy=-Infinity,worst=0,phaseMax=0,unresolved=0,minDen=1;
 const start=[],last=[],sum=[0,0,0];
 function accumulate(i,u,v){
  if(!last[i]){start[i]=[u,v];last[i]=[u,v];return}
  let l=last[i],q=Math.atan2(l[0]*v-l[1]*u,l[0]*u+l[1]*v);
  phaseMax=Math.max(phaseMax,Math.abs(q));sum[i]+=q;l[0]=u;l[1]=v
 }
 function add(i,a,b,l,h,level){
  const [u,v,s,t]=a,z=u*u+v*v,g=b[0]*b[0]+b[1]*b[1],dist=chord2(a,b);
  if(!Number.isFinite(dist)||!(z>0&&g>0))throw Error('Projection singulière. Choisir une autre projection.');
  if(dist>tol*tol||((u-b[0])**2+(v-b[1])**2)>(n>1000000?.009:.0016)*Math.min(z,g)/rate**2){
   if(level<27&&size-i<nmax-n){
    const mid=(l+h)*.5,p=cart(localValue(y,i,mid),c);
    add(i,a,p,l,mid,level+1);add(i,p,b,mid,h,level+1);return
   }
   unresolved++
  }
  worst=Math.max(worst,dist);minDen=Math.min(minDen,z/norm2(a));
  if(size>=cap){cap=Math.ceil(1.3*cap);let q=new Float64Array(2*cap);q.set(xy);xy=q}
  const x=(s*u+t*v)/z,d=(t*u-s*v)/z;
  xy[2*size]=x;xy[2*size+1]=d;
  minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,d);maxy=Math.max(maxy,d);
  accumulate(0,u,v);accumulate(1+(size&1),u,v);size++
 }
 let a=cart(at(y,0),c);
 for(let i=0;i<n;i++){
  const b=cart(at(y,(i+1)%n),c);add(i,a,b,0,1,0);a=b
 }
 for(let i=0;i<3;i++)accumulate(i,...start[i]);
 const poles=sum.map(x=>Math.round(x/pi2)),valid=!unresolved&&minDen>1e-14&&poles.every(q=>q===poles[0])&&poles[0]>=0&&phaseMax<.78*Math.PI;
 return {xy:xy.subarray(0,2*size),n:size,poles,valid,phaseMax,minDen,unresolved,step:Math.sqrt(worst),box:[minx,miny,maxx,maxy]}
}
function together(shapes){
 const boxes=shapes.map(g=>g.box),lo=Math.min(...boxes.map(b=>b[0])),hi=Math.max(...boxes.map(b=>b[2])),bottom=Math.min(...boxes.map(b=>b[1])),top=Math.max(...boxes.map(b=>b[3]));
 return {x:(lo+hi)/2,y:(top+bottom)/2,size:1.10*Math.max(hi-lo,top-bottom)}
}
function counts(g,w,cam){
 const step=w/cam.size,X=a=>(a-cam.x)*step+w/2,Y=b=>(cam.y-b)*step+w/2;
 const rows=Array.from({length:w},()=>[]),p=g.xy;
 for(let h=0;h<3;h++){
  const inc=h?2:1,first=h===2?1:0;
  let a=X(p[2*first]),b=Y(p[2*first+1]);
  for(let i=first;i<g.n;i+=inc){
   let j=i+inc<g.n?i+inc:first;
   let u=X(p[2*j]),v=Y(p[2*j+1]);
   const l=Math.max(0,Math.ceil(Math.min(b,v)-.5)),r=Math.min(w,Math.ceil(Math.max(b,v)-.5));
   for(let y=l;y<r;y++){
    const c=Math.max(0,Math.min(w,Math.ceil(a+(y+.5-b)*(u-a)/(v-b)-.5)));
    rows[y].push(c*8+2*h+(v>b?1:0))
   }
   a=u;b=v
  }
 }
 const pixels=new Int32Array(w*w),base=g.valid?g.poles[0]:0;
 let diff=0,lo=Infinity,hi=-Infinity;
 for(let y=0;y<w;y++){
  let a=[base,base,base],r=rows[y];r.sort((x,y)=>x-y);let l=0;
  for(let i=0;i<=r.length;i++){
   let s=i===r.length?w:r[i]>>3;
   if(s>l){
    const k=a[0],bad=k!==a[1]||k!==a[2]||g.valid&&k<0;
    if(bad)diff+=s-l;else{lo=Math.min(lo,k);hi=Math.max(hi,k)}
    pixels.fill(bad?-1000000:k,y*w+l,y*w+s);l=s
   }
   if(l===w)break;
   if(i<r.length)a[(r[i]>>1)&3]+=r[i]&1?1:-1
  }
 }
 const pts=[];let px=Infinity,py=Infinity,skip=false;
 for(let i=0;i<p.length;i+=2){
  let x=X(p[i]),y=Y(p[i+1]);
  if(Math.abs(x-px)+Math.abs(y-py)>.16){
   if(pts.length>1&&((x<0&&px<0)||(x>w&&px>w)||(y<0&&py<0)||(y>w&&py>w)))skip=true;
   else{if(skip)pts.push(NaN,NaN,px,py);pts.push(x,y);skip=false}
   px=x;py=y
  }
 }
 if(skip)pts.push(NaN,NaN,px,py);
 if(pts.length>1)pts.push(pts[0],pts[1]);
 return {pixels,pts:new Float32Array(pts),diff,lo,hi,w}
}
function runY(phi,x,y,c,rate,notice=()=>{}){
 notice('Résolution de l’équation différentielle');
 const sol=solveY(phi,x,y,2097152);
 const circles=rr.map((r,j)=>{notice('Cercle de rayon '+String(r).replace('.',','));return valuesY(sol,r,sz[j]*(j===2||rate>1?2:1))});
 const scores=circles.map(chartY);
 if(c<0){
  let best=-1;
  for(let j=0;j<3;j++){const v=Math.min(...scores.map(s=>s[j]));if(v>best){best=v;c=j}}
 }
 notice('Contrôle des arcs et des pôles');
 const shapes=circles.map(y=>refineY(y,c,rate)),cam=together(shapes);
 if(!Number.isFinite(cam.size+cam.x+cam.y))throw Error('Changer de projection');
 return {shapes,cam,c}
}

let phiY,stateY;
onmessage=e=>{
 try{
  const {kind,ex,ey,c,rate,cam,w,id,bytes}=e.data;
  if(kind==='new'){
   if(bytes)phiY=decodeY(bytes);
   stateY=null;
   stateY=runY(phiY,ex,ey,c,rate,text=>postMessage({kind:'progress',text}));
   const {shapes,cam:box,c:projection}=stateY;
   postMessage({kind:'done',cam:box,projection,info:shapes.map(({xy,...v})=>v)});
  }
  if(kind==='paint'){
   const v=stateY.shapes.map(g=>counts(g,w,cam)),buffers=v.flatMap(z=>[z.pts.buffer,z.pixels.buffer]);
   let inversions=0;
   if(stateY.shapes.every(g=>g.valid)){
    let a=v[0].pixels,b=v[1].pixels,c=v[2].pixels;
    for(let i=0;i<a.length;i++){
     if(a[i]<0||b[i]<0||c[i]<0)continue;
     if(a[i]>b[i]||b[i]>c[i]){
      a[i]=b[i]=c[i]=-1000000;inversions++;
     }
    }
    for(let p of v)p.diff+=inversions
   }
   postMessage({kind,id,v,cam,inversions},buffers)
  }
 }catch(err){postMessage({kind:'error',text:err.message})}
}
