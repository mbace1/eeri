# EERI: what works on the farm and at the sawmill (art PR #39).
#   python3 art-src/tools/build-works2.py <delivery folder>
# Prints the rectangles for js/farm-cast.js.
import sys
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
SETS = [
    ('hay-bounce', 'hayRest hayHigh hayFlat', 0.6), ('tyreswing', 'tyre', 0.62), ('well-parts', 'crank wellHouse rope bucket', 0.55),
    ('sawbench-parts', 'sawBlade sawHood sawCart sawLog sawHalfA sawHalfB sawDust sawBench', 0.55), ('bandsaw-parts', 'shed bandWheel bandFrame bandTable bandPlanks bandDust', 0.55),
    ('shredder-parts', 'shredBody shredWheel shredHopper shredChute shredTyre shredChips', 0.6), ('weathercock-parts', 'cock vanePole plateA vaneArrow plateB plateC plateD', 0.4),
    ('farm-signs', 'signCarrot signPig signTractor signHen signDrop signArrow', 0.42), ('crates', 'crateRed crateGreen crateEmpty crateSpill crateBlank crateEyes', 0.42),
]
if __name__ == '__main__':
    out = []
    for f, names, k in SETS:
        t = islands(f'works/{f}.png'); names = names.split(); print(f, len(t), len(names), [i.size for i in t])
        if '--look' in sys.argv: [i.save(f'{sys.argv[-1]}/{f}-{n}.png') for n, i in enumerate(t)]; continue
        assert len(t) == len(names), f
        out += [(n, im, k) for n, im in zip(names, t)]
    if out: pack('works2_v1', 2048, out)
