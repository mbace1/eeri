# EERI: the ones who live and work in each world, in PARTS, one sheet (js/folk-cast.js).
#   python3 art-src/tools/build-folk.py <delivery folder>
# Every part keeps the scale it was painted at, so a puppet is put together in the
# painting's own pixels: SCALE here is the only number between the two.
import sys
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
SCALE = 0.4
PARTS = {
    'mole': 'body head wink hat hand ring', 'paint': 'body wink lid stripe leg brush', 'mixer': 'drum frame wink wheel splash',
    'frog': 'lids body throat fold kick front', 'crab': 'shell claw pinch small leg eye valve', 'drip': 'body flat long foot splash',
    'owl': 'body front head wink wing cone', 'beaver': 'body head wink arm leg tail plank', 'hedgehog': 'body head back front ball berry',
    'moth': 'body wing hind head wink', 'bat': 'body head wink wing far hang', 'forklift': 'body wink mast fork wheel box',
}
out = []
for who, names in PARTS.items():
    f = islands(f'cast/{who}-parts.png', 900); names = names.split(); assert len(f) == len(names), (who, len(f))
    out += [(who + n.capitalize(), im, SCALE) for n, im in zip(names, f)]
pack('folk_v1', 2048, out)
