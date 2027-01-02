"""Build a single-file HTML with the same data and UI as the static site."""
from pathlib import Path
import base64,re
base=Path(__file__).resolve().parent
def uri(name,mime):return 'data:'+mime+';base64,'+base64.b64encode((base/name).read_bytes()).decode()
html=(base/'index.html').read_text(encoding='utf8').replace('brand.png',uri('brand.png','image/png'))
css=(base/'style.css').read_text(encoding='utf8').replace('url(round.woff2)','url('+uri('round.woff2','font/woff2')+')')
css=css.replace('url(field.webp)','url('+uri('field.webp','image/webp')+')')
html=re.sub(r'\?v=(?:202612(?:29|30)|2027010[12])[a-z0-9]*', '', html)
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
def script(p):return '<script>\n'+p.read_text(encoding='utf8')+'\n</script>'
def inline(m):
    name=m[1]
    extra=''.join(script(p)+'\n'for p in sorted((base/'data').glob('[rf]*.js'))) if name=='app.js' else ''
    return extra+script(base/name)
html=re.sub(r'<script defer src="([^"]+)"></script>',inline,html)
(base/'ngc.html').write_text(html,encoding='utf8')
