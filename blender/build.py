import os; os.environ.setdefault("OPENBLAS_NUM_THREADS","1"); os.environ.setdefault("OMP_NUM_THREADS","2")
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import chars, shade, horse
try: import moves
except ImportError: moves=None
import khaan; chars.ALL['khaan']=khaan.khaan
import suren; chars.ALL['suren']=suren.suren
import erkhem; chars.ALL['erkhem']=erkhem.erkhem
import zairan; chars.ALL['zairan']=zairan.zairan
import brothers; chars.ALL.update(brothers.MODELS)
for d in('tex','glb_raw'): os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..',d),exist_ok=True)      # not in git
for n in (sys.argv[1:] or [*chars.ALL,'salkhi']):
    t=time.time(); c=(chars.ALL.get(n) or horse.model)(); c.finish(); shade.shade(c)
    if n=='khaan': khaan.clean(c)
    if n=='zairan': zairan.clean(c)
    if n=='suren': suren.clean(c)
    (horse if n=='salkhi' else moves).animate(c)
    c.export(os.path.join(os.path.dirname(__file__),'..','glb_raw',n+'.glb')); print(n,'built in %.0fs'%(time.time()-t),flush=True)
