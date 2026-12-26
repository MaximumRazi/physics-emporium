"""Build live and rehearsal Arena from source templates and shared fragments.

Edit server-core.mjs, client-core.js, arena-shell.html, review.js or the
named JS/CSS fragments. Generated HTML/Worker/client files are not sources.
The bank is the existing packed local question bank, not rebuilt here.
"""
import base64,json,re
from pathlib import Path
from html.parser import HTMLParser

ROOT=Path(__file__).resolve().parent
def read(file): return (ROOT/file).read_text(encoding='utf8')
def write(file,content): (ROOT/file).write_bytes(content.encode('utf8'))
def fill(s,marker,value):
    if s.count(marker)!=1: raise ValueError(f'Expected one {marker}, found {s.count(marker)}')
    return s.replace(marker,value)
def fragments(s):
    return re.sub(r'/\* @FRAGMENT:([\w.-]+)@ \*/',lambda m:read(m[1]),s)
class IDs(HTMLParser):
    def __init__(self): super().__init__(); self.ids=set()
    def handle_starttag(self,tag,attrs):
        id=dict(attrs).get('id')
        if id:
            if id in self.ids: raise ValueError(f'Duplicate HTML ID: {id}')
            self.ids.add(id)
def verify(html):
    if re.search(r'@(?:STYLES|CLIENT|REHEARSAL|NAV|DEMO_CSP|DEMO|FRAGMENT:)@?',html):
        raise ValueError('Unexpanded template placeholder')
    parser=IDs();parser.feed(html)
    required={'game','pin','scores','answer','submit','showQuestion','prestige','xpReceipt'}
    if not required<=parser.ids: raise ValueError(f'Missing IDs: {required-parser.ids}')
    if '\ufffd' in html: raise ValueError('Unexpected replacement character')
def make_html(client,demo):
    rehearsal='''<section id="society"><div class="tag">Arena · Private rehearsal</div><div><label>Players <select id="size"><option>2</option><option>4</option><option selected>6</option><option>8</option></select></label><label>XP test tier <select id="xpTier"><option value="1">Novice ×1</option><option value="2">Challenger ×1.5</option><option value="3">Brutal ×2</option></select></label><button id="fast" class="secondary">Sample podium</button></div><p class="tiny">Names are assigned on entry. Opponents and scores are simulated. The XP test tier changes XP only; sample questions remain the same.</p></section>'''
    csp='''<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; form-action 'none'">'''
    nav='<strong>ESAT Superstars</strong>' if demo else '<a href="https://physicsemporium.com/sanctum/learning/esat-superstars/">‹ Superstars solo</a>'
    page=read('arena-shell.html')
    for key,value in {'STYLES':fragments(read('base.css')),'CLIENT':client,'DEMO_CSP':csp if demo else '', 'NAV':nav,'REHEARSAL':rehearsal if demo else ''}.items():
        page=fill(page,'@'+key+'@',value)
    if not demo:
        page=page.replace('<h2>Enter the Arena</h2>','<h2>Enter the Arena</h2><p><a href="/duel" class="secondary" style="display:block;text-align:center;padding:12px;border:1px solid #8d754b;border-radius:12px">The Eldritch Duel · 2 scholars</a></p>')
    verify(page)
    return page
def main():
    if not (ROOT/'arena-bank.mjs').is_file():raise FileNotFoundError('arena-bank.mjs')
    # Two-player Top Trumps: the deck comes from the solo game's cards-data.js.
    import subprocess
    cards=json.loads(subprocess.run(['node','-e','const window={};'+(ROOT.parent/'sanctum/frippery/top-trumps/cards-data.js').read_text(encoding='utf8')+';process.stdout.write(JSON.stringify(window.ALL_CARDS))'],capture_output=True,text=True,check=True).stdout)
    keep=['name','role','era','img','wiki','blurb','facts','theory','experiment','maths','influence','weirdness']
    cards=[{k:c[k] for k in keep if k in c} for c in cards]
    if len(cards)<40 or any(not isinstance(c.get(k),int) for c in cards for k in keep[-5:]): raise ValueError('Top Trumps cards incomplete')
    write('trumps-cards.js','// Written by build.py from ../sanctum/frippery/top-trumps/cards-data.js. Do not edit.\nconst TT_CARDS='+json.dumps(cards,ensure_ascii=False)+';\n')
    server=fragments(read('server-core.mjs'))
    core=fragments(read('client-core.js'))
    live=fill(core,'@DEMO@','false')
    shuffle=re.search(r'function shuffle\(a\).*',server)[0]
    demo=fill(core,'@DEMO@','true')+'\n'+shuffle+'\n'+read('scoring.js')+'\n'+read('review.js')
    html=make_html(live,False);preview=make_html(demo,True)
    write('live-client.js',live);write('review-client.js',demo)
    (ROOT/'view').mkdir(exist_ok=True)
    write('Arena-Rehearsal.html',preview);write('view/index.html',preview)
    duel=fill(fill(read('duel-shell.html'),'@DUEL_CSS@',fragments(read('base.css'))+'\n'+read('duel.css')),'@DUEL_CLIENT@',fragments(read('duel-client.js')))
    parser=IDs();parser.feed(duel)
    # Pictures travel inside the Worker as base64 and are served from /art/.
    art={p.name:base64.b64encode(p.read_bytes()).decode() for p in sorted((ROOT/'art').glob('*.webp'))}
    write('arena-art.mjs','export default '+json.dumps(art)+';\n')
    trumps=fill(fill(read('trumps-shell.html'),'@TRUMPS_CSS@',read('trumps.css')),'@TRUMPS_CLIENT@',read('trumps-client.js'))
    parser=IDs();parser.feed(trumps)
    if '@TRUMPS' in trumps or '\ufffd' in trumps: raise ValueError('Top Trumps page incomplete')
    write('arena-beta-worker.mjs',server+'const TRUMPS_HTML='+json.dumps(trumps,ensure_ascii=False)+';\n'+'const HTML='+json.dumps(html,ensure_ascii=False)+';\nconst PREVIEW='+json.dumps(preview,ensure_ascii=False)+';\nconst DUEL_HTML='+json.dumps(duel,ensure_ascii=False)+';\n')
if __name__=='__main__': main()
