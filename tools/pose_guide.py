from PIL import Image, ImageDraw, ImageFont
import sys
S=2  # draw scale
CW,CH=300,300
def F(**k):return k
# each figure: head, neck, sh (shoulder), hip, near/far arm (elbow, hand), near/far leg (knee, foot)
MOVES={}
frames=[
 ("1 CATCH","~14 frames","he steps in low; one arm under the back, one under the thighs",
  F(head=(152,112),neck=(146,128),sh=(140,140),hip=(115,190),na=[(170,150),(200,140)],fa=[(165,175),(195,192)],nl=[(160,228),(150,270)],fl=[(88,228),(70,270)]),
  F(head=(180,112),neck=(186,128),sh=(190,140),hip=(205,188),na=[(162,135),(142,152)],fa=[(205,168),(212,196)],nl=[(185,232),(198,264)],fl=[(218,228),(232,270)]),
  ['A','D','Ana']),
 ("2 LIFT","~14 frames","he stands tall; the opponent lies flat across his chest, face up",
  F(head=(132,98),neck=(132,116),sh=(132,128),hip=(130,180),na=[(160,138),(186,120)],fa=[(158,162),(186,166)],nl=[(150,225),(150,270)],fl=[(115,225),(110,270)]),
  F(head=(216,104),neck=(202,110),sh=(196,112),hip=(140,120),na=[(196,140),(206,166)],fa=[(186,138),(176,160)],nl=[(100,108),(64,120)],fl=[(104,116),(70,130)]),
  ['A','D','Ana','Afa']),
 ("3 CARRY","part of LIFT","still running forward, leaning in, holding him high",
  F(head=(162,106),neck=(158,123),sh=(155,135),hip=(140,185),na=[(185,140),(210,124)],fa=[(182,166),(210,170)],nl=[(165,226),(168,270)],fl=[(115,232),(98,262)]),
  F(head=(244,112),neck=(230,116),sh=(224,118),hip=(168,122),na=[(224,146),(232,170)],fa=[(214,144),(204,166)],nl=[(128,108),(92,120)],fl=[(132,116),(98,130)]),
  ['A','D','Ana','Afa']),
 ("4 FALL","~12 frames","he dives forward onto him; the opponent's back goes down first",
  F(head=(213,158),neck=(200,168),sh=(190,175),hip=(150,215),na=[(215,196),(232,216)],fa=[(205,206),(222,230)],nl=[(185,240),(178,270)],fl=[(128,240),(108,270)]),
  F(head=(262,222),neck=(250,218),sh=(244,216),hip=(190,212),na=[(252,196),(264,176)],fa=[(240,198),(230,180)],nl=[(150,196),(116,206)],fl=[(156,204),(122,214)]),
  ['D','A']),
 ("5 IMPACT","damage here","both hit the mat; he lands chest-down across the opponent",
  F(head=(234,228),neck=(222,232),sh=(212,234),hip=(160,242),na=[(232,250),(248,264)],fa=[(178,252),(150,254)],nl=[(130,262),(96,266)],fl=[(126,266),(90,268)]),
  F(head=(252,256),neck=(238,259),sh=(232,261),hip=(172,263),na=[(254,262),(274,256)],fa=[(244,252),(262,244)],nl=[(140,248),(112,265)],fl=[(144,254),(116,268)]),
  ['D','A','impact']),
 ("6 RECOVERY","~22 frames","he pushes up to one knee; the opponent stays flat",
  F(head=(143,120),neck=(140,138),sh=(138,150),hip=(130,200),na=[(156,182),(166,222)],fa=[(118,172),(126,146)],nl=[(166,226),(170,270)],fl=[(120,266),(88,268)]),
  F(head=(252,256),neck=(238,259),sh=(232,261),hip=(172,263),na=[(254,262),(274,256)],fa=[(244,252),(262,244)],nl=[(196,248),(214,265)],fl=[(200,254),(220,268)]),
  ['D','A']),
]
MOVES['running-power-slam']=("RUNNING POWER SLAM (HOT PLATE / STAGE CRASH): pose guide",frames)
STAND=F(head=(132,98),neck=(132,116),sh=(132,128),hip=(130,180),na=[(146,152),(150,178)],fa=[(118,152),(114,178)],nl=[(142,225),(146,270)],fl=[(118,225),(112,270)])
KNEEL=dict(head=(142,135),neck=(140,151),sh=(140,163),hip=(140,215),nl=[(182,220),(184,270)],fl=[(126,266),(92,268)])
FLAT=dict(head=(262,256),neck=(248,259),sh=(242,261),hip=(182,263),nl=[(160,240),(138,266)],fl=[(164,246),(142,268)])
MOVES['backbreaker']=("BACKBREAKER (CUTTING BOARD): pose guide",[
 ("1 GRAB","~20 frames","he scoops him: one arm behind the back, one under the thighs",
  F(head=(150,108),neck=(146,124),sh=(142,136),hip=(122,188),na=[(170,148),(198,138)],fa=[(165,172),(195,190)],nl=[(150,228),(150,270)],fl=[(110,228),(98,270)]),
  F(head=(180,112),neck=(186,128),sh=(190,140),hip=(205,188),na=[(162,135),(142,152)],fa=[(205,168),(212,196)],nl=[(185,232),(198,264)],fl=[(218,228),(232,270)]),
  ['A','D','Ana']),
 ("2 LIFT","~22 frames","he stands up tall; the opponent lies flat across his chest, face up",
  F(head=(132,98),neck=(132,116),sh=(132,128),hip=(130,180),na=[(160,138),(186,120)],fa=[(158,162),(186,166)],nl=[(150,225),(150,270)],fl=[(115,225),(110,270)]),
  F(head=(216,104),neck=(202,110),sh=(196,112),hip=(140,120),na=[(196,140),(206,166)],fa=[(186,138),(176,160)],nl=[(100,108),(64,120)],fl=[(104,116),(70,130)]),
  ['A','D','Ana','Afa']),
 ("3 DROP","~12 frames","he drops toward one knee, bringing the opponent down with him",
  F(head=(139,118),neck=(137,136),sh=(137,148),hip=(135,200),na=[(162,158),(188,142)],fa=[(160,180),(186,184)],nl=[(175,214),(178,270)],fl=[(120,245),(90,262)]),
  F(head=(218,148),neck=(204,152),sh=(198,154),hip=(142,160),na=[(198,182),(208,206)],fa=[(188,180),(178,202)],nl=[(102,148),(66,160)],fl=[(106,156),(72,170)]),
  ['A','D','Ana']),
 ("4 KNEE","damage here","his knee hits the middle of the back; the opponent bends over it",
  F(na=[(174,182),(206,216)],fa=[(118,190),(128,208)],**KNEEL),
  F(head=(236,246),neck=(224,236),sh=(218,230),hip=(176,212),na=[(226,252),(232,266)],fa=[(214,250),(208,264)],nl=[(140,222),(124,252)],fl=[(144,226),(130,256)]),
  ['A','D','Ana',('impact',180,214)]),
 ("5 RELEASE","~18 frames","he pushes him off; the opponent rolls down to the mat",
  F(na=[(168,182),(194,196)],fa=[(150,192),(170,200)],**KNEEL),
  F(head=(258,258),neck=(246,262),sh=(240,262),hip=(200,250),na=[(246,248),(262,240)],fa=[(238,250),(250,236)],nl=[(165,240),(140,258)],fl=[(168,246),(142,264)]),
  ['D','A']),
 ("6 RECOVERY","~20 frames","he stands up; the opponent lies flat, holding his back",
  STAND,
  F(na=[(226,268),(206,266)],fa=[(252,250),(268,244)],**FLAT),
  ['D','A']),
])
COL={'A':('#2c6fd8','#9dbdf2'),'D':('#d6452b','#f2a493')}
def fnt(sz):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        try:return ImageFont.truetype(p,sz)
        except: pass
    return ImageFont.load_default()
def draw_fig(d,fig,col,ox,parts):
    near,far=col
    P=lambda q:((ox+q[0])*S,q[1]*S)
    L=lambda a,b,c,w:d.line([P(a),P(b)],fill=c,width=w*S)
    J=lambda a,c,r:d.ellipse([P(a)[0]-r*S,P(a)[1]-r*S,P(a)[0]+r*S,P(a)[1]+r*S],fill=c)
    if 'far' in parts:
        for k in ('fl','fa'):
            a=fig['hip'] if k=='fl' else fig['sh']
            L(a,fig[k][0],far,9);L(fig[k][0],fig[k][1],far,8);J(fig[k][0],far,4);J(fig[k][1],far,5)
    if 'body' in parts:
        L(fig['neck'],fig['hip'],near,13);L(fig['neck'],fig['head'],near,7)
        h=fig['head'];d.ellipse([P(h)[0]-13*S,P(h)[1]-13*S,P(h)[0]+13*S,P(h)[1]+13*S],fill=near,outline='#222',width=S)
        L(fig['hip'],fig['nl'][0],near,10);L(fig['nl'][0],fig['nl'][1],near,9);J(fig['nl'][0],near,5);J(fig['nl'][1],near,6)
    if 'arm' in parts:
        L(fig['sh'],fig['na'][0],near,8);L(fig['na'][0],fig['na'][1],near,7);J(fig['na'][0],near,4);J(fig['na'][1],near,5)
def sheet(title,frames,out):
    n=len(frames);W=CW*n;H=CH+110
    im=Image.new('RGB',(W*S,H*S),'white');d=ImageDraw.Draw(im)
    d.text((10*S,8*S),title,fill='#111',font=fnt(16*S))
    d.text((10*S,30*S),"Original pose guide: blue = attacker (facing right), red = opponent. Lighter limbs are the far side. Use only for body positions.",fill='#444',font=fnt(9*S))
    for i,(nm,tm,desc,A,D,order) in enumerate(frames):
        ox=i*CW;oy=46
        d.rectangle([ox*S+2,oy*S,(ox+CW)*S-2,(oy+CH)*S],outline='#bbb',width=S)
        im2=Image.new('RGBA',(CW*S,CH*S),(0,0,0,0));d2=ImageDraw.Draw(im2)
        d2.line([(0,270*S),(CW*S,270*S)],fill='#888',width=2*S)
        figs={'A':A,'D':D}
        # far limbs first, then bodies in order, then the attacker's arms that wrap around
        for k in ('D','A'):draw_fig(d2,figs[k],COL[k],0,['far'])
        for t in order:
            if t in figs:draw_fig(d2,figs[t],COL[t],0,['body']+([] if (t=='A' and 'Ana' in order) else ['arm']) if t=='A' else ['body','arm'])
            elif t=='Ana':draw_fig(d2,A,COL['A'],0,['arm'])
            elif t=='impact':
                for a,b in [((180,276),(170,292)),((205,276),(205,294)),((230,276),(240,292)),((150,274),(134,286)),((260,274),(276,286))]:
                    d2.line([(a[0]*S,a[1]*S),(b[0]*S,b[1]*S)],fill='#f0a000',width=3*S)
            elif isinstance(t,tuple):
                import math
                cx,cy=t[1],t[2]
                for ang in (200,240,290,330):
                    c,sn=math.cos(math.radians(ang)),math.sin(math.radians(ang))
                    d2.line([((cx+c*26)*S,(cy+sn*26)*S),((cx+c*42)*S,(cy+sn*42)*S)],fill='#f0a000',width=3*S)
        im.paste(im2,(ox*S,oy*S),im2)
        d.text(((ox+8)*S,(oy+6)*S),nm,fill='#111',font=fnt(14*S))
        d.text(((ox+8)*S,(oy+24)*S),tm,fill='#777',font=fnt(10*S))
        y=oy+CH+6
        words=desc.split();line=''
        for w in words:
            if len(line+' '+w)>44:d.text(((ox+8)*S,y*S),line.strip(),fill='#222',font=fnt(10*S));y+=14;line=''
            line+=' '+w
        d.text(((ox+8)*S,y*S),line.strip(),fill='#222',font=fnt(10*S))
    im=im.resize((W*S//2*1,H*S//2*1),Image.LANCZOS) if S>2 else im
    im.save(out);print(out,im.size)
# usage: python3 tools/pose_guide.py <move> <out.png>   moves: running-power-slam, backbreaker
t,fr=MOVES[sys.argv[1]];sheet(t,fr,sys.argv[2])
