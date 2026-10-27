'use strict';
(async()=>{
  const $=s=>document.querySelector(s),stage=$('#stage'),pause=$('#pause'),step=$('#step');
  const sizes=[299,255,191],figures=[],buttons=[...document.querySelectorAll('[data-mode]')];
  let mode='wave',section=0,offset=0,start=performance.now(),running=!matchMedia('(prefers-reduced-motion: reduce)').matches,hidden=document.hidden;
  let previous,scene,context,images,texture,ready=false;
  const elapsed=()=>offset+(running&&!hidden?performance.now()-start:0);
  function begin(name,part=0){
    mode=name;section=part;offset=WaveStudy.starts[part];start=performance.now();running=true;previous=null;paint();
  }
  function layout(){
    const w=stage.clientWidth,h=stage.clientHeight,stack=h>500;
    scene.scale.resize(w*2,h*2);
    figures.forEach((f,i)=>{
      const x=Math.round(w*(stack?[.5,.25,.75][i]:(i+.5)/3)),y=stack?[312,618,618][i]:323;
      f.setPosition(x*2,y*2);
      const label=$('#labels').children[i];label.style.left=x+'px';label.style.top=(y+9)+'px';
    });
  }
  function paint(){
    if(!ready)return;
    const p=WaveStudy.sample(mode,section,elapsed());
    if(previous?.tile!==p.tile||previous?.face!==p.face){
      context.clearRect(0,0,432,723);context.drawImage(images.neutral,0,0);
      if(p.tile){context.clearRect(222,143,171,383);context.drawImage(images.arm,(p.tile%10)*171,Math.floor(p.tile/10)*383,171,383,222,143,171,383);}
      const i=['blink','mouth-small','mouth-wide'].indexOf(p.face);
      if(i>=0){context.clearRect(115,98,134,94);context.drawImage(images.face,i*134,0,134,94,115,98,134,94);}
      texture.refresh();
    }
    figures.forEach((f,i)=>f.setScale(2*sizes[i]/723,2*sizes[i]/723*p.scaleY));
    if(p.end){offset=p.t;running=false;}
    const gate=p.end&&section<2;
    const message=gate?(section===0?'Lift paused':'Lowering paused'):p.end?'Finished at neutral':(running?p.stage:'Paused');
    if($('#status').textContent!==message)$('#status').textContent=message;
    step.hidden=!gate;step.textContent=section===0?'Inspect raised wave':'Inspect return from release';
    const note=gate?(section===0?'The turn from the resting hand to the open palm needs an in-between drawing.':'The reverse turn needs the same drawing. Resume at the verified small release.'):'';
    if($('#note').textContent!==note)$('#note').textContent=note;
    pause.disabled=p.end;pause.textContent=running?'Pause':'Resume';$('#progress').value=p.t/p.duration;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    previous=p;
  }
  try{
    images=Object.fromEntries(await Promise.all(Object.entries({neutral:'neutral',arm:'arm-poses',face:'expressions'}).map(async([k,f])=>{
      const img=new Image();img.src='media/'+f+'.png';await img.decode();return [k,img];
    })));
    new Phaser.Game({type:Phaser.CANVAS,parent:stage,transparent:true,width:stage.clientWidth*2,height:stage.clientHeight*2,
      banner:false,audio:{noAudio:true},fps:{target:60},render:{antialias:true,roundPixels:false},
      scene:{create(){
        scene=this;texture=this.textures.createCanvas('standing-pose',432,723);context=texture.getContext();
        sizes.forEach(()=>figures.push(this.add.image(0,0,'standing-pose').setOrigin(.5,1)));
        layout();new ResizeObserver(layout).observe(stage);
        buttons.forEach(b=>b.onclick=()=>begin(b.dataset.mode));$('#replay').disabled=false;$('#replay').onclick=()=>begin(mode);
        step.onclick=()=>begin(mode,section+1);pause.onclick=()=>{offset=elapsed();start=performance.now();running=!running;paint();};
        $('#ground').onchange=e=>{stage.dataset.ground=e.target.value};
        document.addEventListener('visibilitychange',()=>{offset=elapsed();start=performance.now();hidden=document.hidden;});
        start=performance.now();ready=true;paint();
        window.waveReview={get pose(){return {...previous,mode,section,running}},get figures(){return figures.map(f=>[f.x/2,f.y/2]);}};
      },update:paint}});
  }catch(error){$('#status').textContent='Preview unavailable. '+error.message;}
})();
