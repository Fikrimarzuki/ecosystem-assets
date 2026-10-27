from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import sys
p=Path(__file__).resolve().parents[1]; gate=len(sys.argv)>1; prefix='gate1-' if gate else ''
ids=['neutral','blink'] if gate else ['neutral','blink','mouth-small','mouth-wide']
labs={'neutral':'Neutral','blink':'Blink','mouth-small':'Small-open','mouth-wide':'Wide-open'}
def img(i):return Image.open(p.parent/'b0/neutral/composite.png' if i=='neutral' else p/'candidates'/(i+'.png'))
def label(im,xy,txt,size=15,head=False):
    font=ImageFont.truetype('/System/Library/Fonts/Supplemental/'+('Georgia.ttf' if head else 'Arial.ttf'),size)
    ImageDraw.Draw(im).text(xy,txt,font=font,fill='#50382b')
def sheet(w,h,title,note):
    o=Image.new('RGB',(w,h),'#faf6ef');label(o,(20,12),title,24,True);label(o,(20,49),note,14);return o
def place(o,im,cx,y):o.paste(im,(round(cx-im.width/2),y),im)
def save(o,name):o.save(p/'review'/(prefix+name+'.png'))
w=270*len(ids)+40;o=sheet(w,835,'H2-02  ·  Expression comparison','Gameplay height is measured from crown to waistband.')
for j,i in enumerate(ids):
    cx=20+270*j+135;im=img(i)
    label(o,(cx-56,83),labs[i],19,True)
    face=im.crop((265,180,845,695));place(o,face.resize((260,231),Image.Resampling.LANCZOS),cx,120)
    for h,y in [(160,391),(128,581),(96,735)]:
        t=im.crop((0,15,1122,1247));place(o,t.resize((round(1122*h/1232),h),Image.Resampling.LANCZOS),cx,y)
for h,y in [(160,365),(128,555),(96,709)]:label(o,(17,y),f'{h} px',14)
save(o,'comparison')
o=sheet(len(ids)*458+20,634,'Native face details','Native face crops above. Enlarged eyelid and mouth details below.')
for j,i in enumerate(ids):
    cx=239+458*j;im=img(i);label(o,(cx-70,76),labs[i],19,True)
    place(o,im.crop((354,330,787,631)),cx,111)
    # Insets at 2x: one eyelid and the full mouth.
    eye=im.crop((378,378,515,507));mouth=im.crop((504,532,640,611))
    place(o,eye.resize((205,194),Image.Resampling.NEAREST),cx-114,423)
    place(o,mouth.resize((230,134),Image.Resampling.NEAREST),cx+105,455)
save(o,'details')
