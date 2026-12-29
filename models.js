import Module from './assets/manifold.js';

export const templates = [
  ['nameplate','Nameplate','Desk nameplate',349,'Milo','Tangerine','Vanilla','Star'],
  ['plate','Number plate','Indian number plate keychain',null,'MH 12 AB 1234','Vanilla','Ink','None'],
  ['plane','Airplane','Mini airplane',null,'Arya','Ocean','Vanilla','Star'],
  ['planter','Planter','Mini planter',449,'Grow','Sage','Vanilla','Flower'],
  ['keychain','Keychain','Name keychain',149,'Luna','Lilac','Vanilla','Heart'],
  ['car','Car','Mini car',null,'Aarav','Tangerine','Vanilla','Bolt'],
  ['cricket','Cricket bat','Cricket bat keychain',null,'Virat','Honey','Ink','None'],
  ['bank','Piggy bank','Piggy bank',499,'Oink','Rose','Vanilla','None'],
  ['rocket','Rocket','Mini rocket',null,'Tara','Sage','Vanilla','Star'],
  ['lamp','Lamp','Night light',799,'Ava','Ocean','Vanilla','Moon'],
  ['trophy','Trophy','Mini trophy',549,'Winner','Honey','Ink','Star'],
  ['wedding','Keepsake','Heart keepsake',599,'A + M','Rose','Vanilla','Heart']
].map(([id,label,name,price,text,base,ink,icon])=>({
  id,label,name,price,max:id==='plate'?15:['bank','planter','trophy','keychain','cricket','car','plane','rocket'].includes(id)?10:12,
  defaults:{id,text,base,ink,icon,font:id==='plate'?'Modern':'Round'}
}));
export const isFlat=id=>['keychain','plate','cricket'].includes(id);
export const palette = {
  Vanilla:'#fff8e9',Ink:'#303137',Tangerine:'#ff6a30',Honey:'#ffcb52',
  Rose:'#f6a6b8',Lilac:'#bbabef',Ocean:'#6f9cec',Sage:'#88bc9d'
};
export const icons=['None','Star','Heart','Flower','Bolt','Moon'];
export const styles=['Round','Modern','Classic'];
let S,M;
const fonts={};
export async function init(loadFont){
  const [engine]=await Promise.all([Module(), ...styles.map(async style=>{
    fonts[style]=await loadFont('./assets/'+style.toLowerCase()+'.woff');
  })]);
  engine.setup();
  S=engine.CrossSection;
  M=engine.Manifold;
}

// Release temporary WASM objects together once the mesh data is copied out.
const objects=[];
const keep=obj=>{objects.push(obj);return obj};
const move=(s,...v)=>keep(s.translate(v));
const scale=(s,...v)=>keep(s.scale(v));
const rotate=(s,...v)=>keep(s.rotate(...v));
const pad=(s,d)=>keep(s.offset(d,'Round',2,40));
const shape=pts=>keep(new S([pts]));
const circle=r=>keep(S.circle(r,64));
const rect=(w,h,r)=>pad(keep(S.square([w-2*r,h-2*r],true)),r);
const union=(...args)=>keep(S.union(args));
const cut=(a,b)=>keep(a.subtract(b));
const extrude=(s,depth,z=0)=>move(keep(s.extrude(depth)),0,0,z);
const ball=(x,y,z,a,b,c)=>move(scale(keep(M.sphere(1,48)),a,b,c),x,y,z);
const lathe=profile=>rotate(keep(shape(profile).revolve(96)),-90);
const slab=(w,d,h,y,r)=>rotate(extrude(rect(w,d,r),h,y),-90);
const points=(count,fn)=>Array.from({length:count},(_,i)=>fn(i*2*Math.PI/count,i));

function symbol(icon){
  if(icon==='Heart')return shape(points(80,a=>[-(Math.sin(a)**3),
    (13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2)/16]));
  if(icon==='Moon')return cut(circle(1),move(circle(.91),.48,.32));
  if(icon==='Bolt')return shape([[.35,1],[-.8,-.14],[-.1,-.14],[-.36,-1],[.8,.16],[.07,.16]]);
  if(icon==='Flower')return cut(union(...points(6,a=>move(circle(.39),.61*Math.cos(a),.61*Math.sin(a))),circle(.52)),circle(.19));
  return pad(shape(points(10,(a,i)=>{
    const r=i%2?.46:.9;
    return [r*Math.cos(a+1.29),r*Math.sin(a+1.29)];
  })),.1);
}

// Flatten the font's quadratic and cubic curves in millimetres before extrusion.
function lettering(font,text,width,height){
  let path;
  const contours=[];
  for(const cmd of fonts[font].getPath(text,0,0,40).commands){
    if(cmd.type==='Z')continue;
    if(cmd.type==='M'){path=[];contours.push(path)}
    if(cmd.type==='Q'||cmd.type==='C'){
      const [x,y]=path.at(-1);
      for(let i=1;i<10;i++){
        const t=i/10,u=1-t;
        path.push(cmd.type==='Q'?
          [u*u*x+2*t*u*cmd.x1+t*t*cmd.x,u*u*y-2*t*u*cmd.y1-t*t*cmd.y]:
          [u**3*x+3*u*u*t*cmd.x1+3*u*t*t*cmd.x2+t**3*cmd.x,
           u**3*y-3*u*u*t*cmd.y1-3*u*t*t*cmd.y2-t**3*cmd.y]);
      }
    }
    path.push([cmd.x,-cmd.y]);
  }
  // TrueType contours are clockwise. CFF fonts may use the opposite convention.
  const area=p=>p.reduce((sum,[x,y],i)=>{const q=p[(i+1)%p.length];return sum+x*q[1]-y*q[0]},0);
  if(contours.reduce((sum,p)=>sum+area(p),0)<0)contours.forEach(p=>p.reverse());
  const raw=keep(new S(contours));
  if(raw.isEmpty())return null;
  const {min,max}=raw.bounds(),k=Math.min(width/(max[0]-min[0]),height/(max[1]-min[1]));
  return keep(scale(move(raw,-(max[0]+min[0])/2,-(max[1]+min[1])/2),k,k).simplify(.012));
}

function construct({id,text,font,icon}){
  const parts=[];
  const add=(solid,color='base')=>parts.push({solid,color});
  const hasIcon=icon!=='None', label=text.trim();
  const accent=(x,y,z,r,color='Honey',depth=2)=>add(move(extrude(scale(symbol(icon),r,r),depth+.3,z-.3),x,y,0),color);
  const title=(w,h,y,z,x=0)=>{
    if(!label)return;
    const letters=lettering(font,label,w,h);
    if(letters)add(move(extrude(letters,2.2,z-.3),x,y,0),'ink');
  };
  const stand=(width,depth)=>{
    add(slab(width,depth,16,0,6));
    title(width-(hasIcon?27:12),10,8,depth/2,hasIcon?-7:0);
    if(hasIcon)accent(width/2-11,8,depth/2,5,'ink');
  };
  if(id==='plate'){
    const frame=rect(76,19,2.4);
    const loop=move(circle(5.3),-40,0);
    add(extrude(cut(union(frame,loop),move(circle(2.5),-40,0)),3));
    add(extrude(cut(frame,rect(73.8,16.8,1.6)),1,2.8),'ink');
    add(move(extrude(rect(8.4,16,.9),.8,2.8),-32.2,0,0),'Ocean');
    add(move(extrude(lettering('Modern','IND',7,2.6),.6,3.5),-32.2,-3,0),'Vanilla');
    const wheel=cut(circle(2.5),circle(2));
    add(move(extrude(wheel,.6,3.5),-32.2,2.7,0),'Vanilla');
    for(let i=0;i<4;i++){
      const spoke=rotate(keep(S.square([.38,4.3],true)),45*i);
      add(move(extrude(spoke,.6,3.5),-32.2,2.7,0),'Vanilla');
    }
    title(hasIcon?50:59,10.8,0,3,hasIcon?0:4.6);
    if(hasIcon)accent(30.5,0,3,4,'ink',1.9);
  }else if(id==='cricket'){
    const blade=pad(shape([[-13,-4],[-7,-8],[36,-8],[36,8],[-7,8],[-13,4]]),1.7);
    const grip=union(move(rect(30,7,3),-25,0),move(circle(5),-39,0));
    add(extrude(blade,4));
    add(extrude(cut(grip,move(circle(2.25),-39,0)),4.5),'Ink');
    for(let x=-32;x<-16;x+=3)add(move(extrude(rect(1.4,7.5,.6),4.7),x,0,0),'Tangerine');
    title(hasIcon?28:38,11,0,4,hasIcon?8:13);
    if(hasIcon)accent(29,0,4,5,'ink');
  }else if(id==='plane'){
    stand(86,31);
    add(move(extrude(rect(12,22,4),12,-6),0,24,0),'Ink');
    add(ball(0,40,0,60,11,11),'Vanilla');
    const fin=pad(shape([[34,43],[49,65],[56,65],[54,42]].reverse()),1.8);
    add(extrude(fin,5,-2.5));
    const wing=pad(shape([[-14,0],[12,-48],[19,-48],[10,0],[19,48],[12,48]]),1.5);
    add(rotate(extrude(wing,3.5,34),-90));
    add(move(slab(13,40,2.7,42,5),45,0,0));
    for(const s of [-1,1]){
      add(ball(-44,43,5*s,9,3.5,4),'Ink');
      for(let x=-30;x<32;x+=7){
        const z=10.5*Math.sqrt(1-(x/60)**2);
        add(ball(x,43,s*z,1.9,2.1,1.25),'Ink');
      }
      add(move(rotate(keep(M.cylinder(18,6,5,48)),0,90,0),-12,31,23*s));
      add(ball(-12,31,23*s,1,4,4),'Ink');
    }
  }else if(id==='car'){
    stand(105,47);
    add(slab(102,42,19,23,10));
    const cabin=pad(shape([[-32,40],[-13,58],[17,58],[34,40]].reverse()),3);
    add(extrude(cabin,35,-17.5));
    for(const s of [-1,1]){
      for(const pane of [[[-24,43],[-12,55],[0,55],[0,43]],[[6,43],[6,55],[16,55],[27,43]]])
        add(extrude(pad(shape(pane.reverse()),1),1.8,17*s-.9),'Ink');
      add(ball(-49.5,34,11*s,2.5,3,4.5),'Honey');
      add(ball(49.5,34,12*s,2.5,3,4.5),'Rose');
      for(const x of [-30,30]){
        add(move(extrude(circle(12),9,20*s-4.5),x,27,0),'Ink');
        add(move(extrude(circle(6.7),2,24*s-1),x,27,0),'Vanilla');
        add(move(extrude(circle(3),2.6,24.7*s-1.3),x,27,0));
      }
    }
    add(move(rotate(extrude(rect(29,18,3),2,-1),0,-90,-46.55),-25.7,50.5,0),'Ink');
    add(move(rotate(extrude(rect(28,4,1.5),2),0,-90,0),-50,28,0),'Ink');
  }else if(id==='rocket'){
    stand(77,39);
    add(lathe([[0,15],[14,15],[10,27],[0,27]]),'Ink');
    add(lathe([[0,24],[13,24],[19,38],[20,58],[18,73],[14,84],[0,84]]),'Vanilla');
    add(lathe([[0,81],[15.5,81],[12,89],[7,97],[0,104]]));
    for(const s of [-1,1]){
      const fin=pad(shape([[12,29],[32,17],[28,42],[18,54]]),1.4);
      add(extrude(scale(fin,s,1),8,-4));
    }
    add(move(extrude(circle(12),5,16),0,61,0));
    add(move(extrude(circle(8.5),2,20),0,61,0),'Ink');
    add(ball(-3,64,22,2.5,2.5,1),'Vanilla');
  }else if(id==='nameplate'||id==='keychain'){
    const tag=id==='keychain',factor=tag?.55:1;
    const letters=label&&lettering(font,label,hasIcon?88:106,37);
    const [w,h]=letters?letters.bounds().max.map(v=>2*v):[52,26];
    const mark=hasIcon?move(scale(symbol(icon),12,12),w/2+14,4):null;
    const face=letters||rect(w,h,12);
    const silhouette=mark?union(mark,face):face;
    const border=pad(pad(silhouette,7.8),-3.1);
    const {min,max}=border.bounds();
    const mid=(min[0]+max[0])/2;
    let backing=border;
    // Join floating dots, punctuation and widely spaced words to their neighbours.
    const islands=border.decompose().map(keep);
    if(islands.length>1){
      const links=islands.map(p=>{
        const {min:a,max:b}=p.bounds(),x=(a[0]+b[0])/2;
        return move(rect(5,Math.max(6,b[1]-a[1]+Math.abs(b[1]+a[1])/2),2),x,(a[1]+b[1])/4);
      });
      backing=union(border,...links,move(rect(max[0]-min[0]-5,6,2),mid,0));
    }
    if(tag){
      const x=min[0]-4;
      backing=cut(union(backing,move(rect(24,19,9),x+4,0),move(rect(22,8,3),x+10,0)),move(circle(4),x,0));
      if(backing.decompose().map(keep).length>1)backing=union(backing,move(rect(24,8,3),x+17,0));
    }else{
      const footWidth=Math.max(64,max[0]-min[0]+12);
      add(move(slab(footWidth,27,6,min[1]-4.8,10),mid,0,0));
    }
    const depth=tag?6:14;
    add(extrude(backing,depth,-depth/2));
    if(letters)add(extrude(letters,tag?2.5:4.6,depth/2-.4),'ink');
    if(mark)add(extrude(mark,tag?2.5:4.6,depth/2-.4),icon==='Heart'?'Rose':'Honey');
    if(tag)for(const p of parts)p.solid=scale(p.solid,factor,factor,factor);
  }else if(id==='planter'){
    const flutes=shape(points(480,a=>{
      const r=44+1.15*Math.cos(40*a);
      return [Math.cos(a)*r,Math.sin(a)*r];
    }));
    const shell=rotate(keep(flutes.extrude(72,0,0,1.1)),-90);
    add(cut(shell,rotate(move(keep(M.cylinder(71,39,44,96)),0,0,5),-90)));
    add(lathe([[43,68],[49,68],[50,69],[50,74],[49,75],[44,75],[43,74]]));
    add(move(extrude(rect(67,24,10),19,31),0,37,0));
    title(hasIcon?38:56,14,37,50,hasIcon?-8:0);
    if(hasIcon)accent(21,37,50,7,'ink');
  }else if(id==='lamp'){
    const arch=(r,y,bottom)=>shape([[-r,bottom],[r,bottom],
      ...Array.from({length:65},(_,i)=>[r*Math.cos(i*Math.PI/64),y+r*Math.sin(i*Math.PI/64)])]);
    add(slab(124,36,10,0,12));
    add(cut(extrude(arch(54,38,8),18,-9),extrude(arch(46,38,13),21,-11)));
    add(extrude(arch(48,38,9),2,8),'Vanilla');
    if(hasIcon)accent(0,59,10,18,'Honey');
    for(const [x,y,r] of [[-31,51,3],[30,44,2],[-22,67,2],[24,63,3.6]])
      add(move(extrude(scale(symbol('Star'),r,r),1.4,9.7),x,y,0));
    add(move(extrude(rect(95,26,10),4,9),0,24,0));
    title(82,17,24,13);
  }else if(id==='bank'){
    const pig=ball(0,41,0,49,38,38);
    const hollow=cut(pig,ball(0,41,0,45,34,34));
    const slot=move(keep(M.cube([29,16,4],true)),0,78,0);
    add(cut(hollow,slot));
    for(const s of [-1,1]){
      for(const z of [-15,15])add(ball(25*s,11,z,10,11,11));
      add(move(rotate(ball(0,0,0,11,15,8),0,0,-s*32),29*s,70,3));
      add(ball(s*20,54,32,3,3.7,3),'Ink');
      add(ball(s*5,42,45,2,3,2),'Ink');
    }
    add(ball(0,42,36,15,10,10),'Rose');
    add(move(extrude(rect(60,16,7),17,20),0,23,0));
    title(hasIcon?32:49,10,23,37,hasIcon?-7:0);
    if(hasIcon)accent(19,23,37,5,'ink');
  }else if(id==='trophy'){
    add(slab(80,48,20,0,6));
    add(lathe([[0,19],[19,19],[20,22],[10,25],[6,32],[6,41],[10,46],
      [20,50],[27,59],[32,73],[33,87],[34,89],[34,92],[29,92],[27,73],[23,61],[16,54],[0,50]]));
    for(const sign of [-1,1]){
      const ring=cut(circle(16),circle(12));
      add(move(extrude(scale(ring,1,.95),6,-3),31*sign,73,0));
    }
    title(67,12,10,24);
    if(hasIcon){
      add(move(extrude(circle(14),9,24),0,73,0));
      accent(0,73,33,11,'ink');
    }
  }else{
    add(slab(108,32,8,0,12));
    add(extrude(move(scale(symbol('Heart'),50,44),0,43),12,-6));
    add(move(extrude(rect(76,23,10),5,4),0,43,0));
    title(65,15,43,9);
    if(hasIcon)accent(0,63,6,7,'ink');
  }
  return parts;
}

export function build(design,exporting=false){
  try{
    const parts=construct(design);
    if(exporting){
      const solid=keep(M.union(parts.map(p=>p.solid)));
      if(solid.isEmpty()||solid.decompose().map(keep).length!==1)throw Error('Disconnected model');
      return binarySTL(solid.getMesh(),isFlat(design.id));
    }
    return parts.map(({solid,color})=>{
      const mesh=keep(solid.calculateNormals(46)).getMesh();
      return {vertices:mesh.vertProperties,indices:mesh.triVerts,color};
    });
  }finally{
    while(objects.length)objects.pop().delete();
  }
}

function binarySTL(mesh,flat){
  const {vertProperties:v,triVerts:indices}=mesh;
  const data=new DataView(new ArrayBuffer(84+indices.length/3*50));
  data.setUint32(80,indices.length/3,true);
  let offset=84;
  const write=values=>{for(const n of values){data.setFloat32(offset,n,true);offset+=4}};
  let bottom=Infinity;
  for(let i=flat?2:1;i<v.length;i+=3)bottom=Math.min(bottom,v[i]);
  const point=i=>flat?[v[i],v[i+1],v[i+2]-bottom]:[v[i],-v[i+2],v[i+1]-bottom];
  for(let i=0;i<indices.length;i+=3){
    const [a,b,c]=[0,1,2].map(j=>point(3*indices[i+j]));
    const u=b.map((n,k)=>n-a[k]),w=c.map((n,k)=>n-a[k]);
    const normal=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
    const length=Math.hypot(...normal)||1;
    write(normal.map(n=>n/length));write(a);write(b);write(c);offset+=2;
  }
  return data.buffer;
}
