from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageFilter
from pathlib import Path
import sys
p=Path(sys.argv[1]);src=Image.open(sys.argv[2]);dst=Image.open(p/'neutral/composite.png')
rev=p/'review';rev.mkdir()
ink='#3c302b';paper='#faf6f1';grey='#655c57'
def text(im,xy,s,size=16,heading=False):
    font=ImageFont.truetype('/System/Library/Fonts/Supplemental/'+('Georgia.ttf' if heading else 'Arial.ttf'),size)
    ImageDraw.Draw(im).text(xy,s,fill=ink if heading else grey,font=font)
def canvas(size,title,sub):
    im=Image.new('RGB',size,paper)
    text(im,(20,12),title,25,True);text(im,(20,52),sub,15);return im
def save(im,name):
    with (rev/(name+'.png')).open('xb') as f:im.save(f,format='PNG')
def panel(frame,w,h,bg):
    im=Image.new('RGBA',(w,h),bg);t=frame.copy();t.thumbnail((w,h),Image.Resampling.LANCZOS);im.alpha_composite(t,((w-t.width)//2,0));return im
sheet=canvas((1200,468),'Neutral on light and dark','M1.1i-A and the reopened B0 composite at the same scale. The dark ground exposes the dry-brush silhouette.')
for i,(im,txt,col) in enumerate([(src,'A · light','#f8f0e5'),(dst,'B0 · light','#f8f0e5'),(src,'A · dark','#372a2a'),(dst,'B0 · dark','#372a2a')]):
    x=18+i*294;sheet.paste(panel(im,280,335,col),(x,85));text(sheet,(x,432),txt)
save(sheet,'light-dark')

sheet=canvas((1120,575),'Neutral at gameplay size','Each pair shows the A derivative first and the B0 composite second. View at 100% for the stated pixel sizes.')
for row,col in enumerate(('#f8f0e5','#372a2a')):
    for i,h in enumerate((160,128,96)):
        x=22+362*i;y=88+row*236
        bg=Image.new('RGBA',(350,190),col)
        for k,im in enumerate((src,dst)):
            crop=im.crop((0,15,1122,1302))
            scale=h/(1247-15)
            t=crop.resize((round(1122*scale),round(crop.height*scale)),Image.Resampling.LANCZOS)
            bg.alpha_composite(t,(round((k+.5)*175-t.width/2),7))
        sheet.paste(bg,(x,y));text(sheet,(x,y+196),f'{h} px crown to waistband     A   /   B0')
save(sheet,'gameplay')

crop=(354,345,787,615); size=((crop[2]-crop[0])*2,(crop[3]-crop[1])*2)
s=canvas((1794,674),'Face detail at 200%','Nearest-neighbour enlargement preserves the original pixel edges. Compare the eye whites, iris edges, blush and mouth stroke.')
for j,(im,title) in enumerate(((src,'A · transparent derivative'),(dst,'B0 · recomposed neutral'))):
    x=20+j*887;s.paste(im.crop(crop).resize(size,Image.Resampling.NEAREST),(x,83));text(s,(x,633),title)
save(s,'face-detail')

s=canvas((1240,727),'Replacement boundaries','Cyan marks the outermost nonzero pixels. Yellow marks the full-strength core boundary. The paint between them receives the feather.')
for j,name in enumerate(('blink','mouth-small','mouth-wide')):
    m=Image.open(p/'masks'/(name+'.png')); c=(355,362,790,522) if j==0 else (494,505,643,635)
    watch=dst.crop(c).convert('RGB')
    tile=m.crop(c)
    for band,colour in ((tile.point(lambda x:255 if x>0 else 0),'#007f9c'),(tile.point(lambda x:255 if x==255 else 0),'#ffe456')):
        line=ImageChops.subtract(band,band.filter(ImageFilter.MinFilter(3)))
        watch.paste(colour,(0,0,watch.width,watch.height),line)
    if j==0:
        s.paste(watch.resize((870,320),Image.Resampling.NEAREST),(20,85));text(s,(905,95),'Closed-eye replacement',19,True);text(s,(905,129),'Separate left and right islands.')
    else:
        x=20+600*(j-1);s.paste(watch.resize((298,260),Image.Resampling.NEAREST),(x,434));text(s,(x+315,448),name.replace('-',' ').title(),19,True)
save(s,'mask-detail')

s=canvas((1250,394),'Neutral layer ownership','Each visible pixel belongs to one layer. Transparent areas expose the grey display ground.')
for i,file in enumerate(sorted((p/'neutral').glob('0*.png'))):
    x=15+245*i; s.paste(panel(Image.open(file),230,252,'#c2bbb4'),(x,84));text(s,(x,349),file.stem)
save(s,'layer-ownership')
