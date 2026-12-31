from pathlib import Path
import base64
src=Path('src')
def read(name):return (src/name).read_text()
fonts=''
for f in sorted(src.glob('*.woff')):
 name='Barlow' if 'Barlow' in f.name else 'DM'
 weight=700 if '700' in f.name else 400
 fonts+="@font-face{font-family:%s;font-weight:%d;src:url(data:font/woff;base64,%s) format('woff');font-display:swap}\n"%(name,weight,base64.b64encode(f.read_bytes()).decode())
logo=read('logo.svg')
html=''' <!doctype html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#101113"><meta name="apple-mobile-web-app-capable" content="yes">
<title>kupmirum · APP_VERSION</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='13' fill='%23101113'/%3E%3Cpath fill='%23f8efd9' d='M14 8h10v27l10-17h11L33 37l13 20H34L24 40v17H14Z'/%3E%3Ccircle cx='51' cy='12' r='6' fill='%23ff5240'/%3E%3C/svg%3E">
<style>'''+fonts+read('style.css')+'''</style></head>
<body><main id="app"></main><dialog id="modal"></dialog><div role="status" id="notice"></div>
<script>'''+read("core.js")+'\n'+read('ui.js').replace('LOGOMARK',logo)+'''</script>
<!-- '''+read("Barlow-OFL.txt")+read("DM-OFL.txt")+''' --></body></html>'''
version='0.4.1'
Path('index.html').write_text(html.replace('APP_VERSION',version))
