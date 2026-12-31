import shapely.affinity,pickle,numpy as np,heapq,json,os,shapely,pyarrow.parquet as pq,collections,re
from scipy.spatial import cKDTree
N,E,M,END,D=pickle.load(open('graf.pkl','rb'));U,pos=pickle.load(open('ruter.pkl','rb'))
fw=set(E[E[:,3]==1][:,2].tolist());bw=set(E[E[:,3]==-1][:,2].tolist());enk=fw^bw
adj=collections.defaultdict(list)
for u,v,n,d in E:
    if n in enk:adj[int(u)].append((int(v),int(n),int(d)))
def tilbage(a,b,mx=700):
    q=[(0,a,None)];p={};best={a:0}
    while q:
        d,u,_=heapq.heappop(q)
        if u==b:
            o=[]
            while u!=a:u,n,r=p[u];o.append((n,r))
            return d,o[::-1]
        if d>best.get(u,9e9):continue
        for v,n,r in adj[u]:
            z=d+M[n][5]
            if z<mx and z<best.get(v,9e9):best[v]=z;p[v]=(u,n,r);heapq.heappush(q,(z,v,None))
def kor(n,r):
    q=M[n][6];return q if r==1 else q[::-1]
def M2(q,o):return np.c_[(q[:,0]-o[0])*111320*np.cos(np.radians(o[1])),(q[:,1]-o[1])*111200]
S=pq.read_table('signaler.parquet')['bbox'].to_pylist();S=np.array([[b['xmin'],b['ymin']] for b in S])
os.makedirs('ud',exist_ok=True);kortud={}
def flad(g,d):
    q=g.buffer(d)
    if q.is_empty:q=g.centroid.buffer(1.2)
    if q.geom_type!='Polygon':q=max(q.geoms,key=lambda a:a.area)
    return np.round(shapely.get_coordinates(q.simplify(.25))[:-1],1).flatten().tolist()
for by,r in U.items():
    P=[];st=[];ring=[];s=0;xy=np.zeros(2);LL=[]
    for u,v,n,d in r:
        q=kor(n,d);k=np.cos(np.radians(q[:,1].mean()));dq=np.c_[np.diff(q[:,0])*111320*k,np.diff(q[:,1])*111200];pp=xy+np.r_[[[0,0]],np.cumsum(dq,0)]
        m=M[n];rb=None
        if n in enk and m[0]!='motorway' and not m[1]:
            t=tilbage(int(v),int(u))
            if t:
                loop=np.vstack([q]+[kor(a,b) for a,b in t[1]]);l=M2(loop,q[0]);pg=shapely.Polygon(l)
                if pg.is_valid and pg.length>40 and 4*np.pi*pg.area/pg.length**2>.72 and not shapely.is_ccw(shapely.LinearRing(l)):
                    c=np.array(pg.centroid.coords[0]);R=np.hypot(*(l-c).T).mean();rb=(c+xy,R,shapely.affinity.translate(pg,*xy))
        L=np.hypot(*dq.T).sum()
        if rb:
            if ring and s-ring[-1][1]<2 and np.hypot(*(ring[-1][2]-rb[0]))<8:ring[-1][1]=s+L
            else:ring.append([s,s+L,rb[0],rb[1],rb[2]])
        ref=[x for x in m[4] if not x.startswith('E ')];navn=(ref[0] if ref else '') or m[3] or ''
        mph=m[2] or D[m[0]];typ=0 if m[0]=='motorway' else 1 if (n in enk and not rb and mph>=50) else 2 if mph>40 else 3
        if m[1] :typ=4 # rampe
        z=[round(s),typ,round(mph),navn]
        if not st or st[-1][1:]!=z[1:]:st.append(z)
        P.append(pp if not P else pp[1:]);LL.append(q if not LL else q[1:]);xy=pp[-1];s+=L
    P=np.vstack(P);LL=np.vstack(LL);cum=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
    # tag et ens skridt, så tætte punkter ikke giver støj
    line=shapely.LineString(P);sp=shapely.get_coordinates(line.simplify(.35))
    # lyskryds på ruten
    T=cKDTree(np.c_[LL[:,0]*.6,LL[:,1]]);d0,_=T.query(np.c_[S[:,0]*.6,S[:,1]],distance_upper_bound=.004);lys=[]
    gl=shapely.LineString(np.c_[LL[:,0]*.6,LL[:,1]]);ll=np.r_[0,np.cumsum(np.hypot(np.diff(LL[:,0]*.6),np.diff(LL[:,1])))]
    for a in S[np.isfinite(d0)]:
        p=shapely.Point(a[0]*.6,a[1])
        if gl.distance(p)*111200<4:lys.append(float(np.interp(gl.project(p),ll,cum)))
    lys.sort();g=[]
    for z in lys:
        if not g or z-g[-1]>70:g.append(z)
    q=np.round(sp*10).astype(int);dl=np.diff(np.r_[[[0,0]],q],axis=0)[1:]
    o={'km':round(s/1000,2),'p':dl.flatten().tolist(),'veje':st,'rund':[[round(a),round(b),round(c[0],1),round(c[1],1),round(R,1),flad(g,3),flad(g,-3.2)] for a,b,c,R,g in ring if b-a>8],'lys':[round(z) for z in g]}
    json.dump(o,open(f'ud/{by}.json','w'),separators=(',',':'),ensure_ascii=False)
    kortud[by]=LL
    print(by,o['km'],'pkt',len(sp),'veje',len(st),'rund',len(ring),[round(x[3]) for x in ring][:12],'lys',len(lys),len(g),os.path.getsize(f'ud/{by}.json')//1000,'kB')
pickle.dump(kortud,open('kortud.pkl','wb'))
