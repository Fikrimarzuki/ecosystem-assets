'use strict';
(async()=>{
  const get=id=>document.getElementById(id);
  const stage=get('stage'),pause=get('pause'),scrub=get('scrub'),status=get('status');
  const sizes=[299,255,191],figures=[];
  let mode='full',speed=1,offset=0,epoch=performance.now(),hidden=document.hidden;
  let running=!matchMedia('(prefers-reduced-motion: reduce)').matches,previous=null;
  const elapsed=()=>offset+(running&&!hidden?(performance.now()-epoch)*speed:0);
  const freeze=()=>{offset=elapsed();epoch=performance.now();};
  function restart(){mode=get('mode').value;offset=0;epoch=performance.now();running=true;paint();}
  async function load(url){const im=new Image();im.src=url;await im.decode();return im;}
  let scene,texture,ctx;
  const [base,blink,...sheets]=await Promise.all(['media/neutral.png',
    '../m1.2c1b1-first-waving-animation/media/expressions.png',
    ...Array.from({length:6},(_,i)=>'media/arm-'+i+'.png')].map(load));
  function layout(){
    const w=stage.clientWidth,h=stage.clientHeight,stack=h>500;scene.scale.resize(w*2,h*2);
    figures.forEach((f,i)=>{
      const x=Math.round(w*(stack?[.5,.25,.75][i]:(i+.5)/3)),y=stack?[308,593,593][i]:322;
      f.setPosition(x*2,y*2);
      const label=get('labels').children[i];label.style.left=x+'px';label.style.top=(y+8)+'px';
    });
  }
  function paint(){
    if(!ctx)return;
    const p=GreetingMotion.sample(mode,elapsed());
    if(p.tile!==previous?.tile||p.face!==previous?.face){
      ctx.clearRect(0,0,512,723);ctx.drawImage(base,0,0);
      if(p.tile){
        const cell=p.tile%32;ctx.clearRect(232,140,272,388);
        ctx.drawImage(sheets[Math.floor(p.tile/32)],cell%8*272,Math.floor(cell/8)*388,272,388,232,140,272,388);
      }
      if(p.face==='blink'){
        ctx.clearRect(131,98,134,94);ctx.drawImage(blink,0,0,134,94,131,98,134,94);
      }
      texture.refresh();
    }
    figures.forEach((f,i)=>f.setScale(2*sizes[i]/723,2*sizes[i]*p.scaleY/723));
    if(p.ended){offset=p.duration;running=false;}
    scrub.max=p.duration;scrub.value=p.time-GreetingMotion.ranges[mode][0];
    const caption=p.stage+(p.ended?' · held':running?'':' · paused');
    if(status.textContent!==caption)status.textContent=caption;
    pause.disabled=p.ended;pause.textContent=running?'Pause':'Resume';previous=p;
  }
  new Phaser.Game({type:Phaser.CANVAS,parent:stage,transparent:true,width:stage.clientWidth*2,height:stage.clientHeight*2,
    banner:false,audio:{noAudio:true},fps:{target:60},render:{antialias:true,roundPixels:false},
    scene:{create(){
      scene=this;texture=this.textures.createCanvas('pose',512,723);ctx=texture.getContext();
      sizes.forEach(()=>figures.push(this.add.image(0,0,'pose').setOrigin(.5,1)));
      layout();new ResizeObserver(layout).observe(stage);
      get('mode').onchange=restart;get('replay').disabled=false;get('replay').onclick=restart;
      pause.onclick=()=>{freeze();running=!running;paint();};
      scrub.oninput=()=>{running=false;offset=Number(scrub.value);epoch=performance.now();paint();};
      get('speed').onchange=()=>{freeze();speed=Number(get('speed').value);};
      get('ground').onchange=()=>stage.dataset.ground=get('ground').value;
      document.addEventListener('visibilitychange',()=>{freeze();hidden=document.hidden;});
      epoch=performance.now();paint();
      window.greetingReview={game:this.game,get pose(){return {...previous,mode,running};},get anchors(){return figures.map(f=>[f.x/2,f.y/2]);}};
    },update:paint}});
})().catch(err=>{document.getElementById('status').textContent='Unable to load the preview. '+err.message;});
