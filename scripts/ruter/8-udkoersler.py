# Hvilken udkørsel ruten tager i hver rundkørsel ("tag 2. udkørsel"). Talt på de rigtige veje og deres ensretninger. Kræver veje.parquet fra 2-hent.py.
# Køres med stien til koer/ruter/ og skriver tallet som 8. felt i "rund". Kan tallet ikke findes sikkert, bliver det 0.
import json,sys,numpy as np,shapely,pyarrow.parquet as pq
D=sys.argv[1];T=pq.read_table('veje.parquet',columns=['names','class','connectors','access_restrictions','geometry'])
G=shapely.from_wkb(T['geometry'].to_numpy(zero_copy_only=False));TR=shapely.STRtree(G);S=np.array([.6,1])
ot=(-2.2913,53.4631);nr=TR.query(shapely.box(ot[0]-.004,ot[1]-.003,ot[0]+.004,ot[1]+.003))
kand=np.unique(np.round(np.vstack([shapely.get_coordinates(G[i]) for i in nr]),7),axis=0)
naer=shapely.union_all(G[TR.query(shapely.box(ot[0]-.02,ot[1]-.015,ot[0]+.02,ot[1]+.015))])
def ruten(l,o):
    p=np.r_[[[0,0]],np.cumsum(np.array(l).reshape(-1,2),0)]/10;la=o[1]+p[:,1]/111200;k=np.cos(np.radians((la[1:]+la[:-1])/2));return p,np.c_[o[0]+np.r_[0,np.cumsum(np.diff(p[:,0])/111320/k)],la]
inde=lambda b,a:b is None or b[0]<=a<=b[1]
for by in ['blackburn','derby','wolves','west-brom','cardiff','west-ham','southampton']:
    f=f'{D}/{by}.json';d=json.load(open(f));o=min(kand,key=lambda o:shapely.distance(shapely.points(ruten(d['p'][:60],o)[1]),naer).mean())
    p,ll=ruten(d['p'],o);cum=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];ved=lambda s:np.array([np.interp(s,cum,p[:,0]),np.interp(s,cum,p[:,1])])
    for q in d['rund']:
        c=np.array(q[2:4]);r=q[4];i=np.hypot(*(p-c).T).argmin();L0=ll[i];k=np.cos(np.radians(L0[1]));M=lambda g:np.c_[p[i,0]+(g[:,0]-L0[0])*111320*k,p[i,1]+(g[:,1]-L0[1])*111200]
        cl=(L0[0]+(c[0]-p[i,0])/111320/k,L0[1]+(c[1]-p[i,1])/111200);w=(r+70)/111200;ud=[];paa=lambda z:abs(np.hypot(*(z-c))-r)<max(5,.25*r)
        for n in TR.query(shapely.box(cl[0]-w/k,cl[1]-w,cl[0]+w/k,cl[1]+w),predicate='intersects'):
            z=M(shapely.get_coordinates(G[n]));cu=np.r_[0,np.cumsum(np.hypot(*np.diff(z,axis=0).T))];L=cu[-1];con=T['connectors'][int(n)].as_py() or []
            at=lambda a:np.array([np.interp(a*L,cu,z[:,0]),np.interp(a*L,cu,z[:,1])])
            for a,b in zip(con,con[1:]):
                mid=(a['at']+b['at'])/2;fr=bk=True
                for s in T['access_restrictions'][int(n)].as_py() or []:
                    h=s['when'] or {}
                    if s['access_type']!='denied' or not inde(s['between'],mid) or h.get('during') or h.get('vehicle') or h.get('recognized') or h.get('using') or h.get('mode') and not set(h['mode'])&{'motor_vehicle','car','vehicle'}:continue
                    if h.get('heading')!='backward':fr=False
                    if h.get('heading')!='forward':bk=False
                A,B=at(a['at']),at(b['at']);le=(b['at']-a['at'])*L
                if paa(A) and paa(B) and paa(at(mid)) and not (fr and bk):continue # selve ringen
                for u,ok,sg in((A,fr,1),(B,bk,-1)):
                    if ok and paa(u) and np.hypot(*(at((a['at'] if sg>0 else b['at'])+sg*min(12,le/2)/L)-c))>np.hypot(*(u-c))+1:ud.append((u,(T['names'][int(n)].as_py() or {}).get('primary') or T['class'][int(n)].as_py()))
        v=lambda u:np.arctan2(u[1]-c[1],u[0]-c[0]);v0=v(ved(q[0]));frem=lambda u:(v0-v(u))%(2*np.pi) # med uret
        l=sorted((frem(u)*r,navn) for u,navn in ud);l=[a for a in l if 3<a[0]<2*np.pi*r-3];e=[]
        for a in l:
            if not e or a[0]-e[-1][0]>3:e.append(a)
        mål=frem(ved(q[1]))*r;if_=[j for j,a in enumerate(e) if abs(a[0]-mål)<4];n=if_[0]+1 if if_ else 0
        if not n: # ringen er delt i flere stykker: følg ruten, til den forlader kransen
            tæt=lambda s:abs(np.hypot(*(ved(s)-c))-r)<max(3,.06*r);s0,s1=q[0],q[1]
            while tæt(s1+1):s1+=1
            while tæt(s0-1):s0-=1
            v1=v(ved(s0));e2=sorted(((v1-v(u))%(2*np.pi)*r,navn) for u,navn in ud);e3=[]
            for a in e2:
                if 3<a[0]<2*np.pi*r-3 and (not e3 or a[0]-e3[-1][0]>3):e3.append(a)
            m2=(v1-v(ved(s1)))%(2*np.pi)*r;j=min(range(len(e3)),key=lambda j:abs(e3[j][0]-m2));n=j+1 if abs(e3[j][0]-m2)<12 else 0
            print('   fulgt',s0-q[0],s1-q[1],round(m2),[(round(a),b) for a,b in e3],n)
        q[7:]=[n]
        print(by,round(q[0]),'r',r,'ud ved',round(mål),[(round(a),n) for a,n in e],'->',q[7],flush=True)
    json.dump(d,open(f,'w'),separators=(',',':'),ensure_ascii=False)
