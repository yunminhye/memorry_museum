// 3D 캐릭터(펭귄, 토끼, 송아지, 유령고양이, 곰, 뱀, 병아리). 몸, 날개, 발, 눈, 소품이 모두 따로 움직입니다.
// 단위: 1 = 원본 그림의 100px. 발바닥이 y=0, 정수리가 y=9.68, 정면이 +z.
window.Penguin3D=function(T){
  const W=384,H=506,rn=new T.WebGLRenderer({alpha:true,antialias:true});
  rn.setPixelRatio(1);rn.setSize(W,H,false);rn.outputEncoding=T.sRGBEncoding;
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,12.9,-2.9,1,120);
  const hemi=new T.HemisphereLight(0xffffff,0xb9a596,.62),key=new T.DirectionalLight(0xfff4e6,.72),rim=new T.DirectionalLight(0xbfd0ff,.28);
  key.position.set(-5,9,8);rim.position.set(7,5,-6);scene.add(hemi,key,rim);
  const col=c=>new T.Color(c).convertSRGBToLinear();
  const mat=(c,o={})=>new T.MeshStandardMaterial({color:col(c),roughness:.78,metalness:0,...o});
  const navy=mat('#3b4460'),bodyBack=mat('#3b4460',{vertexColors:true}),bodyFront=mat('#ffffff',{vertexColors:true}),
    gold=mat('#f2a62b',{roughness:.6}),black=mat('#15161a',{roughness:.18}),tint=mat('#f3c648',{side:T.DoubleSide}),white=mat('#fbf7f0'),dark=mat('#2a2523'),glass=mat('#ffffff',{transparent:true,opacity:.22,roughness:.1});
  const ball=(m,x,y,z,sx,sy,sz)=>{const o=new T.Mesh(BALL,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o},BALL=new T.SphereGeometry(1,36,26);

  // 몸: 옆선을 따라 돌려 만든 곡면. 앞쪽 반은 얼굴과 배 무늬를 정면에서 비춰 입힘
  const curve=a=>new T.SplineCurve(a.map(p=>new T.Vector2(...p))).getPoints(110);
  const PENG=curve([[0,.5],[1.2,.6],[2.15,.98],[2.78,1.7],[3.02,2.65],[2.93,3.55],[2.68,4.4],[2.5,4.93],[2.74,5.4],[2.99,6.05],[3.05,6.7],[2.9,7.55],[2.44,8.4],[1.7,9.12],[.85,9.55],[0,9.68]]),
    CHEAD=curve([[0,4.68],[1.6,4.76],[2.62,5.25],[3.17,6.05],[3.34,7],[3.2,8],[2.75,9.05],[2,9.98],[1.05,10.55],[0,10.72]]),
    CBODY=curve([[0,.95],[1.2,1.02],[1.95,1.5],[2.24,2.3],[2.12,3.2],[1.75,4.1],[1.3,4.8],[0,5.1]]),
    MHEAD=curve([[0,3.7],[1.6,3.78],[2.95,4.25],[3.65,5.1],[3.82,6],[3.55,7],[2.95,7.9],[2.05,8.65],[1,9.05],[0,9.15]]),
    MBODY=curve([[0,.55],[1.4,.62],[2.35,1.1],[2.62,2],[2.48,3],[2,3.9],[1.3,4.5],[0,4.7]]),
    BHEAD=curve([[0,3.1],[1.5,3.16],[2.8,3.6],[3.6,4.45],[3.86,5.45],[3.7,6.55],[3.2,7.7],[2.35,8.65],[1.25,9.28],[0,9.5]]),
    BBODY=curve([[0,.42],[.95,.48],[1.65,.85],[2,1.6],[1.95,2.45],[1.6,3.25],[1.1,3.9],[0,4.1]]);
  const aoP=y=>1-.34*Math.exp(-(((y-4.93)/.26)**2))-.32*Math.max(0,1-(y-.5)/1.3),aoH=y=>1-.26*Math.max(0,1-(y-3.1)/1.1),aoB=y=>1-.28*Math.max(0,1-(y-.42)/1)-.3*Math.max(0,(y-2.6)/1.4);
  function shell(line,a0,a1,front,shade=aoP,wrap){
    const n=48,pos=[],nor=[],uv=[],ao=[],ix=[],m=line.length;
    line.forEach((p,j)=>{const a=line[Math.max(0,j-1)],b=line[Math.min(m-1,j+1)],tx=b.x-a.x,ty=b.y-a.y,l=Math.hypot(tx,ty)||1,nr=ty/l,ny=-tx/l;
      const s=shade(p.y);
      for(let i=0;i<=n;i++){const q=a0+(a1-a0)*i/n,x=Math.max(0,p.x)*Math.sin(q),z=Math.max(0,p.x)*Math.cos(q);pos.push(x,p.y,z);nor.push(nr*Math.sin(q),ny,nr*Math.cos(q));wrap?uv.push(.5+q/Math.PI/2,p.y/11):uv.push((x+3.5)/7,p.y/10);ao.push(s,s,s)}
      if(j<m-1)for(let i=0;i<n;i++){const k=j*(n+1)+i;ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(ao,3));g.setIndex(ix);
    return new T.Mesh(g,wrap||(front?bodyFront:bodyBack));
  }
  const maps={};
  function skinMap(c,kind){
    const id=kind+c;if(maps[id])return maps[id];
    const v=document.createElement('canvas');v.width=v.height=1024;const g=v.getContext('2d');g.fillStyle=c;g.fillRect(0,0,1024,1024);
    // 원본 앞모습 그림의 좌표(px)를 그대로 사용
    g.setTransform(1024/700,0,0,1024/1000,-162*1024/700,-312*1024/1000);g.fillStyle='#f4ebe0';
    if(kind==='apricot'){
      // 크림색 배, 볼터치, 주근깨
      g.beginPath();g.ellipse(512,1085,150,150,0,0,7);g.fill();
      for(const k of[-1,1]){const x=512+k*252,y=802,q=g.createRadialGradient(x,y,4,x,y,62);q.addColorStop(0,'rgba(240,96,92,.6)');q.addColorStop(.55,'rgba(240,96,92,.3)');q.addColorStop(1,'rgba(240,96,92,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,62,0,7);g.fill();
        g.fillStyle='rgba(140,72,48,.75)';for(const[a,b]of[[-24,-6],[4,10],[26,-10]]){g.beginPath();g.arc(x+a,y+b,6,0,7);g.fill()}}
    }else if(kind==='bunny'){
      // 가슴의 하트 무늬, 볼터치, 입
      g.beginPath();g.moveTo(512,1212);g.bezierCurveTo(380,1130,392,1022,456,1022);g.bezierCurveTo(490,1022,506,1044,512,1062);g.bezierCurveTo(518,1044,534,1022,568,1022);g.bezierCurveTo(632,1022,644,1130,512,1212);g.fill();
      for(const k of[-1,1]){const x=512+k*238,y=824,q=g.createRadialGradient(x,y,4,x,y,66);q.addColorStop(0,'rgba(250,110,125,.75)');q.addColorStop(.5,'rgba(250,120,132,.45)');q.addColorStop(1,'rgba(250,130,140,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,66,0,7);g.fill()}
      g.strokeStyle='#6b3f48';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(484,792);g.quadraticCurveTo(498,811,512,793);g.quadraticCurveTo(526,811,540,792);g.stroke();
    }else{
    g.beginPath();g.ellipse(512,1022,226,217,0,0,7);g.fill();
    g.beginPath();g.moveTo(484,650);g.bezierCurveTo(484,560,450,511,384,511);g.bezierCurveTo(310,511,261,590,261,668);g.bezierCurveTo(261,750,320,826,400,826);g.lineTo(625,826);g.bezierCurveTo(705,826,764,750,764,668);g.bezierCurveTo(764,590,712,511,640,511);g.bezierCurveTo(575,511,543,560,543,650);g.closePath();g.fill();
    }
    const t=new T.CanvasTexture(v);t.encoding=T.sRGBEncoding;t.anisotropy=4;return maps[id]=t;
  }
  const root=new T.Group(),body=new T.Group();scene.add(root);root.add(body);
  const only={penguin:new T.Group(),bunny:new T.Group(),cow:new T.Group(),ghost:new T.Group(),apricot:new T.Group(),snake:new T.Group(),chick:new T.Group()};body.add(...Object.values(only));
  const half=l=>[shell(l,-Math.PI/2,Math.PI/2,true),shell(l,Math.PI/2,Math.PI*1.5,false)];
  only.penguin.add(...half(PENG),ball(gold,0,6.38,3.08,.66,.42,.78));
  // 토끼: 큰 머리와 작은 몸, 한쪽은 쫑긋하고 한쪽은 접힌 귀
  const cream=mat('#fff6ec'),pink=mat('#f28f98',{roughness:.7});
  const bhead=[shell(BHEAD,-Math.PI/2,Math.PI/2,true,aoH),shell(BHEAD,Math.PI/2,Math.PI*1.5,false,aoH)];bhead.forEach(m=>m.scale.z=.9);
  only.bunny.add(...bhead,shell(BBODY,-Math.PI/2,Math.PI/2,true,aoB),shell(BBODY,Math.PI/2,Math.PI*1.5,false,aoB),ball(pink,0,5.42,3.45,.27,.18,.14),ball(cream,0,1.5,-2,.66,.66,.6));
  // 곡선을 따라 굵기가 변하는 도톰한 귀
  function sweep(pts,w,flat,z,m,tip){
    const c=new T.SplineCurve(pts.map(q=>new T.Vector2(...q))),n=44,k=22,pos=[],ix=[];
    for(let i=0;i<=n;i++){const t=i/n,q=c.getPoint(t),d=c.getTangent(t),a=w*(tip?Math.pow(1-t,.62):Math.pow(Math.max(0,Math.sin(Math.PI*(.16+.84*t))),.5));
      for(let j=0;j<=k;j++){const u=j/k*Math.PI*2;pos.push(q.x-d.y*Math.cos(u)*a,q.y+d.x*Math.cos(u)*a,z+Math.sin(u)*a*flat)}
      if(i<n)for(let j=0;j<k;j++){const b=i*(k+1)+j;ix.push(b,b+1,b+k+1,b+1,b+k+2,b+k+1)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,m);o.material.side=T.DoubleSide;return o;
  }
  // 토끼 귀: 두 귀가 쫑긋 선 모양(0)과, 옆으로 누워 늘어진 모양(1)
  const UP=[[0,0],[.12,1.1],[.3,2.2],[.42,3.15]],LOP=[[0,-.1],[1.3,.62],[2.55,.05],[3.28,-1.45],[3.42,-3.05],[3.1,-4.4]],flipX=(P,k)=>P.map(([x,y])=>[x*k,y]);
  const ears=[-1,1].map(k=>{const g=new T.Group(),a=new T.Group(),b=new T.Group();g.position.set(k*1.5,8.55,-.15);
    a.add(sweep(flipX(UP,k),.92,.55,0,navy),sweep(flipX(UP.map(([x,y])=>[x*.95,.35+y*.82]),k),.5,.4,.36,pink));
    b.add(sweep(flipX(LOP,k),.98,.55,0,navy),sweep(flipX([[1.75,.42],[2.6,-.2],[3.22,-1.5],[3.36,-2.9],[3.1,-3.95]],k),.52,.4,.37,pink));
    g.add(a,b);only.bunny.add(g);return g});
  // 송아지: 뿔, 앞머리, 옆으로 뻗은 귀, 주둥이, 꼬리, 짧은 다리
  const cowSkin=mat('#ffffff',{vertexColors:true}),spot=mat('#b07a55'),horn=mat('#f6e8c8'),snout=mat('#f7e7cc'),cocoa=mat('#4a332a',{roughness:.5}),earIn=mat('#f0ab9d');
  const aoC=y=>1-.24*Math.max(0,1-(y-4.68)/1.1),aoD=y=>1-.32*Math.max(0,(y-3.7)/1.4)-.12*Math.max(0,1-(y-.95)/.8);
  const smile=new T.Mesh(new T.TorusGeometry(.78,.06,10,28,1.7),cocoa),sad=new T.Mesh(new T.TorusGeometry(.34,.065,10,20,1.9),cocoa);
  smile.position.set(0,6.32,3.86);smile.rotation.z=-Math.PI/2-.85;sad.position.set(0,5.4,3.97);sad.rotation.z=Math.PI/2-.95;
  only.cow.add(shell(CHEAD,-Math.PI,0,true,aoC,cowSkin),shell(CHEAD,0,Math.PI,true,aoC,cowSkin),shell(CBODY,-Math.PI,0,true,aoD,cowSkin),shell(CBODY,0,Math.PI,true,aoD,cowSkin),
    ball(snout,0,5.94,2.5,2.04,1.16,1.45),ball(cocoa,-.65,6.5,3.69,.15,.14,.08),ball(cocoa,.65,6.5,3.69,.15,.14,.08),smile,sad);
  const hair=new T.Group();hair.add(ball(spot,0,10.78,.35,.62,.6,.62),ball(spot,-.74,10.5,.5,.38,.35,.4),ball(spot,.84,10.5,.5,.35,.33,.38));only.cow.add(hair);
  const cowEars=[-1,1].map(k=>{
    const h=sweep([[0,0],[.42,.5],[.6,1.1],[.42,1.75]].map(([x,y])=>[k*x,y]),.6,1,0,horn);h.position.set(k*1.72,9.55,0);only.cow.add(h);
    const g=new T.Group();g.position.set(k*2.55,9.2,-.1);g.add(ball(spot,k*.92,.08,0,1.08,.76,.5),ball(earIn,k*.98,-.12,.26,.8,.5,.34));only.cow.add(g);return g});
  const tail2=new T.Group();tail2.position.set(.35,2,-1.85);tail2.add(sweep([[0,0],[.7,-.15],[1.3,0],[1.8,.25]],.23,1,0,navy),ball(spot,2.1,.34,0,.58,.48,.46));only.cow.add(tail2);
  const lathe=(a,m)=>new T.Mesh(new T.LatheGeometry(new T.SplineCurve(a.map(p=>new T.Vector2(...p))).getPoints(24),32),m);
  const legs=[-1,1].map(k=>{const g=new T.Group(),h=lathe([[0,0],[.66,.02],[.88,.18],[.93,.4],[.92,.6]],spot),l=lathe([[.9,.58],[.92,.9],[.96,1.4],[.8,1.95],[0,2.1]],navy);h.position.y=l.position.y=-1.5;h.material.side=l.material.side=T.DoubleSide;g.add(h,l);g.visible=false;root.add(g);return g});
  // 얼룩은 몸을 한 바퀴 두른 그림에 그림. 가로는 각도(도), 세로는 높이
  const cowMaps=new Map();
  function cowMap(c){
    const on=c.spots!==false,id=c.skin+(on?c.spot:'');let t=cowMaps.get(id);
    if(t){cowMaps.delete(id);cowMaps.set(id,t);return t}
    const v=document.createElement('canvas');v.width=2048;v.height=1024;const g=v.getContext('2d'),X=d=>(d+180)/360*2048,Y=y=>1024-y/11*1024;
    g.fillStyle=c.skin;g.fillRect(0,0,2048,1024);
    if(on){g.fillStyle=c.spot;
      const a=[[-180,7.9],[-155,8.2],[-130,8.75],[-108,7.75],[-88,7.15],[-66,7.3],[-46,7.95],[-28,8.55],[-8,8.8],[10,9.4],[21,10.2],[24,11],[58,11],[72,10.1],[92,9],[112,8.05],[138,7.65],[162,7.65],[180,7.9]];
      g.beginPath();g.moveTo(0,-9);g.lineTo(X(-180),Y(7.9));for(let i=0;i<a.length-1;i++){const p=a[i],n=a[i+1];g.quadraticCurveTo(X(p[0]),Y(p[1]),X((p[0]+n[0])/2),Y((p[1]+n[1])/2))}g.lineTo(X(180),Y(7.9));g.lineTo(2048,-9);g.fill();
      for(const[d,y,w,h,q]of[[90,6.75,19,.88,.1],[-76,2.95,36,1.02,.5],[88,2.75,27,.86,-.25],[-150,3.85,25,.62,.2],[150,2.2,24,.6,0]]){g.beginPath();g.ellipse(X(d),Y(y),w/360*2048,h/11*1024,q,0,7);g.fill()}}
    t=new T.CanvasTexture(v);t.encoding=T.sRGBEncoding;t.anisotropy=4;cowMaps.set(id,t);
    if(cowMaps.size>10){const[k,o]=cowMaps.entries().next().value;o.dispose();cowMaps.delete(k)}
    return t;
  }
  // 유령고양이: 아래쪽이 꼬리처럼 뒤로 흘러가는 몸, 아래로 갈수록 분홍빛
  const GHOST=curve([[0,0],[1.35,.08],[2.35,.6],[2.92,1.5],[3.12,2.7],[3.08,4],[2.9,5.2],[2.56,6.3],[1.95,7.3],[1.1,8],[0,8.25]]);
  const mist=mat('#ffffff',{vertexColors:true,roughness:.7}),mouth=new T.Group(),mist2=mat('#ffffff',{roughness:.7});
  {
    const l=GHOST,n=96,m=l.length,pos=[],c=[],ix=[],A=-Math.PI*.77;
    l.forEach((p,j)=>{for(let i=0;i<=n;i++){const q=i/n*Math.PI*2,rr=Math.max(0,p.x),d=Math.max(0,Math.cos(q-A)),w=Math.exp(-(((p.y-1.2)/1.15)**2))*Math.min(1,rr/2),R=rr+2.75*Math.pow(d,3)*w;
      const y=p.y+.35*Math.pow(d,3)*w;pos.push(R*Math.sin(q),y,R*Math.cos(q));
      const low=Math.pow(Math.max(0,1-y/3.6),1.3)*.85,s=Math.sin(q),e=Math.pow(Math.abs(s),2)*.55*(1-Math.min(1,y/9)),mx=(a,b,t)=>a+(b-a)*t,T3=s<0?[.8,.68,1]:[1,.68,.76];
      for(let k=0;k<3;k++)c.push(mx(mx(1,T3[k],e),[.93,.42,.68][k],low))}
      if(j<m-1)for(let i=0;i<n;i++){const k=j*(n+1)+i;ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
    const N=g.attributes.normal;for(let j=0;j<m;j++){const a=j*(n+1),b=a+n,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),h=Math.hypot(x,y,z)||1;for(const k of[a,b])N.setXYZ(k,x/h,y/h,z/h)}
    for(let i=0;i<=n;i++){N.setXYZ(i,0,-1,0);N.setXYZ((m-1)*(n+1)+i,0,1,0)}
    mouth.add(ball(mat('#8f2438',{roughness:.5}),0,0,0,.2,.24,.1),ball(mat('#e0596c',{roughness:.5}),0,-.09,.045,.13,.11,.07));mouth.position.set(0,5.4,2.83);
    only.ghost.add(new T.Mesh(g,mist),ball(black,0,6.04,2.63,.15,.1,.1),mouth);
  }
  const catEars=[-1,1].map(k=>{const g=new T.Group();g.position.set(k*1.5,7,0);g.add(sweep([[-.1,-.2],[.12,.6],[.32,1.3],[.46,1.95]].map(([x,y])=>[k*x,y]),1.22,.72,0,mist2,true));only.ghost.add(g);return g});
  // 곰: 볼이 넓은 큰 머리, 큼직한 귀, 점 눈썹, 곱슬 앞머리, 크림색 양말
  const milk=mat('#fbf0e0'),aoM=y=>1-.26*Math.max(0,1-(y-3.7)/1.1),mhead=[shell(MHEAD,-Math.PI/2,Math.PI/2,true,aoM),shell(MHEAD,Math.PI/2,Math.PI*1.5,false,aoM)];mhead.forEach(m=>m.scale.z=.88);
  only.apricot.add(...mhead,shell(MBODY,-Math.PI/2,Math.PI/2,true,aoB),shell(MBODY,Math.PI/2,Math.PI*1.5,false,aoB),
    ball(milk,0,5.12,2.88,1.28,.86,.84),ball(cocoa,0,5.58,3.62,.36,.25,.22),ball(milk,0,1.75,-2.6,.62,.62,.56),
    ...[-1,1].map(k=>{const o=ball(milk,k*1.42,7.05,2.8,.27,.17,.1);o.rotation.set(-.35,k*.4,-k*.25);return o}),
    ...[-1,1].map(k=>{const o=new T.Mesh(new T.TorusGeometry(.25,.05,10,20,2.5),cocoa);o.position.set(k*.25,5.06,3.7);o.rotation.set(-.05,k*.1,-Math.PI/2-1.25);return o}));
  const curl=new T.Group();for(const[x,y,z,d]of[[-.62,9.02,.75,.42],[0,9.22,.9,.52],[.6,9.05,.75,.4],[-.3,9.45,.25,.45],[.36,9.45,.3,.42]])curl.add(ball(navy,x,y,z,d,d,d));only.apricot.add(curl);
  const moonEars=[-1,1].map(k=>{const g=new T.Group();g.position.set(k*2.35,8,0);g.add(ball(navy,k*.55,.62,0,1.18,1.18,.62),ball(milk,k*.55,.58,.34,.74,.74,.4));only.apricot.add(g);return g});
  // 병아리: 머리와 몸이 하나인 동글동글한 몸, 두 가닥 머리털, 통통한 부리와 볼
  const PUFF=curve([[0,.12],[1.6,.2],[2.72,.75],[3.36,1.6],[3.57,2.6],[3.42,3.65],[3,4.7],[2.32,5.68],[1.3,6.42],[0,6.74]]),aoK=y=>1-.26*Math.max(0,1-y/2.2);
  const bill=mat('#ee6f42',{roughness:.42}),blush=mat('#ec86ab',{roughness:.4}),tuft=new T.Group();
  const rod=(x0,y0,z0,x1,y1,z1,R)=>{const a=new T.Vector3(x0,y0,z0),b=new T.Vector3(x1,y1,z1),o=new T.Mesh(new T.CylinderGeometry(R,R*1.06,a.distanceTo(b),20),navy);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());tuft.add(o,ball(navy,x1,y1,z1,R,R,R))};
  rod(.02,6.35,.35,-.4,7.42,.1,.27);rod(.22,6.35,-.1,.36,7.4,.2,.27);
  only.chick.add(shell(PUFF,-Math.PI/2,Math.PI/2,false,aoK),shell(PUFF,Math.PI/2,Math.PI*1.5,false,aoK),tuft,ball(navy,0,3.1,-3.5,.5,.42,.5),
    ball(bill,0,3.54,3.42,.4,.17,.42),ball(bill,0,3.24,3.42,.38,.17,.38),...[-1,1].map(k=>{const o=ball(blush,k*1.55,3.36,3.08,.31,.31,.16);o.rotation.y=k*.47;return o}));
  // 뱀: 등뼈 선을 매번 새로 계산하는 긴 몸, 줄무늬 배, 앞으로 나온 주둥이
  const sHead=new T.Group();only.snake.add(sHead);
  const scale=mat('#ffffff',{roughness:.72}),sn=64,sr=16,snake=(()=>{
    const g=new T.BufferGeometry(),uv=[],ix=[];
    for(let i=0;i<=sn;i++)for(let j=0;j<=sr;j++){uv.push(j/sr,i/sn);if(i<sn&&j<sr){const k=i*(sr+1)+j;ix.push(k,k+1,k+sr+1,k+1,k+sr+2,k+sr+1)}}
    g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array((sn+1)*(sr+1)*3),3));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array((sn+1)*(sr+1)*3),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
    const m=new T.Mesh(g,scale);m.frustumCulled=false;scale.side=T.DoubleSide;only.snake.add(m);
    const line=a=>new T.CatmullRomCurve3(a.map(p=>new T.Vector3(...p)),false,'centripetal').getSpacedPoints(sn);
    const coil=[[0,4.55,.35],[0,3.9,-.1]];for(let i=0;i<=22;i++){const t=i/22,a=.9+t*Math.PI*4.1,R=1.1+Math.min(1,t*2.4)*1.45+t*.85;coil.push([Math.sin(a)*R,3.5-Math.min(1,Math.max(0,(t-.22)/.36))*2.3-Math.max(0,t-.86)*3,Math.cos(a)*R*.92])}
    return{g,stand:line([[0,7,.1],[-.02,5.7,.05],[-.25,4.2,.1],[-.9,2.6,.35],[-2.1,1.25,.6],[-3.35,1,-.1],[-3,1,-1.55],[-1.2,1,-2.15],[1,1,-1.9],[2.9,1,-1],[3.45,.95,.45],[2.55,.85,1.35],[1.75,.7,1.95],[1.85,.55,2.75],[2.7,.38,3.1],[3.5,.25,3]]),coil:line(coil)};
  })();
  const headGeo=(()=>{ // 공을 눌러 머리 모양으로
    const w=56,h=40,g=new T.SphereGeometry(1,w,h),q=g.attributes.position;
    for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),low=Math.exp(-(((y+.42)/.42)**2));
      q.setXYZ(i,x*(2.22+.2*low),y*1.8-(z>0?.12*z*z:0),z*(z>0?1.95:2.05)+(z>0?1.15*Math.pow(z,1.6)*low*Math.exp(-((x/.62)**2)):0))}
    g.computeVertexNormals();const N=g.attributes.normal,row=w+1;
    for(let j=0;j<=h;j++){const a=j*row,b=a+w,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;for(const k of[a,b])N.setXYZ(k,x/l,y/l,z/l)}
    return g})();
  const headMesh=new T.Mesh(headGeo,navy);sHead.add(headMesh);headMesh.updateMatrixWorld();
  const ray=new T.Raycaster(),face=(x,y)=>{ray.set(new T.Vector3(x,y,9),new T.Vector3(0,0,-1));return ray.intersectObject(headMesh)[0]?.point.z??0};
  const lip=mat('#8a5a50',{roughness:.7}),grin=[];for(let i=0;i<=20;i++){const x=-1.22+i*.122,u=Math.abs(x),y=-.98-.16*Math.sin(Math.min(1,u/1.22)*Math.PI)+.26*Math.pow(u/1.22,3);grin.push(new T.Vector3(x,y,face(x,y)+.005))}
  sHead.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(grin),48,.045,8),lip),...[-1,1].map(k=>ball(lip,k*.4,-.52,face(.4,-.52)-.02,.08,.1,.05)));
  const sEyes=[-1,1].map(k=>{const e=ball(black,k*1.42,.1,face(1.42,.1)-.03,.34,.4,.2);e.rotation.y=k*.78;e.add(ball(white,-.25,.38,.8,.26,.24,.3));sHead.add(e);return e});
  const sLids=[-1,1].map(k=>{const l=new T.Mesh(new T.TorusGeometry(.36,.065,10,20,Math.PI*.8),black);l.rotation.set(0,k*.7,-Math.PI+.31);l.position.set(k*1.4,.2,face(1.4,.05)+.04);sHead.add(l);return l});
  const tongue=new T.Group();{const red=mat('#e2506a',{roughness:.5});tongue.add(ball(red,0,0,.45,.13,.04,.5),...[-1,1].map(k=>{const o=ball(red,k*.12,0,1.02,.06,.035,.24);o.rotation.y=k*.45;return o}));tongue.position.set(0,-1.04,face(0,-1.04)-.05);tongue.rotation.x=.45;sHead.add(tongue)}
  const scaleMaps=new Map();
  function scaleMap(c){
    let t=scaleMaps.get(c);if(t){scaleMaps.delete(c);scaleMaps.set(c,t);return t}
    const v=document.createElement('canvas');v.width=512;v.height=1024;const g=v.getContext('2d');g.fillStyle=c;g.fillRect(0,0,512,1024);
    g.fillStyle='#f3e6c8';g.beginPath();g.moveTo(168,1024);g.lineTo(344,1024);g.lineTo(352,120);g.quadraticCurveTo(300,20,256,10);g.quadraticCurveTo(212,20,160,120);g.closePath();g.fill();
    g.strokeStyle='#d3c096';g.lineWidth=4;for(let y=1010;y>60;y-=34){g.beginPath();g.moveTo(160,y);g.quadraticCurveTo(256,y-9,352,y);g.stroke()}
    g.strokeStyle='rgba(150,130,100,.35)';g.lineWidth=5;g.beginPath();g.moveTo(166,1024);g.lineTo(160,120);g.moveTo(346,1024);g.lineTo(352,120);g.stroke();
    t=new T.CanvasTexture(v);t.encoding=T.sRGBEncoding;t.anisotropy=4;scaleMaps.set(c,t);if(scaleMaps.size>10){const[k,o]=scaleMaps.entries().next().value;o.dispose();scaleMaps.delete(k)}return t;
  }
  const frames=Array.from({length:sn+1},()=>[new T.Vector3(),new T.Vector3(),1]),spine=Array.from({length:sn+1},()=>new T.Vector3()),tv=new T.Vector3(),dv=new T.Vector3(),sv=new T.Vector3();
  function slither(p){
    const q=p.crouch,w=p.walk*(1-q),b=p.breath,f=p.flap,time=(p.time||0)*3;
    for(let i=0;i<=sn;i++){const s=i/sn,a=snake.stand[i],c=snake.coil[i];
      // 기어갈 때: 고개는 들고 몸은 뒤로 물결침
      const up=Math.max(0,1-s/.36),u=Math.max(0,(s-.2)/.8),e=u*u/(u+.12)*1.12,wave=Math.sin(e*9-time)*1.02*Math.min(1,u*2.6)*(1-u*.2);
      const wx=wave,wy=1+5*Math.pow(up,1.5)-u*.65,wz=2.1+.9*up*up-6*e;
      const tip=Math.max(0,(s-.78)/.22),sway=Math.max(0,1-s/.32);
      let x=a.x+(wx-a.x)*w,y=a.y+(wy-a.y)*w,z=a.z+(wz-a.z)*w;
      y+=tip*tip*(f*1.6+(1-w)*(.12+b*.12));x+=tip*tip*Math.sin(b*3)*.25*(1-w)+sway*b*.1*(1-w);
      spine[i].set(x+(c.x-x)*q,y+(c.y*(1+b*.012)-y)*q,z+(c.z-z)*q);
    }
    const P=snake.g.attributes.position,N=snake.g.attributes.normal;
    for(let i=0;i<=sn;i++){const s=i/sn,o=spine[i];
      tv.subVectors(spine[Math.min(sn,i+1)],spine[Math.max(0,i-1)]).normalize();
      const v=Math.min(1,Math.pow(Math.abs(tv.y),1.4)*1.1)*(1-q);dv.set(0,1-v,-v).addScaledVector(tv,-(tv.y*(1-v)-tv.z*v)).normalize();sv.crossVectors(tv,dv);
      const R=(s<.3?.86+.16*s/.3:1.02)*Math.pow(Math.max(0,1-Math.pow(Math.max(0,(s-.45)/.55),1.7)),.8)*(1+q*.2)+.05;frames[i][0].copy(dv);frames[i][1].copy(sv);frames[i][2]=R;
      for(let j=0;j<=sr;j++){const h=j/sr*Math.PI*2,c=Math.cos(h),d=Math.sin(h),k=i*(sr+1)+j,nx=dv.x*c+sv.x*d,ny=dv.y*c+sv.y*d,nz=dv.z*c+sv.z*d;P.setXYZ(k,o.x+nx*R,o.y+ny*R,o.z+nz*R);N.setXYZ(k,nx,ny,nz)}}
    P.needsUpdate=N.needsUpdate=true;
    const h=spine[0];sHead.position.set(h.x,h.y+.75-q*.1,h.z+.15+q*.85);sHead.rotation.set(-.04+q*.16-f*.12,Math.sin(time*.5)*.1*w,0);
    const big=p.eye||1;sEyes.forEach(e=>{e.visible=!p.shut&&!p.smile;e.scale.set(.34*Math.max(1,big),.4*big,.2)});
    sLids.forEach(e=>{e.visible=!!(p.shut||p.smile);e.rotation.z=p.smile?.31:-Math.PI+.31;e.position.y=p.smile?-.05:.2});
    const lick=q>.5?0:Math.max(f>.1?1:0,b>.93?1:0);tongue.visible=lick>0;tongue.scale.set(1,1,1);
  }
  const eyes=[-1,1].map(k=>{const e=ball(black,k*1.18,6.66,2.77,.27,.32,.16);e.add(ball(white,-.25,.38,.8,.26,.24,.3));body.add(e);return e});
  const lids=[-1,1].map(k=>{const l=new T.Mesh(new T.TorusGeometry(.33,.075,10,20,Math.PI*.86),black);l.rotation.set(0,k*.36,-Math.PI+.22);l.position.set(k*1.2,6.8,2.86);body.add(l);return l});
  const wings=[-1,1].map(k=>{const g=new T.Group(),m=ball(navy,0,-1.35,0,.6,1.62,1.02),n=new T.Group();n.add(ball(navy,0,-.72,0,.56,1.02,.6));const w=new T.Group();w.add(ball(navy,0,-.8,0,.68,1.3,.68),ball(spot,0,-1.68,0,.66,.62,.66));const z=new T.Group();z.add(ball(navy,0,-.42,0,.52,.8,.52));const e=new T.Group();e.add(ball(navy,0,-.85,0,.72,1.25,.72),ball(milk,0,-1.62,0,.7,.68,.7));const u=new T.Group();u.add(ball(navy,0,-.42,0,.52,.74,.42));g.add(m,n,w,z,e,u);g.userData=[m,n,w,z,e,u];body.add(g);return g});
  const feet=[-1,1].map(k=>{const f=ball(gold,k*1.43,.42,.5,.95,.42,1.28);root.add(f);return f});

  // 종류별 자리: 눈[x,y,z,크기3,돌림], 감은눈[x,y,z,크기], 팔[x,y,z 서있을때와 앉을때], 앉은 높이와 눌림
  const SET={penguin:{size:1,eye:[1.18,6.66,2.77,.27,.32,.16,0],lid:[1.2,6.8,2.86,1],arm:[2.42,2.6,4.55,4.45,0,1],sit:-.42,sq:.83,sh:3.7},
    bunny:{size:.93,eye:[1.72,5.92,3.02,.52,.6,.24,.42],lid:[1.72,6.05,3.16,1.5],arm:[1.62,1.72,3.12,3.05,.25,.95],sit:-.42,sq:.93,sh:3},
    cow:{size:.86,eye:[1.2,7.5,3.03,.28,.41,.16,.3],lid:[1.25,7.5,3.09,1.15],arm:[1.5,1.8,4.35,4.25,.05,1],sit:-1,sq:.94,sh:3.2},
    ghost:{size:1.05,eye:[1.04,6.2,2.34,.47,.52,.2,.4,-.3],lid:[1.04,6.28,2.46,1.2],arm:[1.2,1.55,4.1,3.9,2.7,2.45],sit:0,sq:.84,sh:3.3},
    apricot:{size:1,eye:[1.55,6.12,2.98,.4,.47,.22,.42],lid:[1.55,6.2,3.06,1.35],arm:[1.95,2.15,3.75,3.6,.1,1],sit:-.4,sq:.9,sh:3.5},
    snake:{size:1,eye:[1,1,0,.1,.1,.1,0],lid:[1,1,0,1],arm:[1,1,1,1,0,0],sit:0,sq:1,sh:4.3},
    chick:{size:1.1,up:.36,eye:[.92,3.86,3.2,.29,.46,.17,.28,-.12],lid:[.92,3.92,3.28,.95],arm:[3.32,2.5,3.35,3.05,0,2.55],sit:0,sq:.94,sh:4}};
  // 앉은 모습: 얼굴과 머리는 그대로 두고, 목(n) 아래만 앉은 모양으로 바뀜. d는 앉을 때 낮아지는 높이로, 웅크린 그림의 키에 맞춤
  const SIT={penguin:{d:1.65,n:4.93,b:.5},bunny:{d:.75,n:3.7,b:.42},cow:{d:1.75,n:4.95,b:.95},ghost:{d:.3,n:4.6,b:0},apricot:{d:1.05,n:4.3,b:.55}},low={},morphs=[];
  for(const kind in SIT){const S=SIT[kind],k=(S.n-S.d)/(S.n-S.b),wide=1+.42*(1-k),Y=y=>y<S.n?S.n-(S.n-y)*k:y;low[kind]=[];
    for(const m of only[kind].children){const q=m.geometry?.attributes.position,c=m.geometry?.attributes.color;
      if(q&&c){let lo=9;for(let i=0;i<q.count;i++)lo=Math.min(lo,q.getY(i));const t=q.clone();
        if(lo<2)for(let i=0;i<q.count;i++){const y=q.getY(i),u=Math.min(1,Math.max(0,(S.n-y)/1.6)),w=1+(wide-1)*u;t.setXYZ(i,q.getX(i)*w,Y(y),q.getZ(i)*w)}
        m.geometry.morphAttributes.position=[t];m.material.morphTargets=true;m.updateMorphTargets();morphs.push(m)}
      else if(m.position.y<S.n-1.5&&m.position.z<-1)low[kind].push([m,m.position.y,Y(m.position.y)])}}
  /* 소품: 정해진 모양을 얹지 않고, 캐릭터마다 몸과 머리의 겉면을 따라 만들어 겹치거나 뜨지 않게 함.
     겉면 함수는 (각도 q, 높이 y, 앉은 정도 e) → [x,y,z]. 각도 0이 정면, 오른쪽이 + */
  const widthAt=(L,y)=>{if(y<=L[0].y)return L[0].x;for(let i=1;i<L.length;i++)if(L[i].y>=y){const a=L[i-1],b=L[i],t=(y-a.y)/((b.y-a.y)||1);return Math.max(0,a.x+(b.x-a.x)*t)}return 0};
  const PARTS={penguin:[PENG,PENG,1],bunny:[BBODY,BHEAD,.9],cow:[CBODY,CHEAD,1],ghost:[GHOST,GHOST,1],apricot:[MBODY,MHEAD,.88],chick:[PUFF,PUFF,1]};
  const skinAt=(kind,L,zs)=>(q,y,e=0)=>{
    let R=widthAt(L,y),Yy=y;if(kind==='ghost'){const d=Math.pow(Math.max(0,Math.cos(q+Math.PI*.77)),3)*Math.exp(-(((y-1.2)/1.15)**2))*Math.min(1,R/2);R+=2.75*d;Yy+=.35*d}
    let x=R*Math.sin(q),z=R*Math.cos(q)*zs;const S=SIT[kind];
    if(e&&S&&L[0].y<2){const k=(S.n-S.d)/(S.n-S.b),u=Math.min(1,Math.max(0,(S.n-Yy)/1.6)),w=1+.42*(1-k)*u*e;x*=w;z*=w;if(Yy<S.n)Yy+=(S.n-(S.n-Yy)*k-Yy)*e}
    return[x,Yy,z]};
  const hitS=(ox,oy,oz,dx,dy,dz)=>{const m=headMesh.matrixWorld.clone();headMesh.matrixWorld.identity();ray.set(new T.Vector3(ox,oy,oz),new T.Vector3(dx,dy,dz));const h=ray.intersectObject(headMesh)[0];headMesh.matrixWorld.copy(m);return h?h.point.toArray():null};
  const headAt=kind=>kind==='snake'?(q,y)=>hitS(Math.sin(q)*9,y,Math.cos(q)*9,-Math.sin(q),0,-Math.cos(q))||[0,y,0]:skinAt(kind,PARTS[kind][1],PARTS[kind][2]),bodyAt=kind=>skinAt(kind,PARTS[kind][0],1);
  // 정수리 쪽: 위에서 내려다본 자리(x,z) → 머리 위의 점
  const crownAt=kind=>{if(kind==='snake')return(x,z)=>hitS(x,9,z,0,-1,0)||[x,-1,z];const[,L,zs]=PARTS[kind];
    return(x,z)=>{const d=Math.hypot(x,z/zs);for(let i=L.length-1;i>0;i--)if(L[i-1].x>=d){const a=L[i],b=L[i-1],t=(d-a.x)/((b.x-a.x)||1);return[x,a.y+(b.y-a.y)*t,z]}return[x,L[0].y,z]}};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(n=>n/l)},sub=(a,b)=>a.map((n,i)=>n-b[i]),along=(a,n,d)=>a.map((v,i)=>v+n[i]*d);
  const outward=(f,q,y,e)=>unit(cross(sub(f(q+.02,y,e),f(q-.02,y,e)),sub(f(q,y+.05,e),f(q,y-.05,e))).map(v=>-v)).map((v,_,n)=>n[0]*Math.sin(q)+n[2]*Math.cos(q)<0?-v:v);
  const upward=(f,x,z)=>{const n=unit(cross(sub(f(x,z+.06),f(x,z-.06)),sub(f(x+.06,z),f(x-.06,z))));return n[1]<0?n.map(v=>-v):n};
  // 선을 따라가는 띠: rows는 [점, 바깥 방향, 두께, 너비]
  function band(rows,closed,K=12){
    const n=rows.length,pos=[],nor=[];
    rows.forEach(([c,N,a,b],i)=>{const g=unit(sub(rows[closed?(i+1)%n:Math.min(n-1,i+1)][0],rows[closed?(i-1+n)%n:Math.max(0,i-1)][0])),B=unit(cross(g,N)),M=unit(cross(B,g));
      for(let k=0;k<K;k++){const h=k/K*Math.PI*2,u=Math.cos(h),v=Math.sin(h);pos.push(...along(along(c,M,u*a),B,v*b));nor.push(...unit(along(M.map(m=>m*u*(b||.01)),B,v*(a||.01))))}});
    return[pos,nor]}
  function strip(n,closed,K=12){const ix=[];for(let i=0;i<(closed?n:n-1);i++)for(let k=0;k<K;k++){const a=i*K+k,b=i*K+(k+1)%K,c=((i+1)%n)*K+k,d=((i+1)%n)*K+(k+1)%K;ix.push(a,b,c,b,d,c)}return ix}
  function bandMesh(m,make,closed){ // make(e)는 서 있을 때(0)와 앉았을 때(1)의 rows
    const A=make(0),P=band(A,closed),Q=band(make(1),closed),g=new T.BufferGeometry(),o=new T.Mesh(g,m);
    g.setAttribute('position',new T.Float32BufferAttribute(P[0],3));g.setAttribute('normal',new T.Float32BufferAttribute(P[1],3));g.setIndex(strip(A.length,closed));o.frustumCulled=false;
    o.sit=e=>{for(const[at,a,b]of[[g.attributes.position,P[0],Q[0]],[g.attributes.normal,P[1],Q[1]]]){for(let i=0;i<a.length;i++)at.array[i]=a[i]+(b[i]-a[i])*e;at.needsUpdate=true}};return o}
  const place=(o,c,N)=>{o.position.set(...c);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...N));return o};
  const round=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*Math.PI*2)),steps=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  // 종류별 크기와 자리. 귀와 뿔을 피하도록 x,z로 옮기고 r로 반지름을 정함
  const HAT={beret:{penguin:[.3,.1,2.15,.95],bunny:[0,1.45,1.3,.62],cow:[0,.95,1.3,.62],ghost:[0,.75,1.05,.62],apricot:[.1,.35,1.6,.75],snake:[.15,-.1,1.5,.72],chick:[.25,.1,1.85,.85]},
    wool:{penguin:[0,0,2.5],bunny:[0,.1,2.95],cow:[0,.05,2.42],ghost:[0,.55,1.1],apricot:[0,.25,1.62],snake:[0,-.1,1.62],chick:[0,0,2.2]},
    crown:{penguin:[0,0,1],bunny:[0,1.2,.52],cow:[0,.1,.6],ghost:[0,.55,.5],apricot:[0,.2,.72],snake:[0,-.1,.66],chick:[0,0,.8]},
    ribbon:{penguin:[0,1.15,1],bunny:[0,1.35,.72],cow:[0,1.2,.76],ghost:[0,1.15,.62],apricot:[0,1.05,.82],snake:[0,.2,.72],chick:[0,1,.86]}};
  // 안경 [렌즈 x, y, 반지름, 얼굴에서 띄운 정도], 목도리 [앞 높이, 뒤로 가며 높아짐, 띄움, 두께, 너비, 끝자락 길이], 가방 [앞 가운데 높이, 기울기, 가방 크기]
  const LENS={penguin:[1.3,6.8,.68,.26],bunny:[1.74,5.98,.95,.34],cow:[1.24,7.66,.68,.26],ghost:[1.06,6.24,.74,.3],apricot:[1.62,6.24,.78,.32],snake:[1.4,.12,.62,.3],chick:[.94,3.92,.62,.27]},
    WRAP={penguin:[4.93,.1,.14,.36,.44,1.9],bunny:[2.92,.12,.14,.32,.36,1.35],cow:[4.22,.1,.24,.34,.38,1.5],ghost:[4.74,.35,.08,.3,.36,1.7],apricot:[3.5,.12,.22,.36,.38,1.6],chick:[2.42,1.75,.05,.26,.36,1.25]},
    SACK={penguin:[3.35,1.55,.9],bunny:[2.2,1.05,.6],cow:[2.85,1.2,.68],ghost:[2.85,-1.45,.86],apricot:[2.4,1.05,.78],chick:[2.3,1.5,.76]};
  function cap(kind,x0,z0,R,thick,m){
    const f=crownAt(kind),n=14,k=40,pos=[],ix=[],at=(d,h,t)=>{const x=x0+Math.sin(h)*d,z=z0+Math.cos(h)*d;return along(f(x,z),upward(f,x,z),t)};
    pos.push(...at(.001,0,thick(0,0)));
    for(let i=1;i<=n;i++)for(let j=0;j<k;j++){const u=Math.sin(i/n*Math.PI/2),h=j/k*Math.PI*2;pos.push(...at(u*R,h,i===n?-.12:thick(u,h)))}
    for(let j=0;j<k;j++)ix.push(0,1+j,1+(j+1)%k);for(let i=0;i<n-1;i++)for(let j=0;j<k;j++){const a=1+i*k+j,b=1+i*k+(j+1)%k;ix.push(a,a+k,b,b,a+k,b+k)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return[new T.Mesh(g,m),at]}
  const MAKE={
    beret(kind){const[x,z,R,h]=HAT.beret[kind],g=new T.Group(),t=(u,a)=>h*Math.sqrt(1-Math.pow(u,5))*(1+.22*u*Math.sin(a)),[m,at]=cap(kind,x,z,R,t,tint),f=crownAt(kind);
      g.add(m,place(ball(tint,0,0,0,.13*R/2,.38*R/2,.13*R/2),at(0,0,h+.12),upward(f,x,z)));return g},
    wool(kind){const[x,z,R]=HAT.wool[kind],g=new T.Group(),f=crownAt(kind),h=.24+R*.16,[m,at]=cap(kind,x,z,R,u=>.14+h*Math.pow(1-u*u,.7),tint),w=.14+R*.09;
      g.add(m,bandMesh(white,()=>round(64,a=>{const px=x+Math.sin(a)*R,pz=z+Math.cos(a)*R,N=upward(f,px,pz);return[along(f(px,pz),N,w*.35),N,w,w*1.1]}),true),ball(white,...at(0,0,h+.14+R*.2),R*.27,R*.27,R*.27));return g},
    crown(kind){const[x,z,k]=HAT.crown[kind],g=new T.Group(),f=crownAt(kind),N=upward(f,x,z),r0=1.62*k,o=new T.Group();
      const ring=new T.Mesh(new T.TorusGeometry(1.64,.12,14,56),tint);ring.rotation.x=Math.PI/2;ring.position.y=-.36;const w=new T.Mesh(new T.CylinderGeometry(1.75,1.62,.95,40,1,true),tint);w.position.y=.1;o.add(w,ring);
      for(let i=0;i<7;i++){const a=i/7*Math.PI*2,c=new T.Mesh(new T.ConeGeometry(.74,1.15,3),tint);c.scale.set(1,1,.45);c.position.set(Math.sin(a)*1.68,.98,Math.cos(a)*1.68);c.rotation.y=a;o.add(c,ball(white,Math.sin(a)*1.68,1.6,Math.cos(a)*1.68,.17,.17,.17))}
      // 테두리에서 가장 낮은 머리 면에 맞춰 앉힘
      let low=9;const c=f(x,z);for(let i=0;i<16;i++){const a=i*Math.PI/8,q=f(x+Math.sin(a)*r0,z+Math.cos(a)*r0*N[1]);low=Math.min(low,sub(q,c).reduce((t,v,i)=>t+v*N[i],0))}
      place(o,along(c,N,low+.4*k),N).scale.setScalar(k);g.add(o);return g},
    ribbon(kind){const[x,z,k]=HAT.ribbon[kind],g=new T.Group(),f=crownAt(kind),N=upward(f,x,z),o=new T.Group(),c=f(x,z);
      for(const q of[-1,1]){const l=new T.Mesh(new T.ConeGeometry(.95,1.75,28),tint);l.scale.z=.5;l.position.x=q*.95;l.rotation.z=q*Math.PI/2;o.add(l,ball(tint,q*1.72,0,0,.42,.93,.45))}o.add(ball(tint,0,0,.05,.46,.46,.46));
      // 고리의 아래쪽이 머리에 묻히지 않을 만큼 띄움
      const e=f(x+1.72*k,z),drop=-sub(e,c).reduce((t,v,i)=>t+v*N[i],0);place(o,along(c,N,Math.max(.3*k,.78*k-Math.max(0,drop))),N).scale.setScalar(k);g.add(o);return g},
    glass(kind){const[x,y,R,off]=LENS[kind],g=new T.Group(),f=headAt(kind);let q=.4;for(let i=0;i<14;i++)q+=(x-f(q,y)[0])/3.2;
      const thin=R*.13,far=1.72,edge={};
      for(const k of[-1,1]){const a=k*q,N=outward(f,a,y,0),c=along(f(a,y),N,off),o=new T.Group(),t=new T.Mesh(new T.TorusGeometry(R,thin,14,48),tint),l=new T.Mesh(new T.CircleGeometry(R,36),glass);
        o.add(t,l);o.position.set(...c);o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...N));o.updateMatrix();g.add(o);
        const pt=(u,v)=>new T.Vector3(u,v,0).applyMatrix4(o.matrix).toArray();
        // 렌즈가 놓인 면에서 바깥쪽 끝과 안쪽 끝
        const side=[...Array(48)].map((_,i)=>pt(Math.cos(i*Math.PI/24)*R,Math.sin(i*Math.PI/24)*R)).filter(p=>p[1]>c[1]&&p[1]<c[1]+R*.45);side.sort((m,n)=>(m[0]-n[0])*k);edge[k]=side[0];const out=side[side.length-1],qo=Math.atan2(out[0]*k,out[2]);
        g.add(bandMesh(tint,()=>steps(22,t=>{const h=qo+(far-qo)*t,Y=out[1]+t*.22,n=outward(f,k*h,Y,0),s=along(f(k*h,Y),n,thin*.9),b=Math.max(0,1-t*5);return[s.map((v,i)=>v+(out[i]-v)*b*b*(3-2*b)),n,thin*(t>.97?.4:.9),thin*(t>.97?.4:.9)]}),false))}
      const A=edge[-1],B=edge[1],m=along(f(0,A[1]),outward(f,0,A[1],0),thin*1.3);m[2]=Math.max(m[2],A[2]);g.add(bandMesh(tint,()=>steps(12,t=>{const b=4*t*(1-t);return[[A[0]+(B[0]-A[0])*t,A[1]+b*.08,A[2]+(m[2]-A[2])*Math.min(1,b*1.2)],[0,0,1],thin*.9,thin*.9]}),false));return g},
    scarf(kind){const[y0,rise,off,a,b,len]=WRAP[kind],g=new T.Group(),f=bodyAt(kind),H=q=>y0+rise*(1-Math.cos(q))/2,qk=.36;
      const knot=ball(tint,0,0,0,.42,.42,.3),sp=(q,y,e,d)=>{const N=outward(f,q,y,e);return[along(f(q,y,e),N,d),N]};
      const tail=bandMesh(tint,e=>steps(16,t=>{const[c,N]=sp(qk+t*.05,H(qk)-t*len*(1-e*.25),e,.13+(1-t)*off*.8);return[c,N,t>.98?.02:.13,(b*.95+t*.14)*(t>.98?.96:1)]}),false);
      g.add(bandMesh(tint,e=>round(72,q=>{const[c,N]=sp(q,H(q),e,off);return[c,N,a,b]}),true),tail,knot);
      const K=[0,1].map(e=>sp(qk,H(qk)-.1,e,off+a*.75)[0]);g.sit=e=>knot.position.set(...K[0].map((v,i)=>v+(K[1][i]-v)*e));knot.scale.set(b*1.25,b*1.15,a);return g},
    bag(kind){const[y0,A,k]=SACK[kind],g=new T.Group(),f=bodyAt(kind),w=.1+k*.04,H=q=>y0+A*Math.sin(q),box=new T.Group(),c=new T.Mesh(new T.CylinderGeometry(.95,.95,.62,36),tint);c.rotation.x=Math.PI/2;c.scale.y=1;
      box.add(c,ball(tint,0,0,.3,.93,.93,.12),ball(white,0,0,.42,.18,.18,.1));box.scale.setScalar(k);
      g.add(bandMesh(tint,e=>round(110,q=>{const y=H(q),N=outward(f,q,y,e);return[along(f(q,y,e),N,w*.35),N,w,w*1.25]}),true),box);
      // 앉으면 발과 팔에 닿지 않게 옆구리 쪽으로 밀리고, 바닥 아래로 내려가지 않음
      const spot=[0,1].map(e=>{const q=(e?-1.72:-.86)*Math.sign(A),y=H(q),floor=(e?SIT[kind]?.d||0:0)+k+.08;let p=f(q,y,e),Y=y;for(let i=0;i<40&&p[1]<floor;i++){Y+=.08;p=f(q,Y,e)}const N=outward(f,q,Y,e);return[along(p,N,.3*k+.06),q,Math.asin(Math.max(-.5,Math.min(.5,N[1])))]});
      box.rotation.order='YXZ';g.sit=e=>{const[a,b]=spot,m=(u,v)=>u+(v-u)*e;box.position.set(m(a[0][0],b[0][0]),m(a[0][1],b[0][1]),m(a[0][2],b[0][2]));const push=1+.12*e*(1-e)*4;box.position.x*=push;box.position.z*=push;box.rotation.set(-m(a[2],b[2]),m(a[1],b[1]),0)};return g}};
  // 뱀의 목도리와 가방은 움직이는 등뼈를 따라감. 똬리를 틀면 앞에 보이는 몸으로 옮겨 맴
  const snakeAt=(t,h,d)=>{const i=Math.max(0,Math.min(sn-1.001,t)),a=Math.floor(i),u=i-a,mixv=(p,q)=>[p.x+(q.x-p.x)*u,p.y+(q.y-p.y)*u,p.z+(q.z-p.z)*u],o=mixv(spine[a],spine[a+1]),D=mixv(frames[a][0],frames[a+1][0]),S=mixv(frames[a][1],frames[a+1][1]),R=frames[a][2]+(frames[a+1][2]-frames[a][2])*u,N=unit(D.map((v,i)=>v*-Math.cos(h)+S[i]*Math.sin(h)));return[along(o,N,R+d),N]};
  function snakeItem(item){
    const g=new T.Group(),sc=item==='scarf',n=48,geo=new T.BufferGeometry(),loop=new T.Mesh(geo,tint),K=12;geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(n*K*3),3));geo.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(n*K*3),3));geo.setIndex(strip(n,true));loop.frustumCulled=false;
    const tg=new T.BufferGeometry(),m=13,tail=new T.Mesh(tg,tint);tg.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(m*K*3),3));tg.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(m*K*3),3));tg.setIndex(strip(m,false));tail.frustumCulled=false;
    const knot=ball(tint,0,0,0,.36,.34,.28),box=new T.Group(),c=new T.Mesh(new T.CylinderGeometry(.5,.5,.36,32),tint);c.rotation.x=Math.PI/2;box.add(c,ball(tint,0,0,.17,.49,.49,.08),ball(white,0,0,.25,.1,.1,.06));
    g.add(loop,...(sc?[tail,knot]:[box]));const fill=(G,P)=>{G.attributes.position.array.set(P[0]);G.attributes.normal.array.set(P[1]);G.attributes.position.needsUpdate=G.attributes.normal.needsUpdate=true};
    g.follow=q=>{
      // 똬리에서 정면 위쪽에 보이는 마디
      let best=0,bz=-9;for(let i=12;i<sn*.7;i++){const o=snake.coil[i];if(o.y>1.9&&o.z-Math.abs(o.x)*.4>bz){bz=o.z-Math.abs(o.x)*.4;best=i}}
      const t0=(sc?5.5:9.5)+(best-(sc?5.5:9.5))*q,lean=(sc?0:3.2)*(1-q);
      fill(geo,band(round(n,h=>{const[p,N]=snakeAt(t0-lean*Math.sin(h),h,sc?.1:.03);return sc?[p,N,.27,.36]:[p,N,.1,.13]}),true));
      // 바깥에서 가장 앞(+z)으로 나온 자리에 매듭을 둠
      let F=null;for(let i=0;i<40;i++){const h=i*Math.PI/20,v=snakeAt(t0-lean*Math.sin(h),h,sc?.3:.2);const w=v[0][2]-(sc?0:v[0][1]*.5*(1-q))+(sc?0:-v[0][0]*.3*(1-q));if(!F||w>F[0])F=[w,...v]}
      const[,p,N]=F;if(sc){knot.position.set(...p);fill(tg,band(steps(m-1,t=>[[p[0]+.12*t,p[1]-t*(1.45-q*.35),p[2]+.02+t*(.1+q*.25)+Math.sin(t*Math.PI)*.06],[0,.12,1],t>.98?.02:.11,.3+t*.1]),false))}
      else{box.position.set(p[0],p[1]-.28,p[2]+.1+q*.12);box.rotation.set(0,Math.atan2(N[0],N[2])*.6,0)}};
    return g}
  const worn={};let wearing=null;
  function wear(kind,item){
    const id=kind+item;if(wearing)wearing.visible=false;wearing=null;if(item==='none'||!MAKE[item])return;
    if(!worn[id]){const snakeBody=kind==='snake'&&(item==='scarf'||item==='bag'),g=worn[id]=snakeBody?snakeItem(item):MAKE[item](kind);(kind==='snake'?snakeBody?only.snake:sHead:body).add(g)}
    wearing=worn[id];wearing.visible=true;wearing.last=-1}
  // 앉지 않는 종류의 몸도 같은 재질을 쓰므로 모양 변화 자리만 만들어 둠
  only.chick.children.forEach(m=>{const q=m.geometry?.attributes.color&&m.geometry.attributes.position;if(q){m.geometry.morphAttributes.position=[q.clone()];m.updateMorphTargets()}});
  const down=new T.Vector3(0,-1,0),v=new T.Vector3(),mix=(a,b,t)=>a+(b-a)*t;
  let lastSkin='';
  // p: yaw 방향, pitch 젖히기, roll 뒤뚱, hop 높이, step 걸음(-1~1), walk 0~1, crouch 0~1, flap 0~1, breath, shut 눈감기
  return function(cv,c,p,elev,dim){
    const kind=SET[c.kind]?c.kind:'penguin',S=SET[kind],bun=kind==='bunny',cow=kind==='cow',ghost=kind==='ghost',apricot=kind==='apricot',serp=kind==='snake',chick=kind==='chick',look=[kind,c.skin,c.spot,c.spots,c.lop].join();
    if(lastSkin!==look){lastSkin=look;const k=col(c.skin);navy.color.copy(k);bodyBack.color.copy(k);
      for(const n in only)only[n].visible=n===kind;
      if(serp){if(!scale.map)scale.needsUpdate=true;scale.map=scaleMap(c.skin)}else if(ghost){mist.color.copy(k);mist2.color.copy(k)}else if(cow){spot.color.copy(col(c.spot));if(!cowSkin.map)cowSkin.needsUpdate=true;cowSkin.map=cowMap(c)}else{if(!bodyFront.map)bodyFront.needsUpdate=true;bodyFront.map=skinMap(c.skin,kind)}
      wings.forEach(g=>g.userData.forEach((m,i)=>m.visible=i===(chick?5:serp?9:apricot?4:ghost?3:cow?2:bun?1:0)));
      feet.forEach(f=>{f.material=bun||chick?navy:apricot?milk:gold;f.visible=!cow&&!ghost&&!serp});legs.forEach(f=>f.visible=cow);ears.forEach(g=>{g.children[0].visible=!c.lop;g.children[1].visible=!!c.lop});root.scale.setScalar(S.size);
      eyes.forEach((e,i)=>{const k=i?1:-1,a=S.eye;e.position.set(k*a[0],a[1],a[2]);e.scale.set(a[3],a[4],a[5]);e.rotation.set(a[7]||0,k*a[6],0)});
      lids.forEach((l,i)=>{const k=i?1:-1,a=S.lid;l.position.set(k*a[0],a[1],a[2]);l.scale.setScalar(a[3])});}
    hair.visible=curl.visible=tuft.visible=!['beret','wool','crown','ribbon'].includes(c.item);
    tint.color.copy(col(c.tint));if(worn.now!==kind+c.item){worn.now=kind+c.item;wear(kind,c.item)}
    const q=p.crouch,b=p.breath;
    root.rotation.set(0,p.yaw,0);const lift=Math.min(p.hop,kind==='penguin'&&['wool','crown','beret','ribbon'].includes(c.item)?.95:1.7)+(ghost?(1-q)*(.75+b*.2):0);root.position.y=lift;
    body.position.set(0,mix(S.up||0,-(SIT[kind]?.d||0),q),0);
    body.rotation.set(p.pitch+q*.03+(ghost?p.walk*.13:0),0,ghost||serp?p.roll*.45*(1-p.walk):p.roll);
    body.scale.set(1,1+b*(.008+q*.008),1);
    for(const m of morphs)m.morphTargetInfluences[0]=q;
    for(const[m,y,z]of low[kind]||[])m.position.y=mix(y,z,q);
    wings.forEach((g,i)=>{const k=i?1:-1;
const A=S.arm;g.position.set(k*mix(A[0],A[1],q),mix(A[2],A[3],q),mix(A[4],A[5],q));
      const up=p.flap;v.set(k*mix(mix(.78,1.05,up),-.72,q),mix(mix(-1,.35,up),-.48,q),mix(-.12+p.step*k*.22*p.walk,1,q)).normalize();
      if(ghost)v.set(k*mix(mix(-.4,1,up),-.75,q),mix(mix(-.85,.5,up),-.45,q),mix(.38-p.walk*.25,.75,q)).normalize();
      if(chick)v.set(k*mix(mix(.55,1,up),-1,q),mix(mix(-.8,.55,up),-.5,q),mix(-.1+p.step*k*.15*p.walk,.55,q)).normalize();
      g.scale.set(1,chick?1+q*.85+up*.5:ghost?1+q*.65+up*.25:1,1);g.quaternion.setFromUnitVectors(down,v)});
    if(ghost){mouth.visible=q<.5;mouth.scale.set(1+p.flap*.35,1+p.flap*.7+b*.05,1);catEars.forEach((g,i)=>{const k=i?1:-1;g.rotation.set(q*.35,0,k*(-.05+p.flap*.12-b*.02-q*.75))})}
    ears.forEach((g,i)=>{const k=i?1:-1;c.lop?g.rotation.set(q*.04,0,k*(p.flap*.2+p.hop*.16+b*.012-q*.04)):g.rotation.set(-p.step*.05*p.walk*k+q*.06-p.hop*.08,0,-k*(.05+p.flap*.3+p.hop*.05+b*.012-q*.1))});
    if(serp)slither(p);
    if(wearing?.follow)wearing.follow(q);else if(wearing&&Math.abs(wearing.last-q)>.002){wearing.last=q;wearing.sit?.(q);wearing.children.forEach(o=>o.sit?.(q))}
    if(apricot)moonEars.forEach((g,i)=>{const k=i?1:-1;g.rotation.set(q*.25,0,k*(p.flap*.22*Math.sin(p.flap*9)-q*.22-b*.012))});
    if(cow){smile.visible=!p.sad&&(q<.5||!!p.rest);sad.visible=!smile.visible;
      cowEars.forEach((g,i)=>{const k=i?1:-1;g.rotation.set(0,0,k*(-.1+p.flap*.45+p.hop*.08+b*.02-q*.32+p.step*k*.05*p.walk))});
      tail2.rotation.set(0,.75+b*.12+p.step*.25*p.walk,-.1+p.flap*.5+b*.05);
      legs.forEach((g,i)=>{const k=i?1:-1,s=p.step*k*p.walk;g.position.set(k*mix(1.06,1.12,q),mix(1.5+Math.max(0,p.lift*k)*.35*p.walk,.96,q),mix(0,1.1,q));g.rotation.set(mix(-s*.5,-1.42,q),k*q*.1,0)})}
    feet.forEach((f,i)=>{const k=i?1:-1,s=p.step*k*p.walk;
      const z=bun?.68:apricot?.94:chick?.74:1;f.position.set(k*mix(1.43,1.6,q)*z,mix(.42+Math.max(0,p.lift*k)*.55*p.walk,.98,q),mix(.5+s*.95+(chick?.9:0),chick?4.1:2.65,q)*z);
      f.rotation.set(mix(-s*.25,-1.02,q),k*mix(.12,.22,q),0);f.scale.set(.95*z,mix(.42,.55,q)*(bun?.95:1),mix(1.28,1.18,q)*z)});
    // 눈: eye는 크기(놀라면 크게, 뾰로통하면 가늘게), smile은 웃는 눈
    const big=p.eye||1;eyes.forEach(e=>{e.visible=!p.shut&&!p.smile&&!serp;e.scale.set(S.eye[3]*Math.max(1,big),S.eye[4]*big,S.eye[5])});
    lids.forEach(e=>{e.visible=!!(p.shut||p.smile)&&!serp;e.rotation.z=p.smile?.22:-Math.PI+.22;e.position.y=S.lid[1]-(p.smile?.3*S.lid[3]:0)});
    hemi.intensity=dim?.34:.62;key.intensity=dim?.34:.72;hemi.color.set(dim?0xa9b8e6:0xffffff);
    cam.position.set(0,Math.sin(elev)*60,Math.cos(elev)*60);cam.lookAt(0,0,0);
    rn.render(scene,cam);
    const g=cv.getContext('2d'),w=cv.width,h=cv.height,u=w/12,y=h-2.9*u;
    g.clearRect(0,0,w,h);g.save();g.translate(w/2,y);g.scale(1,Math.max(.2,Math.sin(elev)*1.02));
    const r=S.sh*u*(1-Math.min(.35,lift*.12)),s=g.createRadialGradient(0,0,r*.3,0,0,r);s.addColorStop(0,'rgba(20,22,30,.34)');s.addColorStop(1,'rgba(20,22,30,0)');g.fillStyle=s;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.restore();
    g.imageSmoothingQuality='high';g.drawImage(rn.domElement,0,0,w,h);
  };
};
