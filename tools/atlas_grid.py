# Slice a multi-row green-screen sheet into an atlas. Anchor = bottom-centre of each frame.
# usage: atlas_grid.py sheet.png out names,comma refFrameName [height=96]
import sys,json,numpy as np
from PIL import Image
from collections import deque
src,out=sys.argv[1],sys.argv[2];names=sys.argv[3].split(',');ref=sys.argv[4];TH=float(sys.argv[5]) if len(sys.argv)>5 else 96
a=np.array(Image.open(src).convert('RGBA')).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
green=(g>140)&(r<130)&(b<130)&(g>r+60);a[...,3]=np.where(green,0,255);fg=a[...,3]>0
ds=fg[::2,::2];Hh,Ww=ds.shape;lab=np.zeros(ds.shape,int);comps=[];k=0
for y0 in range(Hh):
    for x0 in np.where(ds[y0]&(lab[y0]==0))[0]:
        if lab[y0,x0]:continue
        k+=1;q=deque([(y0,x0)]);lab[y0,x0]=k;pts=[]
        while q:
            y,x=q.popleft();pts.append((y,x))
            for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
                yy,xx=y+dy,x+dx
                if 0<=yy<Hh and 0<=xx<Ww and ds[yy,xx] and not lab[yy,xx]:lab[yy,xx]=k;q.append((yy,xx))
        p=np.array(pts)*2;comps.append(dict(x0=p[:,1].min(),x1=p[:,1].max()+2,y0=p[:,0].min(),y1=p[:,0].max()+2,n=len(p),ids={k}))
big=max(c['n'] for c in comps);main=[c for c in comps if c['n']>big*.08];small=[c for c in comps if c['n']<=big*.08]
for c in small:
    cx,cy=(c['x0']+c['x1'])/2,(c['y0']+c['y1'])/2
    m=min(main,key=lambda m:abs((m['x0']+m['x1'])/2-cx)+abs((m['y0']+m['y1'])/2-cy))
    if c['n']<20:continue
    for kk in('x0','y0'):m[kk]=min(m[kk],c[kk])
    for kk in('x1','y1'):m[kk]=max(m[kk],c[kk])
    m['ids']|=c['ids']
H=fg.shape[0];mid=H/2
main.sort(key=lambda m:(0 if (m['y0']+m['y1'])/2<mid else 1,(m['x0']+m['x1'])/2))
print(len(main),[(m['x0'],m['y0'],m['x1'],m['y1']) for m in main]);assert len(main)==len(names)
full=np.kron(lab,np.ones((2,2),int))[:fg.shape[0],:fg.shape[1]]
R=main[names.index(ref)];rf=fg[R['y0']:R['y1'],R['x0']:R['x1']];rows=np.where(rf.sum(1)>(R['x1']-R['x0'])*.18)[0];sc=TH if TH<1 else TH/(rows.max()-rows.min()+1)
print('scale',sc)
frames=[];imgs=[]
for m,n in zip(main,names):
    sub=a[m['y0']:m['y1'],m['x0']:m['x1']].copy();keep=np.isin(full[m['y0']:m['y1'],m['x0']:m['x1']],list(m['ids']));sub[...,3]=np.where(keep&(sub[...,3]>0),255,0)
    crop=Image.fromarray(sub.astype('uint8'));w=max(1,round(crop.width*sc));h=max(1,round(crop.height*sc))
    arr=np.array(crop.resize((w,h),Image.BOX)).astype(int);al=(arr[...,3]>140)&~((arr[...,1]>arr[...,0]+40)&(arr[...,1]>arr[...,2]+40))
    imgs.append((arr,al));frames.append(dict(n=n,w=w+2,h=h+2,ax=(w+2)//2,ay=h+1))
W=sum(f['w'] for f in frames);HH=max(f['h'] for f in frames);atlas=np.zeros((HH,W,4),'uint8');x=0
pal=Image.fromarray(np.concatenate([i[0][...,:3].reshape(-1,3) for i in imgs])[None].astype('uint8')).quantize(64)
for f,(arr,al) in zip(frames,imgs):
    h,w=al.shape;q=np.array(Image.fromarray(arr[...,:3].astype('uint8')).quantize(palette=pal).convert('RGB'))
    o=np.zeros((h+2,w+2,4),'uint8');o[1:-1,1:-1,:3]=q;o[1:-1,1:-1,3]=np.where(al,255,0)
    mm=o[...,3]>0;ring=np.zeros_like(mm)
    for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):ring|=np.roll(np.roll(mm,dy,0),dx,1)
    ring&=~mm;o[ring]=[12,10,20,255];atlas[:h+2,x:x+w+2]=o;f['x']=x;x+=w+2
Image.fromarray(atlas).save(out+'.png');Image.fromarray(atlas).resize((W*3,HH*3),Image.NEAREST).save(out+'_prev.png')
json.dump({f['n']:[f['x'],f['w'],f['h'],f['ax'],f['ay']] for f in frames},open(out+'.json','w'),separators=(',',':'))
print(open(out+'.json').read())
