# EERI: what is inside the houses of Worlds 1, 2, 4 and 5 and in the barn: a wall to each and what
# stands against it (art PR #39).
#   python3 art-src/tools/build-rooms.py <delivery folder>
# Prints the rectangles for js/farm-cast.js (ROOMS).
import sys
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
THINGS = {
    'house': 'ladder paint rug robot lamp sofa toolbox plant', 'station': 'gauge wheel pump pipe bend lamp fish lever',
    'mill': 'rollers planks saw dust bench lamp pencil broom', 'depot': 'cart gifts crate tape lamp trolley nap bucket', 'barn': None,
}
LEAVE = {'house': ['ladder'], 'station': ['lever', 'bend'], 'mill': ['saw'], 'depot': ['crate']}   # what looks like something to climb, pull, fear or find
if __name__ == '__main__':
    out = []
    for room, names in THINGS.items():
        t = islands(f'inside/{room}-things.png'); print(room, len(t), [i.size for i in t])
        if names: assert len(t) == 8; out += [(room + n.capitalize(), im, 0.6) for n, im in zip(names.split(), t) if n not in LEAVE.get(room, [])]
    pack('rooms_v1', 2048, out)
    # he wears a dark shirt: the two darkest walls come up a little
    for w, up in (('house', 0), ('station', 0.2), ('mill', 0.2), ('depot', 0.2), ('barn', 0.2)):
        im = Image.open(SRC + f'inside/{w}-wall.png').convert('RGB').resize((1024, 1024), Image.LANCZOS)
        if up: im = Image.blend(im, Image.new('RGB', im.size, {'station': '#7fd0c4', 'mill': '#e8b478', 'depot': '#7f9fe8', 'barn': '#f0b487'}[w]), up)
        im.save(f'{A}wall_{w}_v1.webp', quality=84, method=6)
