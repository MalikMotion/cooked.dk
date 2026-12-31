import pyarrow.fs as fs,pyarrow.parquet as pq,pyarrow as pa,pyarrow.compute as pc,concurrent.futures as cf,collections
S=fs.S3FileSystem(anonymous=True,region='us-west-2');P='overturemaps-us-west-2/release/2026-12-16.0/theme=base/type=infrastructure/';B=(-3.6,50.8,0.35,53.95)
F=[f.path for f in S.get_file_info(fs.FileSelector(P)) if f.size]
def g(p):
    f=pq.ParquetFile(S.open_input_file(p),pre_buffer=True);m=f.metadata;n=[m.schema.column(i).path for i in range(len(m.schema))];ix=[n.index('bbox.'+k) for k in('xmin','ymin','xmax','ymax')];o=[]
    for r in range(m.num_row_groups):
        s=[m.row_group(r).column(i).statistics for i in ix]
        if s[0].min<=B[2] and s[2].max>=B[0] and s[1].min<=B[3] and s[3].max>=B[1]:
            t=f.read_row_group(r,columns=['subtype','class','bbox']);o.append(t.filter(pc.equal(t['class'],'traffic_signals')))
            if len(o)==1:print(collections.Counter(x for x in t['class'].to_pylist() if x and 'tra' in x))
    return o
with cf.ThreadPoolExecutor(8) as e:T=[t for q in e.map(g,F) for t in q]
T=pa.concat_tables(T);print(len(T));pq.write_table(T,'signaler.parquet')
