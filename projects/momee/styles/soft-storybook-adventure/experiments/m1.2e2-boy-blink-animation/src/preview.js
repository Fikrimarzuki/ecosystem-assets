(async () => {
  const $=id=>document.getElementById(id);
  const status=$('status'), timing=BlinkTiming;
  const sources={
    neutral:'../m1.2e0-boy-neutral-blink-mask/neutral/registered.png',
    closed:'../m1.2e1-boy-closed-eye-artwork/registered-closed.png',
    bedroom:'../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png'
  };
  const sizes=[206,176,132], names=['Desktop','Phone portrait','Landscape with dialogue'];
  const stages=['Cream','Charcoal','Bedroom'], positions=[];
  const crop=[172,31,647,1474], width=720, height=680;
  const cellWidth=226, columns=[10,247,484];
  let mode='auto', elapsed=0, speed=1, paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stamp=performance.now(), painted='', statusText='', scene;
  const sprites=[];
  function tick(now){
    if(!paused && !document.hidden) elapsed+=Math.max(0,now-stamp)*speed;
    stamp=now;
    if(mode==='manual' && elapsed>=timing.manualEnd){elapsed=timing.manualEnd;paused=true;}
  }
  function paint(){
    const frame=timing.frame(mode,elapsed);
    if(frame!==painted){
      sprites.forEach((s,i)=>s.setTexture(frame+positions[i].h));
      painted=frame;
    }
    const current=(mode==='auto'?'Automatic':'Single blink')+' · '+frame+' · '+(paused?'Paused at '+Math.round(elapsed)+' ms':'Playing');
    if(current!==statusText){status.textContent=current;statusText=current;}
    if($('pause').textContent!==(paused?'Resume':'Pause')) $('pause').textContent=paused?'Resume':'Pause';
    if($('auto').getAttribute('aria-pressed')!==String(mode==='auto')) $('auto').setAttribute('aria-pressed',mode==='auto');
  }
  function restart(which){
    stamp=performance.now();mode=which;elapsed=0;paused=false;paint();
  }
  function step(dir){
    tick(performance.now());paused=true;
    elapsed=Math.max(0,elapsed+dir*1000/60);
    if(mode==='manual')elapsed=Math.min(elapsed,timing.manualEnd);
    paint();
  }
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  try{
    if(globalThis.Phaser?.VERSION!=='4.2.1')throw Error('Phaser 4.2.1 is required from the sibling app-momee checkout.');
    const images={};
    await Promise.all(Object.entries(sources).map(async([id,url])=>{
      const img=new Image();img.src=url;await img.decode();images[id]=img;
      if(id!=='bedroom' && (img.width!==1010||img.height!==1557))throw Error('Unexpected registered dimensions');
    }));
    new Phaser.Game({type:Phaser.CANVAS,width,height,parent:'stage',banner:false,audio:{noAudio:true},fps:{target:60},
      scene:{create(){
        scene=this;
        const plate=canvas(width,height),ctx=plate.getContext('2d');ctx.fillStyle='#f8f3e9';ctx.fillRect(0,0,width,height);
        ctx.fillStyle='#4b4136';ctx.font='600 15px system-ui';
        stages.forEach((n,j)=>ctx.fillText(n,columns[j]+8,19));
        let row=28;
        sizes.forEach((h,i)=>{
          const w=Math.round(crop[2]*h/crop[3]);
          for(const id of ['neutral','closed']){
            const texture=canvas(w,h),g=texture.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
            g.drawImage(images[id],...crop,0,0,w,h);scene.textures.addImage(id+h,texture);
          }
          ctx.fillStyle='#4b4136';ctx.font='14px system-ui';ctx.fillText(names[i]+' · '+h+' px',18,row+17);
          const y=row+24,ph=h+14;
          columns.forEach((x,j)=>{
            if(j<2){ctx.fillStyle=j?'#363337':'#fffaf2';ctx.fillRect(x,y,cellWidth,ph);}
            else{
              const room=images.bedroom,scale=Math.max(cellWidth/room.width,ph/room.height);
              const rw=cellWidth/scale,rh=ph/scale;
              ctx.drawImage(room,(room.width-rw)/2,(room.height-rh)/2,rw,rh,x,y,cellWidth,ph);
            }
            positions.push({x:x+Math.round((cellWidth-w)/2),y:y+ph-6,w,h,column:j,top:y});
          });
          row+=ph+29;
        });
        this.textures.addImage('inspection-ground',plate);this.add.image(0,0,'inspection-ground').setOrigin(0);
        positions.forEach(p=>sprites.push(this.add.image(p.x,p.y,'neutral'+p.h).setOrigin(0,1)));
        $('controls').querySelector('fieldset').disabled=false;
        $('manual').onclick=()=>restart('manual');$('auto').onclick=()=>restart('auto');$('replay').onclick=()=>restart(mode);
        $('pause').onclick=()=>{tick(performance.now());if(paused&&mode==='manual'&&elapsed===timing.manualEnd)elapsed=0;paused=!paused;paint();};
        $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
        $('speed').onchange=()=>{tick(performance.now());speed=Number($('speed').value);paint();};
        document.addEventListener('visibilitychange',()=>{stamp=performance.now();});
        // The inspection harness reads completed renders and samples known timeline boundaries.
        window.blinkReview={positions,crop,scene,sprites,images,seek(t){paused=true;elapsed=t;stamp=performance.now();paint();},
          get state(){return {mode,elapsed,speed,paused,frame:painted};}};
        stamp=performance.now();paint();
      },update(){if(scene){tick(performance.now());paint();}}}
    });
  }catch(err){status.textContent=err.message;}
})();
