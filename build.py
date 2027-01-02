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
audio=read('audio.js').replace('FOLEY_WAV',base64.b64encode((src/'foley.wav').read_bytes()).decode())
html=''' <!doctype html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#101113"><meta name="apple-mobile-web-app-capable" content="yes">
<title>kupmirum · APP_VERSION</title>
<meta name="apple-mobile-web-app-title" content="kupmirum">
<meta name="mobile-web-app-capable" content="yes">
<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="32x32" href="./icons/app-32.png">
<link rel="manifest" href="./manifest.webmanifest">
<style>'''+fonts+read('style.css')+read('review.css')+read('party.css')+read('joker.css')+read('reactions.css')+read('cast.css')+'''</style></head>
<body><main id="app"></main><dialog id="modal"></dialog><div role="status" id="notice"></div>
<script>'''+read("core.js")+'\n'+audio+'\n'+read('reactions.js')+'\n'+read('joker.js')+'\n'+read('party.js')+'\n'+read('review.js')+'\n'+read('online.js')+'\n'+read('ui.js').replace('LOGOMARK',logo).replace('JOKERMARK',read('mark.svg').strip())+'''</script>
<!-- '''+read("Barlow-OFL.txt")+read("DM-OFL.txt")+''' --></body></html>'''
version='0.9.5'
Path('index.html').write_text(html.replace('APP_VERSION',version))

# Inline the same vector on TV without another request during a game.
tv=Path('tv/index.html')
source=tv.read_text()
prefix,rest=source.split('<template id="jokerFace">')
tv.write_text(prefix+'<template id="jokerFace">'+read('mark.svg').strip()+rest[rest.index('</template>'):])
