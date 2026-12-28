# EERI: the wagons of the train, one from each world, and the landmarks on its line (art PR #39).
#   python3 art-src/tools/build-train2.py <delivery folder>
# Prints the rectangles for js/journey.js. (The engine is art-src/tools/build-train.py's.)
import sys
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
PARTS = {'pipes': 'tank wheel valve', 'robots': 'coach wheel door', 'night': 'car wheel lamp', 'site': 'tub wheel bricks', 'logs': 'wheel logs flat log', 'farm': 'pen wheel hay'}
if __name__ == '__main__':
    out = []
    for w, names in PARTS.items():
        t = islands(f'train/wagon-{w}-parts.png'); print(w, [i.size for i in t]); names = names.split(); assert len(t) == len(names), (w, len(t))
        out += [(n, im, 0.62) for n, im in zip(names, t) if n not in ('wheel', 'log')]
    t = islands('train/engine-parts.png', 1200); print('engine', [i.size for i in t]); assert len(t) == 10, len(t)
    out += [(n, im, 0.62) for n, im in (('puffA', t[1]), ('puffB', t[3]), ('puffC', t[6]), ('bell', t[7]))]
    pack('train2_v1', 2048, out)
    out = [(n, im, 580 / im.width) for n in ('site', 'pipes', 'farm', 'forest', 'night', 'yard') for im in [cut(f'map/map-{n}.png')]]
    st = cut('map/map-station.png'); out.append(('station', st, 880 / st.width)); sig = islands('map/map-signal.png'); print('signal', [i.size for i in sig]); out += [('stop', sig[0], 0.55), ('go', sig[1], 0.55)]
    pack('map_v1', 2048, out)
