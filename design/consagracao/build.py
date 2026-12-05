"""Banner CONSAGRAÇÃO – IEADERP Vila Augusta (1080x1350). Pillow + numpy; fotos originais só recortadas."""
import numpy as np, math, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
W,H=1080,1350
UP='/root/.claude/uploads/61a2d08a-c5d2-5a7b-8c10-5c1bb62aef93/'
SP='/tmp/claude-0/s/931313249657/scratchpad/'
FONTS=SP+'fonts/'
WINE=(0x45,0x0A,0x1C); RED=(0xB9,0x1C,0x35); BORD=(0x78,0x0D,0x28); WHITE=(255,255,255); BLACK=(0x09,0x09,0x0B)
rng=np.random.default_rng(7)
def F(n,s): return ImageFont.truetype(FONTS+n,s)

# ---------- 1. FUNDO: arte base -> vidro canelado (refração) -> grão/halftone
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
t=yy/H
base=np.zeros((H,W,3),np.float32)
for c in range(3):
    base[...,c]=BLACK[c]*(1-t)+WINE[c]*t*0.9
art=Image.fromarray(base.astype(np.uint8))
d=ImageDraw.Draw(art)
# bloco vermelho ampliado cortado pela borda esquerda
d.rectangle([-80,330,260,860],fill=BORD)
# círculos incompletos gigantes
d.arc([430,-330,1430,670],start=95,end=300,fill=RED,width=110)
d.arc([-520,720,380,1620],start=270,end=60,fill=BORD,width=120)
d.ellipse([760,820,1300,1360],fill=WINE)
d.arc([700,760,1360,1420],start=180,end=350,fill=RED,width=26)
d.rectangle([900,60,1200,150],fill=RED)
art=art.filter(ImageFilter.GaussianBlur(2))
A=np.asarray(art).astype(np.float32)
# vidro canelado: tiras de 46px, cada uma desloca a amostra (refração) e escurece a borda
P=46
ph=(np.arange(W)%P)/P
shift=((ph-0.5)*70).astype(np.float32)           # deslocamento horizontal por tira
xs=np.clip(np.arange(W)+shift,0,W-1).astype(np.int32)
G=A[:,xs,:]
lum=(0.78+0.30*np.sin(ph*math.pi))**1.0           # brilho em cada canelado
dark=np.where(ph<0.07,0.55,1.0)                  # sulco escuro entre tiras
G=G*(lum*dark)[None,:,None]
# vinheta inferior/superior para segurar texto
vg=np.clip(1-0.45*(np.abs(t-0.5)*2)**3,0.5,1)
G=G*vg[...,None]
# halftone discreto
hp=6.0
dots=(np.sin(xx*2*math.pi/hp)*np.sin(yy*2*math.pi/hp))
G=G*(1-0.05*(dots>0.35))[...] if False else G*(1-0.06*(dots>0.35))[...,None]
# grão
G=G+rng.normal(0,11,(H,W,1)).astype(np.float32)
bg=Image.fromarray(np.clip(G,0,255).astype(np.uint8)).convert('RGBA')

# ---------- helpers de tipografia
def text_layer(txt,font,fill=None,target_w=None,target_h=None):
    bb=font.getbbox(txt)
    w,h=bb[2]-bb[0],bb[3]-bb[1]
    m=Image.new('L',(w,h),0); ImageDraw.Draw(m).text((-bb[0],-bb[1]),txt,font=font,fill=255)
    if target_w or target_h:
        m=m.resize((target_w or w,target_h or h),Image.LANCZOS)
    return m
def paint(canvas,mask,xy,fill,opacity=1.0):
    col=Image.new('RGBA',mask.size,fill+(255,))
    if opacity<1: mask=mask.point(lambda v:int(v*opacity))
    canvas.paste(col,xy,mask)
def outline(mask,px):
    big=mask.filter(ImageFilter.MaxFilter(px*2+1))
    return ImageChops.subtract(big,mask)

canvas=bg.copy()
anton=F('Anton-Regular.ttf',400)

# ---------- 2. TÍTULO monumental (duas linhas, alto e condensado, sobrepostas)
L1=text_layer('CONSA',anton,WHITE,1000,360)
L2=text_layer('GRAÇÃO',anton,WHITE,1000,300)
x0=40
# eco vazado vermelho atrás (profundidade tipográfica, sem 3D)
paint(canvas,outline(L1,2),(x0-10,180),RED)
paint(canvas,L1,(x0,190),WHITE)
paint(canvas,outline(L2,2),(x0+10,566),WHITE)
paint(canvas,L2,(x0,580),RED)
# sobreposição: faixa onde as duas linhas se cruzam troca de cor (recorte tipográfico)
ov_top,ov_bot=540,550
strip=L1.crop((0,ov_top-190,1000,ov_bot-190))


# ---------- 3. HORÁRIO (topo)
f=F('Anton-Regular.ttf',150)
a=text_layer('07H',f,WHITE); b=text_layer('10H',f,WHITE)
bars=110; gap=26
tw=a.width+gap+bars+gap+b.width
tx=(W-tw)//2; ty=44
paint(canvas,a,(tx,ty),WHITE)
bx=tx+a.width+gap; bh=a.height
for i in range(3):
    bd=ImageDraw.Draw(canvas); 
    y=ty+int(bh*(0.20+i*0.28)); bd.rectangle([bx,y,bx+bars,y+16],fill=RED)
paint(canvas,b,(bx+bars+gap,ty),WHITE)

# ---------- 4. SUBTÍTULO + CÍRCULO DE ORAÇÃO
bar=Image.new('RGBA',(1160,86),BLACK+(255,)); 
sub=text_layer('EM PROL DA SANTA CEIA',F('Anton-Regular.ttf',120),WHITE,None,52)
sub=sub.resize((int(sub.width*0.62*1.0),52)) if sub.width>1000 else sub
rb=Image.new('RGBA',(1160,86),(0,0,0,0)); rbd=ImageDraw.Draw(rb)
rbd.rectangle([0,0,1160,86],fill=BLACK+(255,))
rbd.rectangle([0,0,26,86],fill=RED+(255,))
sx=(1160-sub.width)//2
rb.paste(Image.new('RGBA',sub.size,WHITE+(255,)),(sx,17),sub)
rb=rb.rotate(-1.6,resample=Image.BICUBIC,expand=True)
canvas.alpha_composite(rb,(-40,895))
# direção
cd=text_layer('CÍRCULO DE ORAÇÃO',F('ArchivoBlack-Regular.ttf',60),WHITE)
cd=cd.resize((int(cd.width*0.40),int(cd.height*0.40)),Image.LANCZOS)
dl=F('Anton-Regular.ttf',60)
lab=text_layer('DIREÇÃO',dl,WHITE); lab=lab.resize((int(lab.width*0.62),int(lab.height*0.62)),Image.LANCZOS)
pad=12
chip=Image.new('RGBA',(lab.width+pad*2,lab.height+pad),RED+(255,))
chip.paste(Image.new('RGBA',lab.size,WHITE+(255,)),(pad,pad//2),lab)
canvas.alpha_composite(chip,(60,994))
paint(canvas,cd,(60+chip.width+16,994+(chip.height-cd.height)//2),WHITE)

# ---------- 5. FOTOS (pixels originais; só máscara) nos cantos inferiores
def cut(fn,mn):
    im=Image.open(UP+fn).convert('RGB'); m=Image.open(SP+mn).convert('L')
    # firma a borda da máscara (sem alterar pixels das pessoas)
    m=m.point(lambda v:0 if v<30 else (255 if v>225 else v)).filter(ImageFilter.GaussianBlur(0.8))
    rgba=im.convert('RGBA'); rgba.putalpha(m)
    return rgba.crop(rgba.getchannel('A').getbbox())
p1=cut('6b3794e8-image.jpg','mask_p1.png'); p2=cut('305f3e0b-image.jpg','mask_p2.png')
hh=320
def fit(p,hh): return p.resize((int(p.width*hh/p.height),hh),Image.LANCZOS)
p1=fit(p1,285); p2=fit(p2,262)
# blocos de cor atrás de cada casal (profundidade)
cd_=ImageDraw.Draw(canvas)
cd_.rectangle([0,1120,300,H],fill=BORD+(255,))
cd_.rectangle([760,1160,W,H],fill=RED+(255,))
canvas.alpha_composite(p1,(-12,H-p1.height))
canvas.alpha_composite(p2,(W-p2.width+6,H-p2.height))
# etiquetas
def tag(txt,xy,fill,fg):
    t=text_layer(txt,F('Anton-Regular.ttf',60)); t=t.resize((int(t.width*0.34),int(t.height*0.34)),Image.LANCZOS)
    c=Image.new('RGBA',(t.width+18,t.height+12),fill+(255,)); c.paste(Image.new('RGBA',t.size,fg+(255,)),(9,6),t)
    canvas.alpha_composite(c,xy)
tag('PRESIDENTE',(18,H-p1.height-14),WHITE,BLACK)
tag('PR. LOCAL',(W-p2.width+14,H-p2.height-14),WHITE,BLACK)

# ---------- 6. RODAPÉ CENTRAL
lg=Image.open(UP+'697ec576-image.png').convert('L')
lg=lg.crop(lg.point(lambda v:255 if v>40 else 0).getbbox())
lg=lg.resize((int(lg.width*120/lg.height),120),Image.LANCZOS)
logo=Image.new('RGBA',lg.size,WHITE+(255,)); logo.putalpha(lg)
lbg=Image.new('RGBA',lg.size,BLACK+(255,)); lbg.alpha_composite(logo)
canvas.alpha_composite(logo,((W-lg.width)//2,1100))
fa=F('ArchivoBlack-Regular.ttf',19)
dr=ImageDraw.Draw(canvas)
def ctext(txt,y,font,fill,sp=0):
    w=dr.textlength(txt,font=font)+sp*(len(txt)-1); x=(W-w)/2
    if sp==0: dr.text((x,y),txt,font=font,fill=fill); return
    for ch in txt: dr.text((x,y),ch,font=font,fill=fill); x+=dr.textlength(ch,font=font)+sp
ctext('PRESIDENTE: JAIRO SANTANA',1232,F('ArchivoBlack-Regular.ttf',17),WHITE)
ctext('PR. LOCAL: MATHEUS DE CESARO',1258,F('ArchivoBlack-Regular.ttf',17),WHITE)
ctext('IEADERP VILA AUGUSTA',1290,F('ArchivoBlack-Regular.ttf',20),RED,sp=2)
ctext('RUA PARANAGUÁ, 1776',1320,F('ArchivoBlack-Regular.ttf',17),WHITE)

# ---------- 7. grão final leve sobre tudo (unifica)
arr=np.asarray(canvas.convert('RGB')).astype(np.float32)
arr+=rng.normal(0,5,(H,W,1)).astype(np.float32)
Image.fromarray(np.clip(arr,0,255).astype(np.uint8)).save(sys.argv[1] if len(sys.argv)>1 else 'banner.png')
