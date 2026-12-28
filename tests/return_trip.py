from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
# Run from the repository root with Python Playwright and Chromium.
errors=[]
def route(r):
 path=urlparse(r.request.url).path.lstrip('/')
 file=Path(path or '.')
 if file.is_dir():file=file/'index.html'
 if file.is_file() and file.resolve().is_relative_to(Path.cwd()):r.fulfill(path=file)
 else:r.fulfill(status=404)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 for title in ['umbral']:
  for mobile in [False,True]:
   page=b.new_page(viewport=dict(width=390,height=844) if mobile else dict(width=1440,height=900),has_touch=mobile,is_mobile=mobile)
   page.route('**/*',route)
   page.on('pageerror',lambda e:print(e,flush=True) or errors.append(str(e)))
   page.goto('https://demo.invalid/'+title+'/')
   page.set_default_timeout(8000)
   page.click('#returnTrip')
   page.wait_for_function('()=>!prevFrame')
   page.keyboard.down('ArrowRight')
   page.wait_for_selector('#lightLamp',timeout=25000)
   page.keyboard.up('ArrowRight')
   if mobile:page.tap('#lightLamp')
   else:page.keyboard.press('x')
   page.wait_for_function('()=>lake.lights===1 && bridge(0)===1')
   result=page.evaluate("""()=>{
    keys.add('right')
    const jumps=[824,1085,1900,2220,2510,3270];let again=-1
    for(let i=0;i<3300;i++){
      if(lake.near)$('lightLamp').click()
      if(hero.x>=jumps[0]){jumps.shift();buffer=.1;again=i+40}
      if(i===again)buffer=.1
      riverStep(1/120)
      if(fall||mode==='win')break
    }
    return [hero.x,lake.lights,mode,fall]
   }""")
   assert result[1:]==[3,"win",0],result
   page.wait_for_selector('#retry')
   page.click('#retry')
   page.wait_for_function("()=>lake.lights===0&&mode==='play'")
   page.click('#pause')
   page.click('#back')
   page.click('#start')
   page.click('#skip')
   page.wait_for_function("()=>mode==='play'&&!lake.active&&!prevFrame")
   # Simulate the last blow and let the normal ending hand off to the epilogue.
   page.evaluate('''()=>{
    hero.x=goal-80;hero.y=540;view=hero.x;startDuel();beginBlades();victory();finale(12)
   }''')
   page.wait_for_selector('#ok')
   page.click('#ok')
   page.wait_for_function("()=>mode==='play'&&lake.active&&!prevFrame")
   assert page.evaluate('''()=>{
    keys.add('right')
    for(let i=0;i<900;i++)riverStep(1/120)
    if(!lake.near||$('lightLamp').hidden||elapsed>noticeUntil)return false
    $('lightLamp').click()
    for(let i=0;i<500&&!fall;i++)riverStep(1/120)
    if(!fall)return false
    keys.clear()
    for(let i=0;i<100;i++)riverStep(1/120)
    return lake.lights===1&&hero.floor===1
   }''')
   assert not errors,errors
   page.close()
