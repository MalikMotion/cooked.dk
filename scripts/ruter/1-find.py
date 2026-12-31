# Overture Maps, udgave 2026-12-16.0. Kør filerne i nummerorden i en tom mappe (kræver pyarrow, shapely, scipy). Resultatet i ud/ er koer/ruter/.
import pyarrow.fs as fs,pyarrow.parquet as pq,concurrent.futures as cf,pickle,time
S=fs.S3FileSystem(anonymous=True,region='us-west-2')
P='overturemaps-us-west-2/release/2026-12-16.0/theme=transportation/type=segment/'
F=[f for f in S.get_file_info(fs.FileSelector(P)) if f.size]
print(len(F),sum(f.size for f in F)/1e9)
B=(-3.6,50.8,0.35,53.95)
def g(f):
    m=pq.ParquetFile(S.open_input_file(f.path)).metadata;o=[]
    n=[m.schema.column(i).path for i in range(len(m.schema))];ix={k:n.index('bbox.'+k) for k in('xmin','xmax','ymin','ymax')}
    for r in range(m.num_row_groups):
        q=m.row_group(r);s={k:q.column(i).statistics for k,i in ix.items()}
        if s['xmin'].min<=B[2] and s['xmax'].max>=B[0] and s['ymin'].min<=B[3] and s['ymax'].max>=B[1]:o.append((r,q.num_rows,q.total_byte_size))
    return f.path,o,n
t=time.time()
with cf.ThreadPoolExecutor(16) as e:R=list(e.map(g,F))
print(time.time()-t,R[0][2]);R=[(p,o) for p,o,_ in R if o]
for p,o in R:print(p[-30:],len(o),sum(a[1] for a in o),sum(a[2] for a in o)/1e6)
pickle.dump(R,open('rg.pkl','wb'))
