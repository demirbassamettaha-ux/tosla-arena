import asyncio,sys,http.server,threading,functools
from playwright.async_api import async_playwright
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory='/home/claude/w/site');h.log_message=lambda *a:None
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory='/home/claude/w/site',**k)
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=sv.serve_forever,daemon=True).start();URL=f'http://127.0.0.1:{sv.server_port}/'
async def go(fn,w=1280,h=720):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
        pg=await b.new_page(viewport={'width':w,'height':h});pg.on('console',lambda m:print('C',m.type,m.text) if m.type in('error','warning') and 'ReadPixels' not in m.text else None);pg.on('response',lambda r:print(r.status,r.url) if r.status>=400 else None);pg.on('pageerror',lambda e:print('ERR',e))
        await pg.goto(URL);await pg.wait_for_timeout(3000);await fn(pg);await b.close()
