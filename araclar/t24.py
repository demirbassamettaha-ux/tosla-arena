from t import *
async def f(p):
    await p.click('[data-mod=bot]');await p.wait_for_timeout(1200);await p.screenshot(path='v1.png')
    await p.click('#basla');await p.wait_for_timeout(900);await p.screenshot(path='v2.png');await p.wait_for_timeout(700);await p.screenshot(path='v3.png')
    await p.click('#araI');print('R',await p.evaluate('ekran'));await p.click('#basla')
    await p.wait_for_function("AR.hal=='bul'",timeout=60000);await p.wait_for_function("AR.bt>1");await p.screenshot(path='v4.png')
    print('R',await p.evaluate("JSON.stringify(AR.r)"));await p.wait_for_function("ekran=='mac'");await p.wait_for_timeout(1500);await p.screenshot(path='v5.png')
    print('R',await p.evaluate("JSON.stringify([M.p[1].i,M.p[1].P.eq,M.p[1].gucler.map(g=>g.id+g.lv.level),M.p[1].ch.ad])"))
    await p.evaluate("()=>{M.p[0].gol=2;macBitti()}");await p.wait_for_timeout(600);await p.screenshot(path='v6.png');await p.click('#sD');print('R',await p.evaluate("ekran"))
    await p.keyboard.press('Escape');await p.wait_for_timeout(200);await p.click('#sec [data-git=menu]');await p.click('[data-mod=iki]');await p.wait_for_timeout(300);print('R',await p.evaluate("$('basla').textContent"));await p.click('#t1');await p.click('#basla');print('R',await p.evaluate("ekran+M.mod"))
asyncio.run(go(f))
