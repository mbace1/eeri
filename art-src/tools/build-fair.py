# EERI: the seesaw, the hay lift and the hot-air balloon (art PR #39).
#   python3 art-src/tools/build-fair.py <delivery folder>
# Prints the rectangles for js/farm-cast.js.
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
SETS = [('seesaw-parts', 'plank barrel sacks', 0.6), ('haylift-parts', 'beam pulley rope deck sack', 0.5), ('balloon-parts', 'envelope cord bag cordB wicker bagB cordC flame cordD', 1)]
out = []
for f, names, k in SETS:
    t = islands(f'works/{f}.png', 900); names = names.split(); print(f, [i.size for i in t]); assert len(t) == len(names), (f, len(t))
    out += [(n, im, k) for n, im in zip(names, t) if n not in ('cordB', 'cordC', 'cordD', 'bagB')]
pack('fair_v1', 1024, out)
