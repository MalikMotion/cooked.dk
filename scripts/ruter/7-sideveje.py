# De rigtige sideveje omkring hver rute til telefonens kort i /koer/. Kræver veje.parquet fra 2-hent.py. Køres med stien til koer/ruter/ og skriver <by>-kort.json samme sted.
import json,sys,os,numpy as np,shapely,pyarrow.parquet as pq,pyarrow as pa
D=sys.argv[1];T=pq.read_table('veje.parquet',columns=['class','geometry'])
K=np.array(T['class'].to_pylist());G=shapely.from_wkb(T['geometry'].to_numpy(zero_copy_only=False));TR=shapely.STRtree(G)
VAEGT={'motorway':3,'trunk':3,'primary':2,'secondary':2,'tertiary':1,'unclassified':0,'residential':0}
def ruten(d,o):
    p=np.r_[[[0,0]],np.cumsum(np.array(d['p']).reshape(-1,2),0)]/10
    la=o[1]+p[:,1]/111200;k=np.cos(np.radians((la[1:]+la[:-1])/2));return p,np.c_[o[0]+np.r_[0,np.cumsum(np.diff(p[:,0])/111320/k)],la]
S=np.array([.6,1])
ot=(-2.2913,53.4631);nr=TR.query(shapely.box(ot[0]-.004,ot[1]-.003,ot[0]+.004,ot[1]+.003))
kand=np.unique(np.round(np.vstack([shapely.get_coordinates(G[i]) for i in nr]),7),axis=0) # ruten begynder i et af vejenes punkter
for by in ['blackburn','derby','wolves','west-brom','cardiff','west-ham','southampton']:
    d=json.load(open(f'{D}/{by}.json'));best=(9,None)
    naer=shapely.union_all(G[TR.query(shapely.box(ot[0]-.02,ot[1]-.015,ot[0]+.02,ot[1]+.015))])
    for o in kand:
        _,l=ruten({'p':d['p'][:60]},o);e=shapely.distance(shapely.points(l),naer).mean()*111200
        if e<best[0]:best=(e,o)
    p,ll=ruten(d,best[1]);slut=TR.query_nearest(shapely.Point(ll[-1]),return_distance=True)[1][0]*111200
    cum=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=int(cum[-1]/100)+1;s=np.linspace(0,cum[-1],n)
    q=np.c_[np.interp(s,cum,p[:,0]),np.interp(s,cum,p[:,1])];lq=np.c_[np.interp(s,cum,ll[:,0]),np.interp(s,cum,ll[:,1])]
    st=d['veje'];mot=np.array([next(v[1] for v in reversed(st) if v[0]<=a+1) for a in s])
    from scipy.spatial import cKDTree
    kd=cKDTree(lq*S);linje=shapely.LineString(p);smal=linje.buffer(5);brikker={}
    ud=[]
    box=shapely.LineString(lq).buffer(.0052);shapely.prepare(box)
    for i in TR.query(box,predicate='intersects'):
        c=shapely.get_coordinates(G[i]);w=VAEGT[K[i]];_,j=kd.query(c*S);a=j[len(j)//2]
        xy=np.c_[q[j,0]+(c[:,0]-lq[j,0])*111320*np.cos(np.radians(c[:,1])),(c[:,1]-ll[0,1])*111200]
        g=shapely.LineString(xy)
        # små veje kun i byen, og kun tæt på
        nær=300 if w else 260
        if not w and mot[a]==0:continue
        omr=brikker.get(a//3*3)
        if omr is None:
            u=shapely.LineString(q[max(0,a//3*3-8):a//3*3+12]);omr=brikker[a//3*3]=(u.buffer(300),u.buffer(260))
        g=g.intersection(omr[0 if w else 1]).difference(smal).simplify(1.5)
        for h in getattr(g,'geoms',[g]):
            if h.geom_type!='LineString' or h.length<12:continue
            z=np.round(shapely.get_coordinates(h)).astype(int);z=np.r_[z[:1],np.diff(z,axis=0)]
            _,b=cKDTree(q).query(shapely.get_coordinates(h)[len(z)//2]);ud.append([int(b)*100,w]+z.flatten().tolist())
    ud.sort(key=lambda a:a[0]);f=f'{D}/{by}-kort.json';json.dump(ud,open(f,'w'),separators=(',',':'))
    import gzip
    print(by,'afvigelse',round(best[0],2),'slut',round(slut,2),'veje',len(ud),os.path.getsize(f)//1000,'kB, gzip',len(gzip.compress(open(f,'rb').read()))//1000,flush=True)
