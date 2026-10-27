(async () => {
  const $=id=>document.getElementById(id);
  const status=$('status');
  const { character, modes, sample, resolveFrame, placement, Playhead } = GirlSpeech;
  const poses=Object.keys(character.frames);
  const sources=Object.fromEntries(poses.map(pose=>[pose,resolveFrame(character,pose).path]));
  sources.bedroom='../../../../review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png';
  const sizes=character.heights, names=['Desktop','Phone portrait','Landscape with dialogue'];
  const stages=['Cream','Charcoal','Bedroom'], positions=[];
  const {x,y,width:sw,height:sh}=character.crop;
  const crop=[x,y,sw,sh], width=720, height=680;
  const cellWidth=226, columns=[10,247,484];
  let mode='rest';
  const clock=new Playhead(modes.rest.duration);
  let stamp=performance.now(), painted='', statusText='', scene;
  const sprites=[];
  function tick(now){
    if(!document.hidden) clock.advance(now-stamp);
    stamp=now;
  }
  function paint(){
    const frame=sample(modes[mode],clock.elapsed);
    const {elapsed,paused}=clock;
    if(frame!==painted){
      sprites.forEach((s,i)=>s.setTexture(frame+positions[i].h));
      painted=frame;
    }
    const current=$(mode).textContent+' · '+(frame.startsWith('closed')?'Eyes closed':'Eyes open')+' · '+(frame.endsWith('resting')?'Resting smile':'Original smile')+' · '+(paused?'Paused at '+Math.round(elapsed)+' ms':'Playing');
    if(current!==statusText){status.textContent=current;statusText=current;}
    if($('pause').textContent!==(paused?'Resume':'Pause')) $('pause').textContent=paused?'Resume':'Pause';
  }
  function restart(which){
    stamp=performance.now();mode=which;clock.replay(modes[mode].duration);
    if(mode==='rest')clock.seek(0);
    for(const id of Object.keys(modes)) $(id).setAttribute('aria-pressed',String(id===mode));
    for(const id of ['prev','next','replay','pause']) $(id).disabled=mode==='rest';
    paint();
  }
  function step(dir){
    tick(performance.now());
    clock.step(dir);
    paint();
  }
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  try{
    if(globalThis.Phaser?.VERSION!=='4.2.1')throw Error('Phaser 4.2.1 is required from the sibling app-momee checkout.');
    const images={};
    await Promise.all(Object.entries(sources).map(async([id,url])=>{
      const img=new Image();img.src=url;await img.decode();images[id]=img;
      if(id!=='bedroom' && (img.width!==character.canvas[0]||img.height!==character.canvas[1]))throw Error('Unexpected registered dimensions');
    }));
    new Phaser.Game({type:Phaser.CANVAS,width,height,parent:'stage',banner:false,audio:{noAudio:true},fps:{target:60},
      scene:{create(){
        scene=this;
        const plate=canvas(width,height),ctx=plate.getContext('2d');ctx.fillStyle='#f8f3e9';ctx.fillRect(0,0,width,height);
        ctx.fillStyle='#4b4136';ctx.font='600 15px system-ui';
        stages.forEach((n,j)=>ctx.fillText(n,columns[j]+8,19));
        let row=28;
        sizes.forEach((h,i)=>{
          const w=placement(character,h,0,0).w;
          for(const id of poses){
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
            positions.push({...placement(character,h,x+cellWidth/2,y+ph-6),column:j,top:y});
          });
          row+=ph+29;
        });
        this.textures.addImage('inspection-ground',plate);this.add.image(0,0,'inspection-ground').setOrigin(0);
        positions.forEach(p=>sprites.push(this.add.image(p.x,p.y,'open/resting'+p.h).setOrigin(0,1)));
        $('controls').querySelector('fieldset').disabled=false;
        for(const id of Object.keys(modes)) $(id).onclick=()=>restart(id);
        $('replay').onclick=()=>restart(mode);
        $('pause').onclick=()=>{tick(performance.now());clock.toggle();paint();};
        $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
        $('speed').onchange=()=>{tick(performance.now());clock.speed=Number($('speed').value);paint();};
        document.addEventListener('visibilitychange',()=>{stamp=performance.now();});
        // The inspection harness reads completed renders and samples known timeline boundaries.
        window.speechReview={positions,crop,scene,sprites,images,seek(t){clock.seek(t);stamp=performance.now();paint();},
          get state(){const {elapsed,speed,paused}=clock;return {mode,elapsed,speed,paused,frame:painted};}};
        restart('rest');
      },update(){if(scene){tick(performance.now());paint();}}}
    });
  }catch(err){status.textContent=err.message;}
})();
