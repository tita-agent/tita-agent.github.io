import * as T from './three.js';
import { rider, angle, blend } from './rider.js';
import { mountains, piste } from './snow.js';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
const count=320;
const length=16;

// Integrate the changing tangent of one turn. The rail travels along the arc;
// yaw follows the tangent instead of the tail pivoting around the front foot.
function path() {
  const yaw=[0], points=[V()];
  for(let i=1;i<=count;i++) yaw.push(yaw[i-1]+Math.sin(angle((i-.5)/count)*Math.PI/180));
  const headings=yaw.map(y=>(y/yaw[count]-.5)*1.89);
  for(let i=1;i<=count;i++) {
    const a=(headings[i-1]+headings[i])/2;
    points.push(points[i-1].clone().addScaledVector(V(Math.cos(a),0,-Math.sin(a)),length/count));
  }
  const origin=points[count].clone().multiplyScalar(.5);
  origin.z+=2.01;
  points.forEach(p=>p.sub(origin));
  return t=>{
    const i=Math.floor(clamp(t*count,0,count-1)), f=t*count-i;
    const p=points[i].clone().lerp(points[i+1],f);
    const yaw=headings[i]+(headings[i+1]-headings[i])*clamp(f,0,1);
    const edge=angle(clamp(t,0,1))*Math.PI/180;
    const shift=-.131*Math.cos(edge);
    p.x+=shift*Math.sin(yaw);
    p.z+=shift*Math.cos(yaw);
    return {p,yaw,shift};
  };
}

function line(parent, route, width, offset, color, opacity, dotted=false) {
  const vertices=[], indices=[];
  for(let i=0;i<=count;i++) {
    const {p,yaw}=route(i/count);
    for (const w of [offset-width/2,offset+width/2]) {
      vertices.push(p.x+w*Math.sin(yaw),dotted ? .005 : .004,p.z+w*Math.cos(yaw));
    }
    const j=i*2;
    if(i<count && (!dotted || i%9<5)) indices.push(j,j+1,j+2,j+1,j+3,j+2);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity,depthWrite:false}));
  parent.add(mesh);
  return mesh;
}

function flurries(parent) {
  const g=new T.BufferGeometry();
  const pos=new T.Float32BufferAttribute(new Float32Array(9*135),3);
  g.setAttribute('position',pos);
  const flakes = new T.Mesh(g,new T.MeshBasicMaterial({
    color:0xffffff,side:T.DoubleSide,transparent:true,opacity:.9,depthWrite:false
  }));
  flakes.frustumCulled=false;
  parent.add(flakes);
  return (t,k)=>{
    for(let i=0;i<135;i++) {
      const f=(i*.618+t*24)%1;
      const weight=Math.abs(Math.sin(i*64));
      const x=-.29-f*(.6+weight*.84), y=.008+4*f*(1-f)*weight**3*.115*k;
      const z=-.139-f*(.14+.26*Math.cos(i*23))*k;
      const s=(1-f)*(.005+.01*weight)*k;
      pos.setXYZ(i*3,x-s,y,z);
      pos.setXYZ(i*3+1,x+s,y+s,z);
      pos.setXYZ(i*3+2,x+s*.7,y-s,z+s);
    }
    pos.needsUpdate=true;
  };
}

export async function createScene(canvas) {
  const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(33,2,.035,175);
  scene.fog=new T.FogExp2(0xd4e7ff,.012);
  const {root,pose}=await rider();
  scene.add(root);
  mountains(scene);
  const soft=piste(scene);
  const spray=flurries(root);
  const route=path(), trace=new T.Group();
  scene.add(trace);
  const furrow=line(trace,route,.038,0,0x4c71a0,.82);
  const rim=line(trace,route,.021,.032,0xffffff,.92);
  const projected=line(trace,route,.033,0,0x205df9,.67,true);
  const full=line(trace,route,.125,0,0x2458ff,1);
  const sideLight=new T.HemisphereLight(0xdaedff,0xb7cffb,1.86);
  const sun=new T.DirectionalLight(0xfff6e6,2.13);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-2.2,right:2.2,top:2.2,bottom:-2.2,near:.1,far:19});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.0003;
  sun.shadow.normalBias=.009;
  sun.shadow.radius=2;
  scene.add(sideLight,sun,sun.target);
  const presets={ follow:[.47,.145], heel:[2.73,.311], nose:[Math.PI/2,.118], above:[0,1.569] };
  let orbit=0, tilt=0, zoom=1, view='follow', sign=1;
  function resize(w,h,ratio) {
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(ratio);
    renderer.setSize(w,h,false);
  }
  function draw(t) {
    const {p,yaw,shift:rail}=route(t);
    const {hipZ,angle:a}=pose(t);
    const bearing=yaw*sign;
    p.x*=sign;
    root.position.set(p.x-rail*Math.sin(bearing),0,p.z-rail*Math.cos(bearing));
    root.rotation.y=bearing;
    root.scale.x=trace.scale.x=sign;
    soft.position.copy(root.position);
    soft.position.y=.002;
    soft.rotation.order='YXZ';
    soft.rotation.y=bearing;
    soft.position.x+=rail*Math.sin(bearing);
    soft.position.z+=rail*Math.cos(bearing);
    spray(t,clamp(a/.52,0,1));
    const start=Math.round(count*t);
    const overhead=view==='above';
    // Show the incision in the snow only while the heels are engaged.
    for (const l of [furrow,rim]) l.geometry.setDrawRange(51*6,Math.max(0,Math.min(298,start)-51)*6);
    full.geometry.setDrawRange(0,start*6);
    full.visible=overhead;
    projected.geometry.setDrawRange(Math.floor(start/9)*30+Math.min(start%9,5)*6,Infinity);
    const dir=V(-4.4,7.6,3.45);
    sun.target.position.copy(root.position);
    sun.position.copy(root.position).add(dir);

    const [az,el]=presets[view];
    const h=clamp(tilt+el,.032,Math.PI/2-.001);
    const rot=orbit+(overhead ? 0 : az*sign+bearing);
    let aim, distance;
    if (overhead) {
      aim=V(0,0,-.05);
      distance=Math.max(16.2,30.5/camera.aspect);
    } else {
      aim=V(.03*sign, .827-.154*Math.max(0,a), hipZ*.59).applyAxisAngle(V(0,1,0),bearing).add(root.position);
      distance=4.04*Math.max(1,1.01/camera.aspect);
    }
    const d=distance*zoom;
    camera.position.copy(aim).add(V(d*Math.cos(h)*Math.sin(rot),d*Math.sin(h),d*Math.cos(h)*Math.cos(rot)));
    camera.lookAt(aim);
    renderer.render(scene,camera);
  }
  return {
    draw,resize,
    setFoot(value){sign=value;},
    setCamera(name){view=name;orbit=tilt=0;zoom=1;},
    rotate(dx,dy){orbit-=dx; tilt=clamp(tilt+dy,.032-presets[view][1],1.568-presets[view][1]);},
    zoom(factor){zoom=clamp(zoom*factor,.6,1.6);}
  };
}
