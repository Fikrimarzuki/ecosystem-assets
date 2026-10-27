'use strict';
(async()=>{
  const get=id=>document.getElementById(id),W=840,H=844;
  const old='../m1.2c1b3-complete-greeting-motion/media/';
  async function image(url){const im=new Image();im.src=url;await im.decode();return im;}
  const urls=[old+'neutral.png',...[1,2,3].map(n=>old+'arm-'+n+'.png'),
    ...['../m1.2c1b4a-lower-arm-transition-refinement/media/split','media/painted'].flatMap(s=>[0,1].map(n=>s+'-'+n+'.png'))];
  const [base,...sheets]=await Promise.all(urls.map(image));
  const anchors=[140,420,700],sizes=[299,255,191],soles=[318,598,818],textures=[];
  // Keep the precise C1b3 outward and return velocities. Holds are inspection handles.
  const forwardMs=900,reverseMs=900*2170/2540,hold=230;
  const firstReturn=4880+(2940-1980)*2170/2540;
  const clips={forward:[['hold',0,hold],['out',0,forwardMs],['hold',48,hold]],
    reverse:[['hold',48,hold],['back',48,reverseMs],['hold',0,hold]]};
  clips.round=[...clips.forward,...clips.reverse.slice(1)];
  function sample(mode,time){
    for(const [kind,key,len] of clips[mode]){
      if(time<=len){
        if(kind==='hold')return key;
        const p=kind==='out'?GreetingMotion.sample('lower',time):GreetingMotion.sample('reverse',firstReturn-4660+time);
        return Math.max(0,Math.min(48,p.tile-48));
      }
      time-=len;
    }
    return mode==='forward'?48:0;
  }
  let mode='round',speed=1,running=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let offset=0,epoch=performance.now(),hidden=document.hidden,frame=-1,manual=null,ended=false;
  const elapsed=()=>offset+(running&&!hidden?(performance.now()-epoch)*speed:0);
  const freeze=()=>{offset=elapsed();epoch=performance.now();};
  const duration=()=>clips[mode].reduce((total,c)=>total+c[2],0);
  function restart(){mode=get('direction').value;manual=null;ended=false;offset=0;epoch=performance.now();running=true;paint();}
  function seek(n){
    manual=Math.min(48,Math.max(0,n));running=false;ended=false;
    // Resume from the selected frame in the clip's current direction.
    const backwards=mode==='reverse'||(mode==='round'&&offset>forwardMs+2*hold);
    const start=backwards&&mode==='round'?2*hold+forwardMs:hold;
    const len=backwards?reverseMs:forwardMs;
    let lo=start,hi=start+len;
    for(let i=0;i<18;i++){const mid=(lo+hi)/2;const value=sample(mode,mid);if(backwards?value>manual:value<manual)lo=mid;else hi=mid;}
    offset=hi;epoch=performance.now();paint();
  }
  function paint(){
    if(!textures.length)return;
    const age=Math.min(duration(),elapsed()),n=manual??sample(mode,age);
    if(n!==frame){
      textures.forEach((texture,variant)=>{
        const g=texture.getContext(),id=variant===0?n+48:n,cell=id%32;
        const sheet=variant===0?Math.floor(id/32)-1:3+(variant-1)*2+Math.floor(id/32);
        g.clearRect(0,0,512,723);g.drawImage(base,0,0);g.clearRect(232,140,272,388);
        g.drawImage(sheets[sheet],(cell%8)*272,Math.floor(cell/8)*388,272,388,232,140,272,388);texture.refresh();
      });frame=n;
    }
    if(age>=duration()&&manual===null){offset=duration();ended=true;running=false;}
    get('position').value=n;get('status').textContent='Frame '+n+' / 48'+(ended?' · held':'');
    get('prev').disabled=n===0;get('next').disabled=n===48;
    get('pause').disabled=ended;get('pause').textContent=running?'Pause':'Resume';
  }
  new Phaser.Game({type:Phaser.CANVAS,width:2*W,height:2*H,parent:'stage',transparent:true,banner:false,
    audio:{noAudio:true},render:{antialias:true,roundPixels:false},scene:{create(){
      for(let k=0;k<3;k++){
        const key='sample-'+k; textures.push(this.textures.createCanvas(key,512,723));
        sizes.forEach((h,j)=>this.add.image(2*anchors[k],2*soles[j],key).setOrigin(.5,1).setScale(2*h/723));
      }
      get('replay').disabled=false;get('replay').onclick=restart;get('direction').onchange=restart;
      get('pause').onclick=()=>{freeze();manual=null;running=!running;paint();};
      get('speed').onchange=()=>{freeze();speed=Number(get('speed').value);};
      get('ground').onchange=()=>get('stage').dataset.ground=get('ground').value;
      get('position').oninput=()=>{freeze();seek(Number(get('position').value));};
      get('prev').onclick=()=>{freeze();seek(frame-1);};get('next').onclick=()=>{freeze();seek(frame+1);};
      document.addEventListener('visibilitychange',()=>{freeze();hidden=document.hidden;});
      epoch=performance.now();paint();
      window.lowerReview={game:this.game,get state(){return {frame,mode,ended,running,age:elapsed(),duration:duration()};}};
    },update:paint}});
})().catch(e=>{document.getElementById('status').textContent='Preview unavailable. '+e.message;});
