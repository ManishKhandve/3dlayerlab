import {palette} from './models.js';

export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export const initialView=id=>({
  yaw:({keychain:.22,plate:.23,plane:.56,car:.52})[id]??.39,
  pitch:({planter:.42,plane:.41,plate:.19})[id]??.29,
  zoom:id==='car'?.91:1
});

export function bounds(mesh){
  const min=[Infinity,Infinity,Infinity], max=min.map(n=>-n);
  for(const {vertices:v} of mesh)for(let i=0;i<v.length;i+=6){
    for(let j=0;j<3;j++){
      min[j]=Math.min(min[j],v[i+j]);max[j]=Math.max(max[j],v[i+j]);
    }
  }
  return {min,center:max.map((n,j)=>(n+min[j])/2),size:max.map((n,j)=>n-min[j])};
}

// An orthographic depth buffer keeps the lettering crisp even without a GPU.
// Interpolate the light across curved surfaces, preserving sharp print edges.
function triangle(v,a,b,c,frame,material){
  const {w,h,depth,light,colors}=frame;
  const x=v[a],y=v[a+1],bx=v[b]-x,by=v[b+1]-y,cx=v[c]-x,cy=v[c+1]-y;
  const det=bx*cy-by*cx;
  if(det>=-1e-8)return;
  const x0=Math.max(0,Math.ceil(x+Math.min(0,bx,cx))),x1=Math.min(w-1,x+Math.max(0,bx,cx));
  const y0=Math.max(0,Math.ceil(y+Math.min(0,by,cy))),y1=Math.min(h-1,y+Math.max(0,by,cy));
  const du=cy/det,dv=-by/det,z=v[a+2],l=v[a+3];
  for(let j=y0;j<=y1;j++){
    let u=(x0-x)*du-(j-y)*cx/det,t=(x0-x)*dv+(j-y)*bx/det;
    for(let i=x0;i<=x1;i++,u+=du,t+=dv){
      if(u<-.00001||t<-.00001||u+t>1.00001)continue;
      const k=i+j*w,d=z+(v[b+2]-z)*u+(v[c+2]-z)*t;
      if(d<=depth[k])continue;
      depth[k]=d;
      light[k]=l+(v[b+3]-l)*u+(v[c+3]-l)*t;
      colors[k]=material;
    }
  }
}

function composite(frame,ctx,materials,quality,scale){
  const {w,h,depth,light,colors}=frame;
  const layer=document.createElement('canvas');
  layer.width=w;layer.height=h;
  const surface=layer.getContext('2d'),pixels=surface.createImageData(w,h),data=pixels.data;
  const radius=clamp(4*scale,5,52),steps=quality?24:0;
  const offsets=[],radii=[];
  for(let s=0;s<steps;s++){
    const r=1+radius*((s+1)/steps)**2;
    offsets.push(Math.round(Math.cos(s*2.4)*r)+w*Math.round(Math.sin(s*2.4)*r));
    radii.push(r);
  }
  for(let k=0;k<depth.length;k++){
    const z=depth[k];
    if(z===-Infinity)continue;
    let shade=light[k],occlusion=0;
    if(quality){
      for(let s=0;s<steps;s++){
        const delta=depth[k+offsets[s]]-z;
        if(delta>radii[s]*.8)occlusion+=Math.min(1,delta/radii[s]-.8)/(1+delta/radius*.32);
      }
      const edge=(z-depth[k-w]>1.8||z-depth[k-1]>1.8);
      shade+= (edge?.083:0)-occlusion*.028+(.5-Math.random())*.018;
    }
    const rgb=materials[colors[k]],p=k*4;
    for(let j=0;j<3;j++){
      data[p+j]=rgb[j]*Math.min(1,shade)+(shade>1?(255-rgb[j])*(shade-1)*1.55:0);
    }
    data[p+3]=255;
  }
  surface.putImageData(pixels,0,0);ctx.drawImage(layer,0,0);
}

function shadow(ctx,centerX,centerY,width,depth,height,scale,cy,sy,sp,cp){
  // Contact and diffuse shadows follow the footprint as the camera moves.
  if(sp<0)return;
  const unit=scale*Math.max(width,depth);
  for(const [blur,alpha,shift,spread] of [[.062,.23,.24,1.12],[.032,.26,.08,1.04],[.009,.43,.012,1.01]]){
    ctx.save();
    ctx.filter='blur('+Math.max(.8,unit*blur)+'px)';
    ctx.fillStyle='rgba(58,36,22,'+alpha+')';
    ctx.translate(centerX+height*scale*shift,centerY+height*scale*cp/2);
    ctx.transform(cy,-sy*sp,sy,cy*sp,0,0);
    const w=width*scale*spread,d=depth*scale*spread;
    ctx.beginPath();ctx.roundRect(-w/2,-d/2,w,d,Math.min(w,d)*.38);ctx.fill();ctx.restore();
  }
}

export function draw(canvas,mesh,design,view,quick=false,thumb=false){
  const {width,height}=canvas.getBoundingClientRect();
  if(!width||!height)return;
  const density=Math.min(quick?1:thumb?2.5:2,Math.sqrt((quick?155000:1600000)/(width*height)));
  const w=canvas.width=Math.round(width*density),h=canvas.height=Math.round(height*density);
  const frame={w,h,depth:new Float32Array(w*h).fill(-Infinity),light:new Float32Array(w*h),colors:new Uint8Array(w*h)};
  const ctx=canvas.getContext('2d');
  const {center,size:[sx,sy,sz]}=bounds(mesh);
  const {pitch,yaw,zoom}=view;
  const cp=Math.cos(pitch),sp=Math.sin(pitch),ca=Math.cos(yaw),sa=Math.sin(yaw);
  const wide=sx>sy*1.55;
  // Leave space for the two control rows on narrow phone previews.
  const room=thumb ? .79 : Math.min(wide ? .66 : .69,1-97/height);
  const verticalSpan=sy+(design.id==='planter' ? .32 : .2)*sz;
  const scale=zoom*Math.min(w*(thumb ? .84 : wide ? .79 : .68)/Math.max(sx,sz),
    h*room/verticalSpan);
  const cx=w/2,cy=h*.49,materials=[];
  const [footWidth,footDepth]=({plane:[86,31],rocket:[77,39],bank:[77,58],trophy:[80,48]})[design.id]||[sx,sz];
  shadow(ctx,cx,cy,footWidth,footDepth,sy,scale,ca,sa,sp,cp);
  for(const {vertices:v,indices,color} of mesh){
    const hex=palette[design[color]||color];
    const material=materials.push(hex.slice(1).match(/../g).map(s=>parseInt(s,16)))-1;
    const screen=new Float32Array(v.length/6*4);
    for(let i=0,k=0;i<v.length;i+=6,k+=4){
      const x=v[i]-center[0],y=v[i+1]-center[1],z=v[i+2]-center[2];
      const d=z*ca-x*sa;
      screen[k]=cx+(x*ca+z*sa)*scale;
      screen[k+1]=cy-(y*cp-d*sp)*scale;
      screen[k+2]=(d*cp+y*sp)*scale;
      const nx=v[i+3]*ca+v[i+5]*sa,ny=v[i+4],nz=v[i+5]*ca-v[i+3]*sa;
      const key=-nx*.32+ny*.77+nz*.58;
      const spec=Math.max(0,-nx*.24+ny*.56+nz*.795)**18;
      screen[k+3]=.65+.15*ny+.30*Math.max(0,key)+.135*nz+.085*spec+.033*y/sy;
    }
    for(let i=0;i<indices.length;i+=3)triangle(screen,indices[i]*4,indices[i+1]*4,indices[i+2]*4,frame,material);
  }
  composite(frame,ctx,materials,!quick,scale);
}
