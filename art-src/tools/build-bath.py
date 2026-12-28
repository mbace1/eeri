# EERI: the car wash, the sprinkler and the waterwheel for the Pipes world (art PR #39).
#   python3 art-src/tools/build-bath.py <delivery folder>
# Prints the rectangles for js/farm-cast.js.
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
SETS = [('wash-bay', 'frame brush roller curtain grate buckets', 0.9), ('waterwheel-parts', 'wheel chute stand splash', 0.8), ('sprinkler-parts', 'friend spin coil hose fan', 0.5)]
out = []
for f, names, k in SETS:
    t = islands(f'works/{f}.png', 900); names = names.split(); print(f, [i.size for i in t])
    if len(t) == len(names): out += [(n, im, k) for n, im in zip(names, t)]
    else: print('  !!', len(t), 'islands for', len(names))
t = islands('water/waterfall-ends.png', 900); print([i.size for i in t]); out.append(('foam', t[-1], 0.6))
pack('bath_v1', 2048, out)
