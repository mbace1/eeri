# EERI: everybody who says hello on the calm stretches (js/rest-events.js), one sheet.
#   python3 art-src/tools/build-residents.py <delivery folder>
import sys
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
pack('residents_v1', 2048, [(n, im, h / im.height) for n, f, h in [(n, f'cast/{n}-whole.png', 330) for n in ('mole', 'paint', 'mixer', 'frog', 'crab', 'drip', 'owl', 'beaver', 'hedgehog', 'moth', 'bat', 'forklift')] + [(n, f'people/{n}-whole.png', 430) for n in ('grandma', 'grandpa', 'farmgirl')] for im in [cut(f)]])
