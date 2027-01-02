"""Pack Blender's transparent layers into one shared stylesheet for TV and mobile."""
from pathlib import Path
import base64
layers='win wink web blink sleep kiss eyes right shut lick clock tomato splat poke tongue gas clap rum heart star leg'
def css(k):
    webp=(Path('art/frames')/(k+'.webp')).read_bytes()
    return '.km-'+k+'{background-image:url(data:image/webp;base64,'+base64.b64encode(webp).decode()+')}'
Path('src/cast.css').write_text('\n'.join(map(css,layers.split()))+'\n')
