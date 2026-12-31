import pickle,numpy as np,time,sys
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
t0=time.time();N,E,M,END,D=pickle.load(open('graf.pkl','rb'))
FK={'motorway':.93,'trunk':.85,'primary':.72,'secondary':.66,'tertiary':.6,'unclassified':.5,'residential':.45}
sp=np.array([(m[2] or D[m[0]])*FK[m[0]]/2.23694 for m in M]);le=np.array([m[5] for m in M]);town=np.array([(m[2] or D[m[0]])<=40 for m in M])
w=le/sp+np.where(town,1.2,.15)
W=w[E[:,2]];o=np.lexsort((W,E[:,1],E[:,0]));E=E[o];W=W[o];k=np.r_[True,(E[1:,0]!=E[:-1,0])|(E[1:,1]!=E[:-1,1])];E=E[k];W=W[k]
G=csr_matrix((W,(E[:,0],E[:,1])),shape=(len(N),len(N)))
pos=np.zeros((len(N),2));s=np.array([m[6][0] for m in M]);e=np.array([m[6][-1] for m in M])
# E: retning 1 => u=start
f=E[:,3]==1;pos[E[f,0]]=s[E[f,2]];pos[E[f,1]]=e[E[f,2]];pos[E[~f,0]]=e[E[~f,2]];pos[E[~f,1]]=s[E[~f,2]]
from scipy.sparse.csgraph import connected_components
_,lab=connected_components(G,directed=True,connection='strong');stor=lab==np.bincount(lab).argmax()
def naer(p):
    d=np.hypot((pos[:,0]-p[0])*.6,pos[:,1]-p[1]);d[~stor]=9;i=d.argmin();return i,d[i]*111000
src,ds=naer(END['ot']);dist,pre=dijkstra(G,indices=src,return_predecessors=True)
R={(a,b):i for i,(a,b) in enumerate(zip(E[:,0],E[:,1]))}
K={'blackburn':(38.5,41),'derby':(98.7,92),'wolves':(110.7,82),'west-brom':(123,83),'cardiff':(270.2,224),'west-ham':(312.1,225),'southampton':(339.1,241)}
U={}
for n,(km,mi) in K.items():
    t,dd=naer(END[n]);p=[t]
    while p[-1]!=src:p.append(pre[p[-1]])
    p=p[::-1];r=[tuple(E[R[a,b]]) for a,b in zip(p,p[1:])];U[n]=r
    L=sum(le[x[2]] for x in r)/1000;q=[]
    for x in r:
        m=M[x[2]];nm=','.join(sorted(set(m[4]))) or m[3] or '?'
        if q and q[-1][0]==nm:q[-1][1]+=m[5]
        else:q.append([nm,m[5]])
    print(n,round(L,1),km,'min',round(dist[t]/60),mi,'snap',round(dd),'|',' '.join(f'{a}:{b/1000:.1f}' for a,b in q if b>900))
pickle.dump((U,pos),open('ruter.pkl','wb'));print(time.time()-t0)
