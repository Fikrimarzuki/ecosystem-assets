"""Run with the experiments directory and a new output directory as arguments."""
from pathlib import Path
import hashlib,json,sys
import numpy as np
from PIL import Image
from geometry import regions, mask_inputs, raster
from partition import write_partition, feather_core, _save_png_exclusive

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def dump(p,data):
    with p.open('x') as f: json.dump(data,f,indent=2); f.write('\n')
def bbox(b): return list(raster(b).getbbox())

def prepare(experiments,dest):
    sources={
      'original':('m1.1h-b-distinct-painted-character-generation/originals/H2-02.png','5d0fc4212b8ce3f6e5dee5c70e7f72b9ab990c1102ae1b48be3eb29ae55cb506'),
      'derivative':('m1.1i-a-character-preparation/derived/h2-02-transparent-candidate.png','044cf182052e1003b713c76a658c062f03468c2bb4ad6d000ca25595d4f4eb02')}
    for name,(file,digest) in sources.items():
        if sha(experiments/file)!=digest: raise ValueError(f'Input digest mismatch: {name}')
    neutral=Image.open(experiments/sources['derivative'][0]); raw=np.array(Image.open(experiments/sources['original'][0]).convert('RGB'))
    a=np.array(neutral); assert neutral.mode=='RGBA' and neutral.size==(1122,1402)
    dest.mkdir(exist_ok=False,parents=True)
    (dest/'masks').mkdir()
    labels,eyes,mouth,face=regions(a)
    names=['01-static-hair','02-torso-neck','03-head-face','04-eyes-open','05-mouth-neutral']
    stats=write_partition(a,labels,names,dest/'neutral')
    # Independent implementation; read only saved layers, with no restoration of hidden RGB.
    composed=Image.new('RGBA',neutral.size)
    for name in names:
        composed=Image.alpha_composite(composed,Image.open(dest/'neutral'/(name+'.png')))
    diff=np.asarray(composed)!=a
    assert not np.any(diff)
    stats['independent_pillow_differing_channels_RGBA']=diff.sum(axis=(0,1)).tolist()
    stats['source_files_from_experiments']={k:{'file':v[0],'sha256':v[1]} for k,v in sources.items()}
    stats['coordinates']='Native pixels, x right, y down; origin [0,0]. Bounding boxes [left,top,right,bottom), bottom/right exclusive.'
    stats['registration']={'canvas_origin':[0,0],'scale':1,'stable_landmarks_xy':{'visible_brow_inner_end':[668,332],'nose_tip_mark':[578,517],'chin_lower_edge':[567,663]},'neutral_eye_centers_from_patch_bounds':[[ (bbox(x)[0]+bbox(x)[2]-1)/2,(bbox(x)[1]+bbox(x)[3]-1)/2] for x in eyes],'neutral_smile_center_xy':[572,573],
      'blink_region_bboxes':[bbox(x) for x in eyes],'neutral_mouth_bbox':bbox(mouth),'crown_y':15,'waistband_y':1247}
    stats['masks']={};saved={}
    for name,core,safe,n in mask_inputs(a,face,eyes,mouth):
        mat=feather_core(core,safe,n)
        fp=dest/'masks'/(name+'.png')
        _save_png_exclusive(mat,fp)
        mat=np.array(Image.open(fp));support=mat>0;old=eyes[0]|eyes[1] if name=='blink' else mouth
        forbidden=(~face)|(a[:,:,3]!=255)
        # Pixels owned by another facial feature are never editable.
        forbidden|=mouth if name=='blink' else (eyes[0]|eyes[1])
        assert np.all(mat[old]==255) and not np.any(support&forbidden)
        assert np.array_equal(raw[support],a[:,:,:3][support])
        saved[name]=mat
        stats['masks'][name]={'file':'masks/'+fp.name,'sha256':sha(fp),'bbox':bbox(support),'core_bbox':bbox(core),
          'complete_feature_at_255':bool(np.all(mat[old]==255)),'protected_pixels_touched':int((support&forbidden).sum()),
          'original_vs_derivative_rgb_mismatches_inside':int(np.any(raw[support]!=a[:,:,:3][support],axis=1).sum()),
          'core_pixels':int(core.sum()),'feather_radius_px':n,'feather_pixels':int(((mat>0)&(mat<255)).sum()),
          'components_bbox':[bbox(support&(np.arange(mat.shape[1])<570)),bbox(support&(np.arange(mat.shape[1])>=570))] if name=='blink' else [bbox(support)]}
    assert np.all(saved['mouth-wide']>=saved['mouth-small'])
    assert not np.any((saved['blink']>0)&(saved['mouth-wide']>0))
    stats['partial_alpha_preserved']=int(((a[:,:,3]>0)&(a[:,:,3]<255)).sum())
    dump(dest/'verification.json',stats)
if __name__=='__main__':prepare(Path(sys.argv[1]),Path(sys.argv[2]))
