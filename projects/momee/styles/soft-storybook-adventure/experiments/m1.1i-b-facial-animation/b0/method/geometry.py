"""Original-coordinate neutral paint partition and expression edit envelopes."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

def raster(bits):
    return Image.fromarray(bits.astype('uint8') * 255)

def expand(bits, radius=1):
    return np.asarray(raster(bits).filter(ImageFilter.MaxFilter(2 * radius + 1))) > 0

def connected(bits, seed):
    image = raster(bits).copy()
    assert image.getpixel(seed) == 255, seed
    ImageDraw.floodfill(image, seed, 128)
    return np.asarray(image) == 128

def fill_holes(bits):
    image = raster(bits).copy()
    ImageDraw.floodfill(image, (0,0), 128)
    return np.asarray(image) != 128

def polygon(points, shape):
    image = Image.new('L', shape[::-1])
    ImageDraw.Draw(image).polygon(points,fill=255)
    return np.asarray(image)>0

def regions(rgba):
    h,w=rgba.shape[:2]; yy,xx=np.ogrid[:h,:w]
    red,green,blue,alpha=rgba.astype('int16').transpose(2,0,1)
    visible=alpha>0
    def box(x0,y0,x1,y1):
        return (xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1)
    # Rough search windows followed by connected paint selection. Face shadow belongs to skin.
    face_window=box(288,196,827,670)
    face_colour=(red>214)&(green>126)&(blue>64)
    lower_neck=box(491,638,630,671)&(green<173)
    face_flat=connected(face_window&face_colour&~lower_neck,(554,549))
    face=fill_holes(face_flat)
    # The blouse, sleeves, neckline and waistband stay a single visible torso.
    # A broad spatial envelope prevents disconnected orange strokes on the hair from being included.
    body_window=polygon([(486,639),(632,639),(656,704),(814,754),(890,803),(913,866),
        (953,1110),(1004,1401),(85,1401),(95,1110),(145,884),(193,803),
        (295,747),(459,704)],(h,w))
    cloth=(red>187)&(green>89)&(blue>54)
    body_core=connected(visible&body_window&cloth&~face,(566,1062))
    body=fill_holes(body_core)&visible&~face
    # Assign the character's antialiased exterior to the adjacent shirt when the nearest
    # connected colour paint is clothing. Never alter a source alpha or RGB sample.
    body|=expand(body,2)&visible&(alpha<255)&~face
    face&=visible
    # Distinct dark lid/iris and cream sclera, inside the reference's eye windows.
    # Keep the connected feature; close gaps between the lid and cream along each scanline.
    eye_polys=[
      [(383,453),(387,427),(402,407),(424,393),(442,389),(477,389),(501,406),
       (513,423),(512,480),(499,497),(478,502),(438,502),(409,489),(395,472)],
      [(630,443),(640,416),(658,396),(686,388),(725,392),(746,405),(759,430),
       (759,459),(744,484),(723,500),(698,503),(659,502),(639,488)]]
    eyes=[]
    for points,seed in zip(eye_polys,[(464,454),(683,452)]):
        window=polygon(points,(h,w))
        pigment=(red<211)|(green>=210)|(blue>164)
        feature=connected(window&pigment,seed)
        for y in np.flatnonzero(feature.any(axis=1)):
            xs=np.flatnonzero(feature[y]); feature[y,xs[0]:xs[-1]+1]=True
        eyes.append(expand(feature)&window)
    mouth_mark=connected(box(518,550,626,594)&(green<161)&(red<243),(570,579))
    mouth=expand(mouth_mark)
    eye_core=eyes[0]|eyes[1]
    face|=eye_core|mouth
    labels=np.zeros((h,w),dtype=np.uint8)
    labels[body]=1;labels[face]=2;labels[eye_core]=3;labels[mouth]=4
    return labels,eyes,mouth,face

def mask_inputs(rgba,face,eyes,mouth):
    h,w=face.shape;yy,xx=np.ogrid[:h,:w];r,g,b,a=rgba.transpose(2,0,1)
    eye=eyes[0]|eyes[1]
    # The cores carry all open-eye pigment. Only peach skin may enter the outer blend.
    # This protects the orange blush edge and prevents feathering across brown hair.
    safe_skin=face&(r>=238)&(g>=182)&(a==255)
    blink_allowed=eye|safe_skin
    center=(572,573)
    def speaking(rx,ry):
        return mouth|(((xx-center[0])/rx)**2+((yy-center[1])/ry)**2<=1)
    return [('blink',eye,blink_allowed,4),('mouth-small',speaking(41,17),mouth|safe_skin,4),
            ('mouth-wide',speaking(49,31),mouth|safe_skin,4)]
