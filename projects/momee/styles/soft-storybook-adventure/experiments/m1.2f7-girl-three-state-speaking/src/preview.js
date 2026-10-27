async function showCharacter(character, clips) {
  const $=id=>document.getElementById(id);
  const status=$('status');
  const {sample, resolveFrame, placement, Playhead}=FamilyFace;
  const bedroom='../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png';
  const sizes=character.heights, names=['Desktop','Phone portrait','Landscape with dialogue'];
  const stages=['Cream','Charcoal','Bedroom'], positions=[];
  const {x,y,width:sw,height:sh}=character.crop, crop=[x,y,sw,sh];
  const panelWidth=Math.max(113,...sizes.map(h=>placement(character,h,0,0).w+12));
  const cellWidth=2*panelWidth, columns=stages.map((_,i)=>10+i*(cellWidth+11));
  const width=columns.at(-1)+cellWidth+10,height=Math.max(680,28+sizes.reduce((sum,h)=>sum+h+43,0));
  let mode='short', stamp=performance.now(), painted='', statusText='', scene;
  document.querySelector('h1').firstChild.nodeValue=character.name+' ';
  const clock=new Playhead(clips[mode].duration);
  const blink=character.blinkOverride?.schedule;
  function pair(){
    return {baseline:sample(clips[mode],clock.elapsed,blink,'expressive'),
            frame:sample(clips[mode],clock.elapsed,blink)};
  }
  const sprites=[];
  const labels={short:'Short utterance',long:'Long utterance',blink:'Single blink',auto:'Automatic blink',combined:'Speech and blink'};
  function tick(now){
    if(!document.hidden) clock.advance(now-stamp);
    stamp=now;
  }
  function paint(){
    const {baseline,frame}=pair();
    const key=baseline+'|'+frame;
    if(key!==painted){
      sprites.forEach((sprite,i)=>{
        const p=positions[i],pose=p.baseline?baseline:frame;
        resolveFrame(character,pose);
        sprite.setTexture(pose+p.h);
      });
      painted=key;
    }
    const current=labels[mode]+' · '+frame.replace('/',' eyes · ')+' · '+(clock.paused?'Paused at '+Math.round(clock.elapsed)+' ms':'Playing');
    if(current!==statusText){status.textContent=current;statusText=current;}
    if($('pause').textContent!==(clock.paused?'Resume':'Pause')) $('pause').textContent=clock.paused?'Resume':'Pause';

  }
  function restart(which){
    stamp=performance.now();mode=which;clock.replay(clips[mode].duration);
    for(const id of Object.keys(labels)) $(id).setAttribute('aria-pressed',String(id===mode));
    paint();
  }
  function step(dir){
    tick(performance.now());clock.step(dir);
    paint();
  }
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  try{
    if(globalThis.Phaser?.VERSION!=='4.2.1')throw Error('Phaser 4.2.1 is required from the sibling app-momee checkout.');
    const images={};
    const sources=Object.fromEntries(Object.keys(character.frames).map(p=>[p,resolveFrame(character,p).path]));
    sources.bedroom=bedroom;
    await Promise.all(Object.entries(sources).map(async([id,url])=>{
      const img=new Image();img.src=url;await img.decode();images[id]=img;
      if(id!=='bedroom' && (img.width!==character.canvas[0]||img.height!==character.canvas[1]))throw Error('Unexpected registered dimensions');
    }));
    Object.assign($('stage').style,{width:width+'px',height:height+'px'});
    new Phaser.Game({type:Phaser.CANVAS,width,height,parent:'stage',banner:false,audio:{noAudio:true},fps:{target:60},
      scene:{create(){
        scene=this;
        Object.assign(this.game.canvas.style,{width:width+'px',height:height+'px'});
        const plate=canvas(width,height),ctx=plate.getContext('2d');ctx.fillStyle='#f8f3e9';ctx.fillRect(0,0,width,height);
        ctx.fillStyle='#4b4136';ctx.font='600 15px system-ui';
        stages.forEach((n,j)=>{
          ctx.fillText(n+' · F5',columns[j]+5,19);
          ctx.fillText(n+' · F7',columns[j]+panelWidth+5,19);
        });
        let row=28;
        sizes.forEach((h,i)=>{
          const {w}=placement(character,h,0,0);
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
              positions.push({...placement(character,h,left+panel/2,y+ph-6),column:j,top:y,baseline:side===0});
            }
          });
          row+=ph+29;
        });
        this.textures.addImage('inspection-ground',plate);this.add.image(0,0,'inspection-ground').setOrigin(0);
        positions.forEach(p=>sprites.push(this.add.image(p.x,p.y,'open/resting'+p.h).setOrigin(0,1)));
        $('controls').querySelector('fieldset').disabled=false;
        for(const id of Object.keys(labels)){
          const clip=clips[id];
          const mouths=clip.beats.length?['resting','ordinary','expressive']:['resting'];
          const eyes=clip.blink==='none'?['open']:['open','closed'];
          const supported=eyes.every(eye=>mouths.every(mouth=>character.frames[eye+'/'+mouth]));
          $(id).disabled=!supported;
          if(supported) $(id).onclick=()=>restart(id);
        }
        const initial=Object.keys(labels).find(id=>!$(id).disabled);
        if(!initial){
          status.textContent=character.name+' has no registered expression pair for these clips.';
          $('controls').querySelector('fieldset').disabled=true;
          return;
        }
        mode=initial;clock.duration=clips[mode].duration;
        $(mode).setAttribute('aria-pressed','true');
        $('replay').onclick=()=>restart(mode);
        $('pause').onclick=()=>{tick(performance.now());clock.toggle();paint();};
        $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
        $('speed').onchange=()=>{tick(performance.now());clock.speed=Number($('speed').value);paint();};
        document.addEventListener('visibilitychange',()=>{stamp=performance.now();});
        // The inspection harness reads completed renders and samples known timeline boundaries.
        window.familyReview={positions,crop,scene,sprites,images,seek(t){clock.seek(t);stamp=performance.now();paint();},
          get state(){return {mode,elapsed:clock.elapsed,speed:clock.speed,paused:clock.paused,...pair()};}};
        stamp=performance.now();paint();
      },update(){if(window.familyReview){tick(performance.now());paint();}}}
    });
  }catch(err){status.textContent=err.message;}
}

