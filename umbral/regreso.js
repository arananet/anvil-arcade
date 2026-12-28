'use strict';
// The return trip has its own geometry. Never mutate the forest or its checkpoints.
const lake = {
 active:false, lights:0,  near:false, arrival:0, trail:[],
 islands:[[-320,410,482],[690,864,480],[986,1124,414],[1250,1480,366],
 [1780,1940,420],[2050,2260,350,22],[2340,2560,412],[2650,2880,340],
 [3180,3310,408],[3400,3970,482]],
 lamps:[0,3,7], litAt:[]
};
function lakeHUD(){
 $('craneIcon').style.display='none';
 $('shadowLabel').hidden=false;$('shadowLabel').textContent=tr('Faroles');
 $('score').textContent=lake.lights+' / 3'
}
function returnTrip(){
 dissolve(.65);clearInput();resetDuel();
 Object.assign(lake,{active:true,lights:0,bank:0,near:false,arrival:0,litAt:[]});
 mode='play';elapsed=fall=landing=look=0;bursts=[];resetBank();
 updateUI();ambience();
 say(tr('El regreso   ·   Enciende tres faroles para guiar a Hana.'),4)
}
function resetBank(){
 const i=lake.bank,p=lake.islands[i];
 Object.assign(hero,{x:i?(p[0]+p[1])*0.5:50,y:p[2],vy:0,vx:0,face:1,jumps:0,floor:i,step:0});
 lake.trail=[];view=hero.x;grace=.1;buffer=fall=0;lake.near=false
}
function bankY(i){const p=lake.islands[i];return p[2]+(p[3]||0)*sin(elapsed*1.6)}
function bridge(k){return clamp((elapsed-lake.litAt[k])/.7,0,1)}
function riverStep(dt){
 const oldBank=hero.floor>=0&&hero.floor<lake.islands.length?bankY(hero.floor):null;
 elapsed+=dt;landing=max(0,landing-dt);
 const p=hero;
 if(lake.arrival){
  lake.arrival+=dt;
  if(lake.arrival>3){mode='win';updateUI()}
  return
 }
 if(fall>0){fall-=dt;if(fall<=0)resetBank();return}
 if(oldBank!==null)p.y+=bankY(p.floor)-oldBank;
 const before=p.floor,dir=Number(pressed('right'))-Number(pressed('left'));
 if(dir)p.face=dir;
 weapon(dt,true);
 stride(p,dir,dt);
 const edge=lake.lights<3?lake.islands[lake.lamps[lake.lights]][1]-6:3630;
 p.x=clamp(p.x+p.vx*dt,-60,edge);
 if(p.x===edge&&p.vx>0)p.vx=0;p.step+=abs(p.vx)*dt*.056;
 const last=p.y;p.vy+=1270*dt;p.y+=p.vy*dt;p.floor=-1;
 function land(i,y){
  if(p.vy>=0&&(last<=y+.55||i===before)&&p.y>=y-.55){
   if(p.vy>300){burst(p.x,y,5);landing=.66;landingX=p.x;landingY=y}
   if(i<lake.islands.length&&!lake.islands[i][3])lake.bank=i;
   p.y=y;p.floor=i;p.vy=p.jumps=0
  }
 }
 lake.islands.forEach(([x,e],i)=>{if(p.x>=x-4&&p.x<=e+4)land(i,bankY(i))});
 for(let k=0;k<lake.lights;k++){
  const i=lake.lamps[k],a=lake.islands[i],b=lake.islands[i+1],f=(p.x-a[1])/(b[0]-a[1]);
  if(f>0&&f<bridge(k))land(20+k,a[2]+(b[2]-a[2])*f-17*sin(PI*f))
 }
 if(p.y>553){
  lake.near=false;$('lightLamp').hidden=true;fall=.54;cue('papel',.12,.58);say(tr('La grulla recuerda el camino.'),1.5);return
 }
 if(lake.lights<3){
  const i=lake.lamps[lake.lights],a=lake.islands[i],d=abs(p.x-a[1]+58);
  const near=d<78&&abs(p.y-a[2])<64;
  if(near&&!lake.near)say(katanaHint()+tr(' para encender el farol.'),Infinity);
  if(!near&&lake.near)noticeUntil=0;
  $('lightLamp').hidden=!near;
  lake.near=near;
  if(near&&swing<.28){
   $('lightLamp').hidden=true;burst(a[1]-58,a[2]-69,18,true);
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
 const zoom=unit,width=W/zoom,cam=view-width*.32,bottom=portrait?506:540;
 c.save();
 forestScene(cam,width,bottom,zoom);
 // Leave through the same shrine gate where Ren found Hana.
 if(cam<300){c.save();c.translate(65-goal-117,bankY(0)-540);shrine();c.restore()}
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
  const y=bankY(i),ledge={x,start:x,w:e-x,y,i,amp};
  if(i===9){torii(c,3580,y,1);pagoda(c,3740,y,1.48,ink)}
  if(sumi)deck(ledge,cam,width,bottom,zoom);
  ground(ledge);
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
 forestEffects(dt,cam,bottom,zoom);
 c.restore()
}
$('lightLamp').textContent=spanish?'Encender farol':'Light lantern';
$('lightLamp').onclick=()=>{
 if(mode==='play'&&lake.near){queued=.45;$('lightLamp').blur()}
};
$('returnTrip').onclick=returnTrip;
