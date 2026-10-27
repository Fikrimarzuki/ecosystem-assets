"""Review composites from untouched sources. Coordinates and dimensions are in source pixels."""
from pathlib import Path
import json, random
from PIL import Image, ImageDraw, ImageFont, ImageOps

P = Path(__file__).resolve().parents[1]
R, E = P / 'review', P / 'evidence'
T = Image.Resampling.LANCZOS
PAPER, INK, MUTED = '#fbf7ef', '#392a22', '#66584c'
FONT = Path('/System/Library/Fonts/Supplemental')
def font(size, bold=False, serif=False):
    return ImageFont.truetype(str(FONT / (('Georgia' if serif else 'Arial') + (' Bold' if bold else '') + '.ttf')), size)
def label(im,xy,s,size=14,bold=False,colour=INK):
    ImageDraw.Draw(im).text(xy,s,font=font(size,bold),fill=colour)
def sheet(w,h,title,sub):
    im=Image.new('RGB',(w,h),PAPER)
    ImageDraw.Draw(im).text((24,13),title,font=font(23,serif=True),fill=INK)
    label(im,(24,47),sub,13,colour=MUTED)
    ImageDraw.Draw(im).line((24,72,w-24,72),fill='#d8cbbb')
    return im
def load(f): return Image.open(f).convert('RGBA')
def at_height(im,h):
    return im.resize((round(h*im.width/im.height),h),T)
def place(im,t,cx,y):
    im.paste(t,(round(cx-t.width/2),round(y)),t)
def save(im,name): im.save(R/(name+'.png'))

inspect=json.loads((E/'inspection.json').read_text())
ids=sorted(inspect)
short=['H1-01-R2','H2-02-R2']
history=['Candidate B','M1.1g A','M1.1g B','M1.1g C']
g=next(P.parent.glob('m1.1g-*'))
e=next(P.parent.glob('m1.1e-*'))
old=json.loads((g/'comparison/crops-and-scales.json').read_text())['items']
old=[old[0],*old[-3:],old[1]]
names=history+['M1.1e v1']
source={id:P/'originals'/(id+'.png') for id in ids}
source.update(dict(zip(names,[P/'inputs/candidate-b.png',*(g/i['source'] for i in old[1:4]),e/'painted/mom-neutral-painted-v1.png'])))
chin=dict(zip(names,[253,835,815,842,836]))
meta=dict(zip(names,old))
def xywh(im,box):
    x,y,w,h=box; return im.crop((x,y,x+w,y+h))
def figure(id,h):
    return at_height(load(E/'review-figures'/(id+'.png')),h)
def full_waist(id,h):
    m=inspect[id]['landmarks']; raw=load(source[id])
    return at_height(raw.crop((0,m['top'],raw.width,m['waist'])),h)
def matched(id,head):
    box=meta[id]['figure']
    t=xywh(load(source[id]),box)
    return at_height(t,round(t.height*head/(chin[id]-box[1])))
head_fraction=sum((inspect[i]['landmarks']['chin']-inspect[i]['landmarks']['top'])/
                  (inspect[i]['landmarks']['waist']-inspect[i]['landmarks']['top']) for i in short)/2
for h in (128,96,160):
    tiles=[figure(i,h) for i in short]+[matched(i,round(h*head_fraction)) for i in history]
    out=sheet(1056,120+max(t.height for t in tiles),f'Mom at {h} px',f'Crown to waistband at 1:1 pixels. Historical busts share the finalists’ mean head height of {round(h*head_fraction)} px.')
    for n,(id,t) in enumerate(zip(short+history,tiles)):
        cx=96+172*n;place(out,t,cx,84);label(out,(cx-60,out.height-25),id,14,True)
    save(out,'directions-'+str(h))

for family in ['H1','H2']:
    group=[id for id in ids if id.startswith(family)]
    group=sorted(group,key=lambda id:(len(id)>5,id))
    out=sheet(1540,624,('Line and wash' if family=='H1' else 'Shape-first gouache'),'Initials and focused revisions on their generated grounds. Top row 128 px, bottom row 320 px, crown to waistband.')
    for n,id in enumerate(group):
        cx=162+n*304
        place(out,full_waist(id,128),cx,95)
        place(out,full_waist(id,320),cx,250)
        label(out,(cx-92,584),id+('  ·  text only' if id=='H2-03' else ''),16,True)
    save(out,family+'-variations')

def detail(id,part):
    im=load(source[id])
    if id in ids:
        m=inspect[id]['landmarks']; eye=m['eye']
        box=(300,eye-179,535,425) if part=='face' else (372,eye-69,395,138)
        if id=='H2-03':
            box=(315,eye-165,495,380) if part=='face' else (376,eye-63,375,126)
    else: box=meta[id][part if part=='face' else 'eyes']
    return xywh(im,box)
for part in ('face','eyes'):
    out=sheet(1116,605 if part=='face' else 404,'Face comparison' if part=='face' else 'Eye comparison',
              'Same display height per crop. Candidate B is enlarged from a 294 × 351 px source portrait.')
    for n,id in enumerate(short+history):
        cx=200+n%3*358; y=88+n//3*(255 if part=='face' else 154)
        tile=at_height(detail(id,part),204 if part=='face' else 104)
        place(out,tile,cx,y);label(out,(cx-135,y+tile.height+7),id,15,True)
    save(out,part+'-comparison')

# Native crops retain one source pixel per sheet pixel across media.
out=sheet(1250,740,'At original pixel size','Each panel is a 360 × 240 px crop at 100%. Candidate B has its original, smaller source extent.')
for n,id in enumerate(short+history):
    im=load(source[id]);cx=214+(n%3)*410; y=90+(n//3)*310
    if id=='Candidate B': tile=im.crop((0,22,294,262))
    elif id in ids:
        tile=im.crop((365,305,725,545))
    else:
        x,ey,w,h=meta[id]['eyes'];tile=im.crop((x-20,ey+h//2-120,x+340,ey+h//2+120))
    place(out,tile,cx,y);label(out,(cx-146,y+252),id,15,True)
save(out,'native-detail')

out=sheet(1056,510,'The earlier painted Mom','M1.1e Painted Candidate v1 beside the two recommendations. Matched head height above, enlarged eye detail below.')
for n,id in enumerate([short[0],'M1.1e v1',short[1]]):
    cx=184+344*n;t=figure(id,160) if id in ids else matched(id,round(160*head_fraction))
    place(out,t,cx,94);place(out,at_height(detail(id,'eyes'),96),cx,309);label(out,(cx-114,431),id,16,True)
save(out,'supplement-m11e')

# Common matte and footprint keep the generated background from serving as a blind-sort cue.
key={}
for h,seed in [(128,7046),(96,5213)]:
    mixed=ids.copy();random.Random(seed).shuffle(mixed)
    out=sheet(854,132+2*(h+45),f'Sort the paintings · {h} px','Group the ten letters into two painting styles. Record both groups before opening the key.')
    key[h]={}
    for n,id in enumerate(mixed):
        letter=chr(65+n); key[h][letter]=id
        cx=94+n%5*166;y=94+n//5*(h+45)
        place(out,figure(id,h),cx,y);label(out,(cx-5,y+h+8),letter,15,True)
    save(out,'blind-'+str(h))
(E/'blind-key.json').write_text(json.dumps(key,indent=2)+'\n')

roomfile=P.parents[3]/'review/m1.0h/bedroom-composition-study-v2.room-only.@1x.png'
room=load(roomfile)
# Use a single identical bedroom crop for every panel.
room_box=(int(room.width*.37),int(room.height*.30),int(room.width*.57),int(room.height*.65))
bg=ImageOps.fit(room.crop(room_box),(152,140),method=T)
out=sheet(1090,88+len(ids)*148,'Colour in the bedroom','128 px from crown to waistband. Display mattes use the sampled blue. All room panels show the same crop.')
for n,id in enumerate(ids):
    y=85+n*148;label(out,(26,y+58),id,17,True)
    for j,(name,colour) in enumerate([('Cream','#f8f0e5'),('White','#ffffff'),('Bedroom',None)]):
        tile=Image.new('RGBA',(152,140),colour) if colour else bg.copy()
        place(tile,figure(id,128),76,6)
        x=190+j*294;out.paste(tile,(x,y));label(out,(x+160,y+60),name,13)
save(out,'backgrounds')

master=load(P.parent.parent/'references/momee-soft-storybook-master-reference-v1.png')
boy=master.crop((313,147,450,400))
# Keep the reference paper behind the child. Match the card paper at outer margins.
out=sheet(1230,720,'Mom beside the master Boy','Nominal heights 290 and 200 units. Pair waistbands align. Boy is full length and Mom is cropped at her waist.')
for n,id in enumerate(ids):
    cx=33+n%5*241;y=98+n//5*298
    tile=Image.new('RGB',(215,232),'#f8f0e5')
    boy_tile=at_height(boy,round(128/0.49*200/290))
    boy_waist=(243-62)/(315-62)*boy_tile.height
    # Landmark in the Boy location crop: shirt hem y=242, crown y=63, soles y=315.
    waistline=136
    place(tile,boy_tile,54,waistline-boy_waist)
    place(tile,figure(id,128),156,waistline-128)
    out.paste(tile,(cx,y));label(out,(cx+7,y+240),id,15,True)
save(out,'family-scale')

out=sheet(1456,94+5*228,'All ten paintings at gameplay size','Within each cell, read left to right at 160, 128 and 96 px. Review mattes use the requested flat sky-blue #b0cde1.')
for n,id in enumerate(sorted(ids,key=lambda x:(x[:2],len(x)>5,x))):
    col=n//5;row=n%5; x=24+col*712;y=91+row*228
    for j,h in enumerate((160,128,96)):
        tile=Image.new('RGB',(196,172),'#b0cde1')
        place(tile,figure(id,h),98,6)
        out.paste(tile,(x+j*202,y))
    label(out,(x,y+177),id,16,True)
save(out,'all-gameplay-sizes')

out=sheet(820,435,'Family height on a shared floor','Mom is cropped at the waistband. The guide continues to her implied feet at 290 units. The Boy stands at 200 units.')
for idx,id in enumerate(short):
    x=25+idx*390; top=96; total=round(128/.49); floor=top+total
    ImageDraw.Draw(out).line((x+18,floor,x+340,floor),fill='#cbb9a6')
    boy_tile=at_height(boy,round(total*200/290))
    place(out,boy_tile,x+86,floor-boy_tile.height)
    place(out,figure(id,128),x+244,top)
    for y in range(top+134,floor,10):
        ImageDraw.Draw(out).line((x+244,y,x+244,min(y+4,floor)),fill='#a99b88')
    label(out,(x+165,floor+14),id,16,True)
save(out,'family-floor')

# Whole source frames at native resolution, including the waistband below the sizing landmark.
out=sheet(3490,3070,'Full frames at original resolution','View at 100% to inspect line joins, wash boundaries, dry-brush edges and the waistband. The smaller Candidate B crop retains its native resolution.')
for n,id in enumerate(short+history):
    col=n%3;row=n//3; x=34+col*1150;y=87+row*1484
    raw=load(source[id]);place(out,raw,x+561,y)
    label(out,(x,y+1410),id,24,True)
save(out,'full-detail')
