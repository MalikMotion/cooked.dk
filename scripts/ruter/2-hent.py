import pyarrow.fs as fs,pyarrow.parquet as pq,pyarrow as pa,pyarrow.compute as pc,concurrent.futures as cf,pickle,time
S=fs.S3FileSystem(anonymous=True,region='us-west-2');R=pickle.load(open('rg.pkl','rb'))
C=['id','names.primary','subtype','class','subclass','connectors','road_flags','access_restrictions','speed_limits','prohibited_transitions','routes','geometry']
def g(a):
    p,r=a
    t=pq.ParquetFile(S.open_input_file(p),pre_buffer=True).read_row_group(r,columns=C)
    return t.filter(pc.and_(pc.equal(t['subtype'],'road'),pc.is_in(t['class'],pa.array(['motorway','trunk','primary','secondary','tertiary','unclassified','residential']))))
J=[(p,o[0]) for p,q in R for o in q];t=time.time();L=[]
with cf.ThreadPoolExecutor(10) as e:
    for i,x in enumerate(e.map(g,J)):L.append(x)
T=pa.concat_tables(L);print(len(T),time.time()-t);pq.write_table(T,'veje.parquet')
print(T.schema)
