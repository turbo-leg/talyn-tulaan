import http.server,threading,functools,base64,mimetypes,sys,os,json
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DEPS=os.environ.get('TT_DEPS',ROOT+'/node_modules');NM=DEPS+'/three'
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a): pass
H.extensions_map={**H.extensions_map,'.js':'text/javascript','.glb':'model/gltf-binary'}
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();PORT=srv.server_port
def open_page(p,path,w=1280,h=720,**k):
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);early=k.pop('early',0);c=b.new_context(viewport=dict(width=w,height=h),**k);pg=c.new_page(); pg.add_init_script('window.TT_ALL=1') if not early else None
    pg.on('console',lambda m:print('[console]',m.type,m.text[:600]) if m.type in('error','warning') and 'GPU stall' not in m.text else None);pg.on('pageerror',lambda e:print('[pageerror]',e))
    def three(r): r.fulfill(path=NM+r.request.url.split('three@0.187.0')[1],content_type='text/javascript')
    pg.route('**/npm/three@0.187.0/**',three); pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(f'http://127.0.0.1:{PORT}/{path}'); return b,pg
def save(d,f): open(f,'wb').write(base64.b64decode(d.split(',')[1]))
