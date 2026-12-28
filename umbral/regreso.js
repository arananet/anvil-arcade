'use strict';
// The return trip has its own geometry. Never mutate the forest or its checkpoints.
const lake = {
 active:false, lights:0, age:0, crossing:0, near:false, arrival:0, trail:[],
 islands:[[-320,410,482],[690,864,480],[986,1124,414],[1250,1480,366],
 [1780,1940,420],[2080,2190,350,32],[2330,2470,412],[2590,2820,340],
 [3120,3260,408],[3400,3970,482]],
 lamps:[0,3,7], litAt:[], sky:null
};
function lakeHUD(){
 $('craneIcon').style.display='none';
 $('shadowLabel').hidden=false;$('shadowLabel').textContent=tr('Faroles');
 $('score').textContent=lake.lights+' / 3'
}
function returnTrip(){
 dissolve(.65);clearInput();resetDuel();
 Object.assign(lake,{active:true,lights:0,age:0,crossing:0,near:false,arrival:0,litAt:[]});
 mode='play';elapsed=fall=landing=look=0;bursts=[];resetBank();
 updateUI();ambience();
 say(tr('El regreso   ·   Enciende tres faroles para guiar a Hana.'),4)
}
function resetBank(){
 const i=lake.lamps[max(0,lake.lights-1)],p=lake.islands[i];
 Object.assign(hero,{x:lake.lights?p[1]-100:50,y:p[2],vy:0,vx:0,face:1,jumps:0,floor:i,step:0});
 lake.trail=[];view=hero.x;grace=.1;buffer=fall=0;lake.near=false
}
function bankY(i){const p=lake.islands[i];return p[2]+(p[3]||0)*sin(elapsed*1.6)}
function bridge(k){return clamp((elapsed-lake.litAt[k])/.7,0,1)}
function riverStep(dt){
 elapsed+=dt;
 const p=hero;
 if(lake.arrival){
  lake.arrival+=dt;
  if(lake.arrival>3){mode='win';updateUI()}
  return
 }
 if(fall>0){fall-=dt;if(fall<=0)resetBank();return}
 const before=p.floor,dir=Number(pressed('right'))-Number(pressed('left'));
 if(dir)p.face=dir;
 swing+=dt;
 if(queued>0&&swing>.38){
  queued=swing=0;slice=1-slice;cue('filo',.28,1)
 }
 queued=max(0,queued-dt);
 p.vx+=clamp(225*dir-p.vx,-dt*1610,dt*1610);
 if(before>=0){grace=.11;p.jumps=0}
 else if((grace-=dt)<0&&!p.jumps)p.jumps=1;
 if(buffer>0&&p.jumps<2){
  p.vy=p.jumps?-475:-510;p.jumps++;buffer=grace=0;cue('papel',.09,1.18)
 }
 buffer=max(0,buffer-dt);
 const edge=lake.lights<3?lake.islands[lake.lamps[lake.lights]][1]-6:3630;
 p.x=clamp(p.x+p.vx*dt,-60,edge);p.step+=abs(p.vx)*dt*.056;
 const last=p.y;p.vy+=1270*dt;p.y+=p.vy*dt;p.floor=-1;
 function land(i,y){
  if(p.vy>=0&&(last<=y+.55||i===before)&&p.y>=y-.55){
   p.y=y;p.floor=i;p.vy=p.jumps=0
  }
 }
 lake.islands.forEach(([x,e],i)=>{if(p.x>=x-4&&p.x<=e+4)land(i,bankY(i))});
 for(let k=0;k<lake.lights;k++){
  const i=lake.lamps[k],a=lake.islands[i],b=lake.islands[i+1],f=(p.x-a[1])/(b[0]-a[1]);
  if(f>0&&f<bridge(k))land(20+k,a[2]+(b[2]-a[2])*f-17*sin(PI*f))
 }
 if(p.y>553){
  fall=.54;cue('papel',.12,.58);say(tr('La grulla recuerda el camino.'),1.5);return
 }
 if(lake.lights<3){
  const i=lake.lamps[lake.lights],a=lake.islands[i],d=abs(p.x-a[1]+58);
  const near=d<78&&abs(p.y-a[2])<64;
  if(near&&!lake.near)say(katanaHint()+tr(' para encender el farol.'),5);
  lake.near=near;
  if(near&&swing<.28){
   lake.litAt.push(elapsed);lake.lights++;lake.near=false;lakeHUD();cue('papel',.3,1.15);
   say([tr('«Ya veo la otra orilla, mamá».'),tr('Hana abre las alas de su grulla.'),tr('Las luces de casa. Solo falta cruzar.')][lake.lights-1],3.3)
  }
 }
 lake.trail.push([elapsed,p.x,p.y]);
 while(lake.trail.length>1&&lake.trail[1][0]<elapsed-.25)lake.trail.shift();
 if(lake.lights===3&&p.x>3580&&p.floor===9){
  lake.arrival=.001;p.vx=0;clearInput();$('pad').hidden=true;cue('papel',.22,.9);
  say(tr('«Esta vez, mamá, yo te llevo a casa».'),3)
 }
 view+=(p.x-view)*min(1,dt*9)
}
function riverSky(){
 const g=surface(W,H,1.5),rnd=rng(718);
 const sky=g.createLinearGradient(0,0,0,530);
 sky.addColorStop(0,'#809798');sky.addColorStop(.57,'#e6e5d8');sky.addColorStop(1,'#faf7ec');
 g.fillStyle=sky;g.fillRect(0,0,W,H);
 const x=W*.68;
 dot(g,x,172,91,'#fff9e31a');dot(g,x,172,75,'#fff9e336');dot(g,x,172,65,'#fffbed');
 for(let i=0;i<58;i++)scratch(g,rnd,rnd()*W*.85,W*(.5+.5*rnd()),95+rnd()*215,rnd()*1.8,'#f6f4e932');
 for(let j=0;j<4;j++){
  const pts=[[-2,535]];
  let dy=0;
  for(let a=-2;a<W+6;a+=3){
   dy=dy*.918+6*(rnd()-.5);
   const y=266+j*57+sin(a*.012+j*4)*36+sin(a*.033+j*3)*14+dy;
   pts.push([a,y]);
  }
  const fog=g.createLinearGradient(0,242+j*57,0,365+j*54);
  fog.addColorStop(0,['#94a5a4','#718689','#526969','#324b4c'][j]);fog.addColorStop(1,'#e7e8de');
  pts.push([W+4,535]);poly(g,pts,fog)
 }
 const water=g.createLinearGradient(0,528,0,H);
 water.addColorStop(0,'#dce1d7');water.addColorStop(1,'#718986');
 g.fillStyle=water;g.fillRect(0,528,W,H-528);
 for(let i=0;i<360;i++){
  const u=rnd()*W,y=528+rnd()*142;
  scratch(g,rnd,u,u+rnd()*80,y,.25+rnd(),i%3?'#ffffef68':'#31464735')
 }
 lake.sky=g.canvas;lake.width=W
}
function beacon(x,y,k){
 const on=k<lake.lights,light=on?'#fff4c8':'#e2e8db';
 c.save();c.translate(x,y);
 stroke(c,0,0,0,-102,5,black);stroke(c,-7,-99,37,-102,4,black);
 stroke(c,27,-101,27,-82,1.8,black);
 c.translate(27,-69);c.rotate(.07*sin(t*2+k));
 if(on||k===lake.lights){
  const halo=c.createRadialGradient(0,0,2,0,0,on?99:49);
  halo.addColorStop(0,on?'#ffe093':'#fffef2');halo.addColorStop(1,'#ffeeac00');dot(c,0,0,100,halo)
 }
 c.beginPath();c.ellipse(0,0,12,16,0,0,2*PI);c.fillStyle=on?light:ink;c.fill();
 c.strokeStyle=black;c.lineWidth=1;c.stroke();
 for(let u=-12;u<=12;u+=4){let w=11*sqrt(1-u*u/256);stroke(c,-w,u,w,u,.65,on?'#a68557':light)}
 for(let h of [-16,16])stroke(c,-6,h,6,h,3,ink);
 stroke(c,0,16,0,25,1,ink);stroke(c,0,24,0,31,3,ink);
 if(!on&&k===lake.lights)crane(c,0,-55+sin(t*3)*5,1.4);
 c.restore()
}
function riverScene(dt){
 if(mode==='play'&&!prevFrame)for(let left=dt;left>0&&mode==='play';left-=1/120)riverStep(min(left,1/120));
 if(elapsed>noticeUntil)$('caption').style.opacity=0;
 if(!lake.sky||lake.width!==W)riverSky();
 c.drawImage(lake.sky,0,0,W,H);
 const zoom=min(1.22,W/490),cam=view-W*.32/zoom;
 pagoda(c,W*.72-((cam*.09+W*3)%(W*1.7))*.45,405,.9,'#526864ac');
 for(let i=0;i<6;i++)bird(c,W*.68-105+i*25+sin(.35*t)*25,142+abs(i-3)*10,1-i*.05,.12,sin(i+3*t),ink);
 for(let i=0;i<38;i++){
  const x=W*.68+sin(i*745)*i*1.8+sin(t*2+i)*5;
  stroke(c,x,532+i*3.4,x+8+i*.6,532+i*3.4,1.4,'#fff9da99')
 }
 c.save();c.translate(-cam*zoom,520-540*zoom);c.scale(zoom,zoom);
 for(let k=0;k<lake.lights;k++){
  let a=lake.islands[lake.lamps[k]],b=lake.islands[lake.lamps[k]+1];
  for(let j=0;j<24*bridge(k);j++){
   const u=j/24,x=a[1]+(b[0]-a[1])*u,y=a[2]+(b[2]-a[2])*u-17*sin(PI*u);
   stroke(c,x,y,x+16,y+(b[2]-a[2])/24-2*cos(PI*u),6,ink);
   stroke(c,x,y+2,x+13,y+2,1,'#f1e5bd');
   if(j%4===0)crane(c,x,y+8+sin(t*2+j)*2,.8)
  }
 }
 lake.islands.forEach(([x,e,,amp],i)=>{
  if(e<cam-165||x>cam+W/zoom+70)return;
  const y=bankY(i),rnd=rng(235+i);
  if(i===9){torii(c,3580,y,1);pagoda(c,3740,y,1.48,ink)}
  if(!amp){
   for(let u=x;u<e;u+=48){
    stroke(c,u,y,u+4,552,6,ink);stroke(c,u,y+8,min(u+49,e),y+37,2.3,ink)
   }
   for(let j=0;j<16;j++)grass(c,rnd,x+8+rnd()*43,y,1.15,ink)
  }
  stroke(c,x,y+7,e,y+7,9,black);scratch(c,rnd,x,e,y,4,ink);
  for(let u=x;u<e;u+=13)stroke(c,u,y+2,min(e,u+12),y+1,2,'#4c5b54');
  let k=lake.lamps.indexOf(i);if(k>=0)beacon(e-85,y,k)
 });
 const p=hero,follow=lake.trail[0]||[0,p.x,p.y];
 if(!fall){
  const reunion=smooth(lake.arrival/1.6);
  hana(c,follow[1]-25+reunion*42,follow[2]-abs(sin(p.step))*min(1,abs(p.vx)/90)*3,1.2,reunion,reunion>.7?-1:1);
  traveler(c,p.x,p.y,1.12,t,sin(p.step)*abs(p.vx)/225,p.face,p.floor<0,abs(p.vx),p.vy,reunion);
  sweep(c)
 }
 if(lake.arrival)for(let i=0;i<5;i++)crane(c,p.x+18+sin(i*4)*lake.arrival*32,p.y-34-lake.arrival*(60+i*12),1.2);
 c.restore();
 const rnd=rng(420);
 for(let j=0;j<16;j++){
  const x=(rnd()*W*1.5-cam*zoom*1.3%(1.5*W)+1.5*W)%(1.5*W)-W*.25;
  grass(c,rnd,x,655+rnd()*50,2+rnd()*2,ink)
 }
}
$('returnTrip').onclick=returnTrip;
