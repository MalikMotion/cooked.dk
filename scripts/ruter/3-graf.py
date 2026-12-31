import pyarrow.parquet as pq,pyarrow.compute as pc,pyarrow as pa,shapely,numpy as np,pickle,time,math
t0=time.time()
END={'ot':(-2.2913,53.4631),'blackburn':(-2.4892,53.7286),'derby':(-1.4473,52.9150),'wolves':(-2.1303,52.5903),'west-brom':(-1.9639,52.5092),'cardiff':(-3.2030,51.4728),'west-ham':(-0.0166,51.5387),'southampton':(-1.3910,50.9058)}
T=pq.read_table('veje.parquet',columns=['id','names','class','subclass','connectors','access_restrictions','speed_limits','routes','road_flags','geometry'])
big=pc.is_in(T['class'],pa.array(['motorway','trunk','primary','secondary','tertiary'])).to_numpy(zero_copy_only=False)
idx=np.flatnonzero(~big);b=shapely.bounds(shapely.from_wkb(T['geometry'].take(pa.array(idx)).to_numpy(zero_copy_only=False)))
m=np.zeros(len(idx),bool)
for lo,la in END.values():m|=(abs(b[:,0]-lo)<.02)&(abs(b[:,1]-la)<.012)
keep=np.sort(np.concatenate([np.flatnonzero(big),idx[m]]));T=T.take(pa.array(keep));print(len(T),time.time()-t0)
node={};E=[];meta=[]
D={'motorway':70,'trunk':60,'primary':45,'secondary':40,'tertiary':35,'unclassified':25,'residential':20}
def inde(b,a):return b is None or (b[0]<=a<=b[1])
geo=shapely.from_wkb(T['geometry'].to_numpy(zero_copy_only=False))
c=T.to_pydict()if False else {k:T[k].to_pylist() for k in['id','names','class','subclass','connectors','access_restrictions','speed_limits','routes','road_flags']}
print('laest',time.time()-t0)
for i in range(len(geo)):
    con=c['connectors'][i]
    if not con or len(con)<2:continue
    xy=shapely.get_coordinates(geo[i]);k=np.cos(np.radians(xy[:,1].mean()))
    seg=np.hypot(np.diff(xy[:,0])*111320*k,np.diff(xy[:,1])*111200);cum=np.r_[0,np.cumsum(seg)];L=cum[-1]
    if L==0:continue
    for a,b in zip(con,con[1:]):
        mid=(a['at']+b['at'])/2;f=bk=True
        for r in c['access_restrictions'][i] or []:
            if r['access_type']!='denied' or not inde(r['between'],mid):continue
            w=r['when'] or {}
            if w.get('during') or w.get('vehicle') or w.get('recognized') or w.get('using'):continue
            if w.get('mode') and not set(w['mode'])&{'motor_vehicle','car','vehicle'}:continue
            h=w.get('heading')
            if h!='backward':f=False
            if h!='forward':bk=False
        if not(f or bk):continue
        sp=None
        for s in c['speed_limits'][i] or []:
            if s['max_speed'] and inde(s['between'],mid) and not (s['when'] or {}).get('during') and not (s['when'] or {}).get('vehicle'):sp=s['max_speed']['value']*(1 if s['max_speed']['unit']=='mph' else .621)
        u=node.setdefault(a['connector_id'],len(node));v=node.setdefault(b['connector_id'],len(node))
        A,B=a['at']*L,b['at']*L;q=np.vstack([[np.interp(A,cum,xy[:,0]),np.interp(A,cum,xy[:,1])],xy[(cum>A+.01)&(cum<B-.01)],[np.interp(B,cum,xy[:,0]),np.interp(B,cum,xy[:,1])]])
        ref=[r['ref'] for r in c['routes'][i] or [] if r['ref'] and inde(r['between'],mid)]
        meta.append((c['class'][i],c['subclass'][i]=='link',sp,(c['names'][i] or {}).get('primary'),ref,B-A,q.astype('f8'),c['id'][i],[z for f0 in (c['road_flags'][i] or []) for z in f0['values']]))
        n=len(meta)-1
        if f:E.append((u,v,n,1))
        if bk:E.append((v,u,n,-1))
print(len(node),len(E),time.time()-t0)
pickle.dump((list(node),np.array(E),meta,END,D),open('graf.pkl','wb'),protocol=5);print(time.time()-t0)
