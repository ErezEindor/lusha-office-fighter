import sys,json,numpy as np
from PIL import Image
src,out=sys.argv[1],sys.argv[2]
names=sys.argv[3].split(',') if len(sys.argv)>3 else ['idle','walk1','walk2','punch','grab','thrown','down','win']
im=Image.open(src).convert('RGBA');a=np.array(im).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
green=(g>140)&(r<130)&(b<130)&(g>r+60);a[...,3]=np.where(green,0,255)
fg=a[...,3]>0
from collections import deque
ds=fg[::2,::2];Hh,Ww=ds.shape;lab=np.zeros(ds.shape,int);comps=[];k=0
for y0 in range(Hh):
    for x0_ in np.where(ds[y0]&(lab[y0]==0))[0]:
        if lab[y0,x0_]:continue
        k+=1;q=deque([(y0,x0_)]);lab[y0,x0_]=k;pts=[]
        while q:
            y,x=q.popleft();pts.append((y,x))
            for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
                yy,xx=y+dy,x+dx
                if 0<=yy<Hh and 0<=xx<Ww and ds[yy,xx] and not lab[yy,xx]:lab[yy,xx]=k;q.append((yy,xx))
        p=np.array(pts);comps.append([p[:,1].min()*2,p[:,1].max()*2+2,p[:,0].min()*2,p[:,0].max()*2+2,len(p),k])
big=max(c[4] for c in comps);main=[c+[{c[5]}] for c in comps if c[4]>big*.08]
# attach small pieces to nearest main by x-center
for c in comps:
    if any(c[5] in m[6] for m in main):continue
    cx=(c[0]+c[1])/2;m=min(main,key=lambda m:abs((m[0]+m[1])/2-cx));m[0]=min(m[0],c[0]);m[1]=max(m[1],c[1]);m[2]=min(m[2],c[2]);m[3]=max(m[3],c[3]);m[6].add(c[5])
while len(main)<len(names):
    m=max(main,key=lambda m:m[1]-m[0]);cnt=fg[m[2]:m[3],m[0]:m[1]].sum(0);L=len(cnt);i=int(L*.3+np.argmin(cnt[int(L*.3):int(L*.7)]))
    main.remove(m);main+= [[m[0],m[0]+i,m[2],m[3],0,0,m[6]],[m[0]+i,m[1],m[2],m[3],0,0,m[6]]]
main.sort(key=lambda m:(m[0]+m[1])/2)
segs=[(m[0],m[1],m[2],m[3]) for m in main];ids=[m[6] for m in main]
full=np.kron(lab,np.ones((2,2),int))[:fg.shape[0],:fg.shape[1]]
print('segs',segs);assert len(segs)==len(names),len(segs)
x0,x1,_,_=segs[0];ir=np.where(fg[:,x0:x1].any(1))[0];sc=(float(sys.argv[4]) if len(sys.argv)>4 else 96)/(ir.max()-ir.min()+1);base=ir.max()
frames=[];imgs=[]
for (x0,x1,y0s,y1s),n,idset in zip(segs,names,ids):
    sub=a[:,x0:x1].copy();keep=np.isin(full[:,x0:x1],list(idset));sub[...,3]=np.where(keep&(sub[...,3]>0),255,0);sub[:y0s,...,3]=0;sub[y1s:,...,3]=0;m=sub[...,3]>0;rr=np.where(m.any(1))[0];top,bot=rr.min(),rr.max()
    ax=(x1-x0)/2 if n in('thrown','down') else np.where(m[bot-60:bot+1].any(0))[0].mean()
    crop=Image.fromarray(sub[top:bot+1].astype('uint8'))
    w=max(1,round(crop.width*sc));h=max(1,round(crop.height*sc))
    arr=np.array(crop.resize((w,h),Image.BOX)).astype(int)
    al=(arr[...,3]>140)&~((arr[...,1]>arr[...,0]+40)&(arr[...,1]>arr[...,2]+40))
    imgs.append((arr,al));frames.append(dict(n=n,w=w+2,h=h+2,ax=round(ax*sc)+1,ay=h+1 if n=='thrown' else h+1-round((base-bot)*sc)))
W=sum(f['w'] for f in frames);H=max(f['h'] for f in frames);atlas=np.zeros((H,W,4),'uint8');x=0
pal=Image.fromarray(np.concatenate([i[0][...,:3].reshape(-1,3) for i in imgs])[None].astype('uint8')).quantize(64)
for f,(arr,al) in zip(frames,imgs):
    h,w=al.shape;q=np.array(Image.fromarray(arr[...,:3].astype('uint8')).quantize(palette=pal).convert('RGB'))
    o=np.zeros((h+2,w+2,4),'uint8');o[1:-1,1:-1,:3]=q;o[1:-1,1:-1,3]=np.where(al,255,0)
    mm=o[...,3]>0;ring=np.zeros_like(mm)
    for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):ring|=np.roll(np.roll(mm,dy,0),dx,1)
    ring&=~mm;o[ring]=[12,10,20,255];atlas[:h+2,x:x+w+2]=o;f['x']=x;x+=w+2
Image.fromarray(atlas).save(out+'.png');Image.fromarray(atlas).resize((W*3,H*3),Image.NEAREST).save(out+'_prev.png')
json.dump({f['n']:[f['x'],f['w'],f['h'],f['ax'],f['ay']] for f in frames},open(out+'.json','w'),separators=(',',':'))
print(open(out+'.json').read())
