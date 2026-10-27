"""Register an edit of the 600 px neutral face crop, then blend within the B0 envelope."""
from pathlib import Path
import json,sys
import numpy as np
from PIL import Image,ImageFilter

P=Path(__file__).resolve().parents[1]
N=P.parent/'b0'
BOX=(260,155,860,755)
def bbox(a):
    y,x=np.where(a);return [int(x.min()),int(y.min()),int(x.max()+1),int(y.max()+1)]
def morph(a,n,dilate=True):
    filt=ImageFilter.MaxFilter(n) if dilate else ImageFilter.MinFilter(n)
    return np.array(Image.fromarray(a.astype(np.uint8)*255).filter(filt))>0
def rgb(im):return np.asarray(im.convert('RGB')).astype(float)
def rect(shape,box):
    res=np.zeros(shape,bool);x,y,r,b=box;res[y:b,x:r]=True;return res
def register(neutral,gen):
    # Find integer offsets around unchanged landmarks after returning to source scale.
    anchors={'visible brow':(445,182),'nose':(315,210+155),'chin':(308,510),'fringe edge':(305,133),'right ear':(546,380)}
    results={}
    for name,(x,y) in anchors.items():
        patch=neutral[y-9:y+10,x-12:x+13]
        matches=[]
        for dy in range(-8,9):
            for dx in range(-8,9):
                other=gen[y+dy-9:y+dy+10,x+dx-12:x+dx+13]
                delta=other-patch
                score=np.mean(np.abs(delta-np.median(delta,axis=(0,1))))+.015*(abs(dx)+abs(dy))
                matches.append((score,dx,dy))
        score,dx,dy=min(matches)
        results[name]={'neutral_xy':[x+260,y+155],'dx':dx,'dy':dy,'score':round(float(score),2)}
    shift=np.rint(np.median([[r['dx'],r['dy']] for r in results.values()],axis=0)).astype(int)
    return results,shift
def transfer(gen,src,core,m,window,bright,kind):
    # Fit intact expression paint inside the hard interior. The rest of the painting stays fixed.
    x0,y0,x1,y1=window
    pigment=rect(m.shape,window)&bright
    box=bbox(pigment); y,x=np.where(pigment)
    center=np.array([(box[0]+box[2]-1)/2,(box[1]+box[3]-1)/2])
    tx,ty=([448-260,454-155] if kind=='left' else [699-260,454-155]) if kind in ('left','right') else [572-260,573-155]
    safe=morph(core,3,False)
    choices=[]
    for scale in (1.,.98,.96,.94,.92,.90,.86,.82,.78,.74,.70,.66,.62,.58,.54,.50):
        for oy in range(-3,4):
            for ox in range(-3,4):
                xx=np.rint((x-center[0])*scale+tx+ox).astype(int)
                yy=np.rint((y-center[1])*scale+ty+oy).astype(int)
                if np.all(safe[yy,xx]):choices.append((scale,-(ox*ox+oy*oy),ox,oy))
        if choices:break
    if not choices:raise ValueError('Expression paint does not fit')
    scale,_,ox,oy=max(choices)
    target=[tx+ox,ty+oy]
    transform=(1/scale,0,center[0]-target[0]/scale,0,1/scale,center[1]-target[1]/scale)
    # Translate the generated ink separately from the already registered surrounding
    # skin. Use another small patch of this same generated skin for the portion
    # uncovered behind the stroke. A soft skirt avoids a rectangular splice.
    mapped=Image.fromarray(np.uint8(morph(pigment,3))*255).transform((600,600),Image.Transform.AFFINE,transform,Image.Resampling.NEAREST)
    feature=np.array(mapped)>0
    rigid=rgb(Image.fromarray(np.uint8(gen)).transform((600,600),Image.Transform.AFFINE,transform,Image.Resampling.BICUBIC))
    def soft(bits, radius):
        inner=Image.fromarray(bits.astype(np.uint8)*255)
        return np.maximum(bits,np.asarray(inner.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(radius)))/255.)[:,:,None]
    if kind in ('left','right'):
        erase=soft(morph(pigment,3),2)
        # The band above each closed lid is bare peach in this face crop.
        skin=np.roll(gen,38,axis=0)
        bg=gen*(1-erase)+skin*erase
        place=soft(feature,1.0)
        paint=bg*(1-place)+rigid*place
    else:
        paint=rigid
    ring=morph(m>0,13)&~(m>0)
    def peach(a):return (a[:,:,0]>240)&(a[:,:,1]>180)&(a[:,:,1]<211)&(a[:,:,2]>127)&(a[:,:,2]<170)
    witness=ring&peach(src)&peach(gen)
    if witness.sum()<30:raise ValueError('Insufficient unchanged peach for colour matching')
    offset=np.median((src-gen)[witness],axis=0)
    corrected=np.clip(paint+offset,0,255)
    # Match the surface at the join. Solve a screened harmonic extension of
    # the measured outer-ring RGB residual; restrict it to the interior and
    # leave the new expression pigment intact.
    bb=bbox(m>0); xx,yy,rr,bbot=bb
    roi=np.s_[yy-2:bbot+2,xx-2:rr+2]
    inside=(m[roi]>0)
    seed=np.clip(src[roi]-corrected[roi],-50,50)
    field=np.where(inside[:,:,None],0.,seed)
    for step in range(110):
        avg=.245*(np.roll(field,1,0)+np.roll(field,-1,0)+np.roll(field,1,1)+np.roll(field,-1,1))
        field[inside]=avg[inside]
    field[feature[roi]]=0
    corrected[roi]=np.clip(corrected[roi]+field,0,255)
    alpha=m[:,:,None]/255.
    out=np.uint8(np.rint(src*(1-alpha)+corrected*alpha))
    return out,{'raw_pigment_bbox_crop_xyxy':box,'registered_pigment_center_xy':[target[0]+260,target[1]+155],
       'feature_uniform_scale':scale,'local_rgb_offset':offset.tolist(),'skin_witness_pixels':int(witness.sum()),
       'surface_match_iterations':110,'feature_bbox_xyxy':[i+[260,155,260,155][k] for k,i in enumerate(bbox(np.array(mapped)>0))]}
def main(stem,name):
    base=Image.open(N/'neutral/composite.png');src=rgb(base.crop(BOX))
    im=Image.open(P/'originals'/(stem+'.png'));gen=rgb(im.resize((600,600),Image.Resampling.LANCZOS))
    anchors,shift=register(src,gen)
    gen=np.roll(gen,(-shift[1],-shift[0]),axis=(0,1))
    mask=np.array(Image.open(N/'masks'/(name+'.png')).crop(BOX))
    windows=[('left',[119,282,255,337]),('right',[361,282,501,337])] if name=='blink' else [('mouth',[241,375,386,479])]
    out=src.copy();parts=[]
    for k,window in windows:
        m=mask.copy()
        if k=='left':m[:,310:]=0
        if k=='right':m[:,:310]=0
        if name=='blink':ink=(gen[:,:,0]<180)&(gen[:,:,1]<112)
        else:ink=(gen[:,:,1]<152)&(gen[:,:,0]<245)
        edited,part=transfer(gen,src,m==255,m,window,ink,k)
        out[m>0]=edited[m>0];parts.append(part)
    raw=np.array(base); before=raw.copy();raw[155:755,260:860,:3]=out.astype(np.uint8)
    dest=P/'candidates'/(name+'.png');Image.fromarray(raw).save(dest)
    actual=np.array(Image.open(dest));diff=np.abs(actual.astype(int)-before)
    M=np.array(Image.open(N/'masks'/(name+'.png')))
    assert not diff[M==0].any() and not diff[:,:,3].any()
    # Gradients across adjacent horizontal/vertical pixel pairs which straddle the outer edge.
    metrics={}
    for desc,arr in [('neutral',before),('candidate',actual)]:
        grad=[]
        for ax in [0,1]:
            maskpair=np.diff((M>0).astype(int),axis=ax)!=0
            grad.extend(np.max(np.abs(np.diff(arr[:,:,:3].astype(int),axis=ax)),axis=2)[maskpair])
        metrics[desc]=dict(zip(['median','p95','max'],[float(x) for x in np.percentile(grad,[50,95,100])]))
    report={'output':dest.name,'generation':stem,'generator_size':im.size,'source_crop':BOX,'registration_samples':anchors,
        'crop_sampling_shift':shift.tolist(),'parts':parts,'changed_pixels':int(np.any(diff!=0,axis=2).sum()),
        'outside_mask_changed_pixels':int(np.any(diff[M==0]!=0,axis=1).sum()),'alpha_changed_pixels':int(np.count_nonzero(diff[:,:,3])),
        'boundary_step_max_RGB_channel':metrics}
    (P/'evidence'/(name+'-integration.json')).write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report))
if __name__=='__main__':main(*sys.argv[1:])
