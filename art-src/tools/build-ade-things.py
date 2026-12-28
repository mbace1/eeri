# EERI: what is Ade's (art PR #39): her balloon, its basket, and the two face badges.
#   python3 art-src/tools/build-ade-things.py <delivery folder>
# Prints the rectangles for js/farm-cast.js. (Her body is build-ade.py; her ball is drawn in js/ball.js.)
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
b, k = islands('ade/balloon.png')
a = np.array(k.getchannel('A')); wide = (a > 60).sum(1); rim = next(y for y in range(len(wide)) if wide[y] > k.width * 0.7)
k = k.crop((0, rim, k.width, k.height)); k = k.crop(box(k))                   # its own strings are short: js/mate.js ties longer ones
pack('ade_v1', 1024, [('adeBalloon', b, 0.75), ('adeBasket', k, 0.75), ('badgeAde', cut('ade/badge-ade.png'), 0.3), ('badgeEeri', cut('ade/badge-eeri.png'), 0.3)])
