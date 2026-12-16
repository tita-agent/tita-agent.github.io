import * as T from './three.js';
const V = (x,y,z) => new T.Vector3(x,y,z);
const tau = Math.PI * 2;

// Repeatable terrain for every viewpoint and for the offline video.
function randomStream(n) {
  return () => ((n = Math.imul(n,1664525) + 1013904223 | 0) >>> 0) / 4294967296;
}
export function mountains(scene) {
  const rand = randomStream(581);
  const sky = new T.Mesh(new T.SphereGeometry(142,48,22), new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false,
    vertexShader: `varying vec3 d;
      void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `varying vec3 d;
      void main(){
        vec3 n = normalize(d);
        float h = smoothstep(-0.17, 0.34, n.y);
        vec3 color = mix(vec3(0.88,0.95,1.0), vec3(0.05,0.378,0.87), h);
        float sun = pow(max(0., dot(n, normalize(vec3(-0.85,0.34,0.45)))),32.);
        gl_FragColor = vec4(color + sun * vec3(0.43,0.36,0.26), 1.);
        #include <colorspace_fragment>
      }`
  }));
  scene.add(sky);
  const positions = [], colors = [];
  function tri(a,b,c,color) {
    positions.push(...a.toArray(), ...b.toArray(), ...c.toArray());
    for (let k=0;k<3;k++) colors.push(color.r,color.g,color.b);
  }
  const snow = new T.Color(0xf9fcff), shade = new T.Color(0x87a9d3), stone = new T.Color(0x587ca6);
  for(let layer=0; layer<2; layer++) {
    const radius = layer ? 48 : 77, count=264, rows=[];
    const peaks = Array.from({length:24},()=>rand()*.109+.051);
    for(let i=0;i<count;i++) {
      const a = i*tau/count, f = i/11, ix=Math.floor(f);
      const peak = Math.max(peaks[ix] - (f-ix)*.21, peaks[(ix+1)%24] - (1-f+ix)*.21);
      const elevation = peak - (layer ? .119 : .048) + .025*Math.sin(6*a) + .023*rand();
      const row = [];
      for(let j=0;j<=8;j++){
        const t = j/8;
        const theta = a + (rand()-.5)*.016 + t*.035*Math.sin(11*a);
        const r = radius * (1 - t*.3 + rand()*.035 + .035*Math.sin(27*a));
        row.push(V(r*Math.cos(theta),radius*(elevation*(1-t)-.253*t+rand()*.017),r*Math.sin(theta)));
      }
      rows.push(row);
    }
    function facet(a,b,c,j) {
      const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      if(n.y<0) n.negate();
      const light = Math.min(1,Math.max(0,.36 + n.dot(V(.45,.38,.64))));
      const rocky = (n.y<.42 && j>0 && rand()>.22);
      const paint = (rocky?stone:shade).clone().lerp(snow, light*(rocky?.38:.99));
      paint.lerp(shade,.065*j);
      tri(a,b,c,paint);
    }
    for(let i=0;i<count;i++) {
      const a=rows[i], b=rows[(i+1)%count];
      for(let j=0;j<8;j++) {
        facet(a[j],b[j],a[j+1],j);
        facet(a[j+1],b[j],b[j+1],j);
      }
    }
  }

  // Snow-covered firs share one mesh, including their soft blue shadows.
  for(let i=0;i<505;i++) {
    const a=rand()*tau;
    const r=21+rand()*20+4*Math.sin(7*a);
    const x=r*Math.cos(a), z=r*Math.sin(a);
    const y=height(x,z)-.12;
    const h=(1.02+rand()**2*3.3)*(.87+.25*Math.cos(13*a));
    const dark = new T.Color(0x124460).lerp(shade,rand()*.26);
    for(let j=0;j<4;j++) {
      const w = h*(.196-.032*j);
      const rootY = y+h*(.06+.193*j);
      const top = V(x,rootY+h*(.46-.026*j),z);
      for(let k=0;k<6;k++) {
        const p = u => V(x+w*Math.cos(u),rootY+h*.026*rand(),z+w*Math.sin(u));
        const t=k*tau/6+i;
        const l=p(t), m=p(t+tau/6);
        const col=dark.clone().lerp(shade, Math.max(0, Math.cos(t))*.23);
        tri(l,m,top,col);
        const left=l.clone().lerp(top,.21+rand()*.12);
        const right=m.clone().lerp(top,.21+rand()*.12);
        left.x+=(l.x-x)*.10; left.z+=(l.z-z)*.10;
        right.x+=(m.x-x)*.10; right.z+=(m.z-z)*.10;
        tri(left,right,top,shade.clone().lerp(snow,.37+.32*Math.cos(t)));
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
}

function height(x,z) {
  const r=Math.max(0, Math.hypot(x,z)-10);
  return -.162*r + Math.min(r/4,1)*(.57*Math.sin(.35*x+.2*z)+.25*Math.cos(.7*z));
}
function texture(draw, size=512) {
  const c=document.createElement('canvas');
  c.width=c.height=size;
  draw(c.getContext('2d'),size);
  const map = new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}
export function piste(scene) {
  const rand=randomStream(139);
  const corduroy=texture((ctx,n)=>{
    ctx.fillStyle='#f1f7ff';
    ctx.fillRect(0,0,n,n);
    for(let i=0;i<n;i+=8) {
      ctx.fillStyle='#e6effb';
      ctx.fillRect(0,i,n,2);
      ctx.fillStyle='#fcfdff';
      ctx.fillRect(0,i+6,n,1);
    }
    for(let i=0;i<15500;i++) {
      ctx.fillStyle=rand()>.45?'#acc2e328':'#ffffffb0';
      ctx.fillRect(rand()*n,rand()*n,rand()*5,rand()*1.7);
    }
    for(let i=0;i<115;i++) {
      ctx.fillStyle='#b4cce540';
      ctx.fillRect(rand()*n,rand()*n,rand()*33,1+rand()*2);
    }
  });
  corduroy.wrapS=corduroy.wrapT=T.RepeatWrapping;
  corduroy.repeat.set(56,56);
  corduroy.anisotropy=4;
  const snow=new T.PlaneGeometry(120,120,120,120);
  snow.rotateX(-Math.PI/2);
  const pos=snow.attributes.position;
  for(let i=0;i<pos.count;i++) pos.setY(i,height(pos.getX(i),pos.getZ(i)));
  snow.computeVertexNormals();
  const ground=new T.Mesh(snow,new T.MeshLambertMaterial({ map:corduroy, color:0xf2f8ff }));
  ground.receiveShadow=true;
  scene.add(ground);

  const blob=texture((ctx,n)=>{
    const gradient=ctx.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);
    gradient.addColorStop(0,'#19345eaa'); gradient.addColorStop(.6,'#32527b70'); gradient.addColorStop(1,'#5375ad00');
    ctx.fillStyle=gradient; ctx.fillRect(0,0,n,n);
  },128);
  const soft=new T.Mesh(new T.PlaneGeometry(2.05,.55),new T.MeshBasicMaterial({
    map:blob, transparent:true, depthWrite:false, opacity:.85
  }));
  soft.rotation.x=-Math.PI/2;
  scene.add(soft);
  return soft;
}
