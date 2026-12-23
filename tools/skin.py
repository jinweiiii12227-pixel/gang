# 烘焙五种皮肤的凹凸图（自己算出来的，没有外部素材）：R、G 是坡度，B 是高度
import numpy as np, os
from PIL import Image
from scipy.spatial import cKDTree
OUT=os.path.join(os.path.dirname(__file__),'..','assets','skin'); os.makedirs(OUT,exist_ok=True); rng=np.random.default_rng(11)
def grid(S): y,x=np.mgrid[0:S,0:S]/S; return x,y
def noise(S,n,seed):
    r=np.random.default_rng(seed); g=r.random((n,n)); x,y=grid(S); u=x*n; v=y*n; i=u.astype(int); j=v.astype(int); a=u-i; b=v-j; a=a*a*(3-2*a); b=b*b*(3-2*b); q=lambda p,s: g[s%n,p%n]
    return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b
def fbm(S,n,o,seed): return sum(noise(S,n*2**k,seed+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
def cells(S,n,seed,jit=.9,warp=.0,hexa=False):
    r=np.random.default_rng(seed); j,i=np.mgrid[0:n,0:n].astype(float)
    if hexa: i=i+.5*(j%2)
    p=np.stack([(i+.5+(r.random((n,n))-.5)*jit)/n,(j+.5+(r.random((n,n))-.5)*jit)/n],-1).reshape(-1,2)%1
    pp=np.concatenate([p+[a,b] for a in(-1,0,1) for b in(-1,0,1)]); ids=np.tile(np.arange(len(p)),9); x,y=grid(S)
    if warp: x=x+(noise(S,8,seed+5)-.5)*warp; y=y+(noise(S,8,seed+6)-.5)*warp
    d,k=cKDTree(pp).query(np.stack([x,y],-1).reshape(-1,2),k=2); d=d*n; return d[:,0].reshape(S,S),(d[:,1]-d[:,0]).reshape(S,S),r.random(len(p))[ids[k[:,0]]].reshape(S,S)
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def save(name,h,k,S):
    h=(h-h.min())/(h.max()-h.min()); dx=(np.roll(h,-1,1)-np.roll(h,1,1))*S/512*k; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*S/512*k
    im=np.stack([.5+.5*np.clip(dx,-1,1),.5+.5*np.clip(dy,-1,1),h],-1); Image.fromarray((im*255).astype(np.uint8)).save(f'{OUT}/{name}.webp',quality=90,method=6); print(name,os.path.getsize(f'{OUT}/{name}.webp')//1024,'KB')
S=512
# 人皮：大小两层多边形纹路，加毛孔
d,e,r=cells(S,20,1,.95,.05); d2,e2,_=cells(S,46,2,.95,.03); po,_,q=cells(S,15,3,.9); save('skin',.55*sm(0,.34,e)+.32*sm(0,.4,e2)+.22*r*sm(0,.4,e)-.6*(1-sm(.05,.2,po))*(q>.35)+.25*fbm(S,8,4,9),5,S)
# 黏液：一粒一粒的软疣，中间有沟
d,e,r=cells(S,11,4,.8,.05); d2,e2,_=cells(S,34,5,.9,.03); save('mucus',sm(0,.75,e)**.7*(.7+.5*r)+.13*sm(0,.6,e2)+.12*fbm(S,8,3,19),7,S)
# 绒虫：一圈圈的乳突，尖尖的
d,e,r=cells(S,26,6,.95,.04); d2,_,_=cells(S,64,7,.8); save('velvet',(1-sm(0,.62,d))**1.3*(.6+.7*r)+.16*(1-sm(0,.6,d2)),7,S)
# 甲壳：很光，有细点和细纹
po,_,q=cells(S,26,8,.95); d,e,_=cells(S,40,9,.95,.06); x,y=grid(S); save('chitin',.3*fbm(S,6,5,29)-.5*(1-sm(.06,.3,po))*(q>.45)+.12*sm(0,.3,e),4,S)
# 复眼的小眼面
S=256; d,e,_=cells(S,16,10,0,0,True); save('facet',np.sqrt(np.clip(1-(d*1.55)**2,0,1))*.8+.4*sm(0,.25,e),3.5,S)
