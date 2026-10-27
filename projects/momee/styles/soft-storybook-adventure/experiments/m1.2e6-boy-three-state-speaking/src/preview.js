(async () => {
  const $=id=>document.getElementById(id);
  const status=$('status'), timing=SpeechTiming;
  const sources={
    'eyes-rest':'../m1.2e3-boy-resting-mouth-artwork/registered-resting-mouth.png',
    'closed-rest':'../m1.2e4-boy-speaking-feasibility/composite/closed-resting.png',
    'eyes-open':'../m1.2e0-boy-neutral-blink-mask/neutral/registered.png',
    'closed-open':'../m1.2e1-boy-closed-eye-artwork/registered-closed.png',
    'eyes-small':'../m1.2e5-boy-small-open-mouth-artwork/registered-small-open.png',
    'closed-small':'../m1.2e5-boy-small-open-mouth-artwork/registered-blink-small-open.png',
    bedroom:'../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png'
  };
  const sizes=[206,176,132], names=['Desktop','Phone portrait','Landscape with dialogue'];
  const stages=['Cream','Charcoal','Bedroom'], positions=[];
  const crop=[172,31,647,1474], width=720, height=680;
  const cellWidth=226, columns=[10,247,484];
  let mode='short', elapsed=0, speed=1, paused=true;
  let stamp=performance.now(), painted='', statusText='', scene;
  const sprites=[];
  const labels={short:'Short utterance',long:'Long utterance',blink:'Single blink',auto:'Automatic blink',combined:'Speech and blink'};
  function tick(now){
    if(!paused && !document.hidden) elapsed+=Math.max(0,now-stamp)*speed;
    stamp=now;
    if(elapsed>=timing.durations[mode]){elapsed=timing.durations[mode];paused=true;}
  }
  function paint(){
    const baseline=timing.state(mode,elapsed), frame=ThreeStateSpeech.candidate(mode,elapsed);
    const pair=baseline+'/'+frame;
    if(pair!==painted){
      sprites.forEach((s,i)=>s.setTexture((positions[i].baseline?baseline:frame)+positions[i].h));
      painted=pair;
    }
    const current=labels[mode]+' · '+(frame.startsWith('closed')?'eyes closed':'eyes open')+' · '+(frame.endsWith('rest')?'resting smile':frame.endsWith('small')?'small opening':'broad grin')+' · '+(paused?'Paused at '+Math.round(elapsed)+' ms':'Playing');
    if(current!==statusText){status.textContent=current;statusText=current;}
    if($('pause').textContent!==(paused?'Resume':'Pause')) $('pause').textContent=paused?'Resume':'Pause';

  }
  function restart(which){
    stamp=performance.now();mode=which;elapsed=0;paused=false;
    for(const id of Object.keys(labels)) $(id).setAttribute('aria-pressed',String(id===mode));
    paint();
  }
  function step(dir){
    tick(performance.now());paused=true;
    elapsed=Math.max(0,elapsed+dir*1000/60);
    elapsed=Math.min(elapsed,timing.durations[mode]);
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
        stages.forEach((n,j)=>{
          ctx.fillText(n+' · E4',columns[j]+5,19);
          ctx.fillText(n+' · E6',columns[j]+118,19);
        });
        let row=28;
        sizes.forEach((h,i)=>{
          const w=Math.round(crop[2]*h/crop[3]);
          for(const id of Object.keys(sources).filter(id=>id!=='bedroom')){
            const texture=canvas(w,h),g=texture.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
            g.drawImage(images[id],...crop,0,0,w,h);scene.textures.addImage(id+h,texture);
          }
          ctx.fillStyle='#4b4136';ctx.font='14px system-ui';ctx.fillText(names[i]+' · '+h+' px',18,row+17);
          const y=row+24,ph=h+14;
          columns.forEach((x,j)=>{
            const panel=cellWidth/2;
            for(const side of [0,1]){
              const left=x+side*panel;
              if(j<2){
                ctx.fillStyle=j?'#363337':'#fffaf2';
                ctx.fillRect(left,y,panel,ph);
              }else{
                const room=images.bedroom,scale=Math.max(panel/room.width,ph/room.height);
                const rw=panel/scale,rh=ph/scale;
                ctx.drawImage(room,(room.width-rw)/2,(room.height-rh)/2,rw,rh,left,y,panel,ph);
              }
              positions.push({x:left+Math.round((panel-w)/2),y:y+ph-6,w,h,column:j,top:y,baseline:side===0});
            }
          });
          row+=ph+29;
        });
        this.textures.addImage('inspection-ground',plate);this.add.image(0,0,'inspection-ground').setOrigin(0);
        positions.forEach(p=>sprites.push(this.add.image(p.x,p.y,'eyes-rest'+p.h).setOrigin(0,1)));
        $('controls').querySelector('fieldset').disabled=false;
        for(const id of Object.keys(labels)) $(id).onclick=()=>restart(id);
        $('short').setAttribute('aria-pressed','true');
        $('replay').onclick=()=>restart(mode);
        $('pause').onclick=()=>{tick(performance.now());if(paused&&elapsed===timing.durations[mode])elapsed=0;paused=!paused;paint();};
        $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
        $('speed').onchange=()=>{tick(performance.now());speed=Number($('speed').value);paint();};
        document.addEventListener('visibilitychange',()=>{stamp=performance.now();});
        // The inspection harness reads completed renders and samples known timeline boundaries.
        window.speechReview={positions,crop,scene,sprites,images,seek(t){paused=true;elapsed=t;stamp=performance.now();paint();},
          get state(){return {mode,elapsed,speed,paused,frame:ThreeStateSpeech.candidate(mode,elapsed),baseline:timing.state(mode,elapsed)};}};
        stamp=performance.now();paint();
      },update(){if(scene){tick(performance.now());paint();}}}
    });
  }catch(err){status.textContent=err.message;}
})();
