"""Gabarito (the interface face) for the app, as public/fonts/gabarito.woff2: Latin plus every pinyin vowel.

Gabarito has ǎ and ě but not ǐ ǒ ǔ ǖ ǘ ǚ ǜ, so third tones fell back to another font mid-word. They're
composed here from its own letters and tone marks.
    python3 scripts/build-ui-font.py path/to/Gabarito[wght].ttf
Source: https://github.com/google/fonts/tree/main/ofl/gabarito (SIL OFL 1.1, no reserved name).
Needs: pip install fonttools brotli
"""
import sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.varLib import instancer

src = sys.argv[1]
font = TTFont(src)
font.ensureDecompiled()  # before glyphs are added, so its tables read their own glyph count
cmap = font.getBestCmap()
axis = font['fvar'].axes[0]
ends = [instancer.instantiateVariableFont(TTFont(src), {'wght': w}) for w in (axis.defaultValue, axis.maxValue)]


def box(f, name):
    g = f['glyf'][name]
    g.recalcBounds(f['glyf'])
    return g.xMin, g.yMin, g.xMax, g.yMax


def compose(char, base, mark):
    """`mark` centred over `base`, at both ends of the weight range."""
    b, m = cmap[ord(base)], cmap[ord(mark)]
    if base == 'ı' and f'{m}.narrow' in font.getGlyphOrder():
        m = f'{m}.narrow'  # its own narrow mark, as in its ī
    at = []
    for f in ends:
        B, M = box(f, b), box(f, m)
        # Over a letter that already has dots, the mark moves up clear of them.
        dy = B[3] - M[1] + 40 if base == 'ü' else 0
        at.append((round((B[0] + B[2] - M[0] - M[2]) / 2), round(dy), f['hmtx'][b][0]))
    name = f'uni{ord(char):04X}'
    g = Glyph()
    g.numberOfContours = -1
    g.components = []
    for part, (x, y) in ((b, (0, 0)), (m, at[0][:2])):
        c = GlyphComponent()
        c.glyphName, c.x, c.y, c.flags = part, x, y, 0x0004 | 0x0002  # grid-rounded xy offsets
        g.components.append(c)
    font.setGlyphOrder(font.getGlyphOrder() + [name])
    font['glyf'][name] = g
    g.recalcBounds(font['glyf'])
    font['hmtx'][name] = (at[0][2], g.xMin)
    (x0, y0, w0), (x1, y1, w1) = at
    font['gvar'].variations[name] = [TupleVariation({'wght': (0, 1, 1)}, [(0, 0), (x1 - x0, y1 - y0), (0, 0), (w1 - w0, 0), (0, 0), (0, 0)])]
    if 'HVAR' in font:
        del font['HVAR']  # advance widths then come from gvar, new glyphs included
    for t in font['cmap'].tables:
        if t.isUnicode():
            t.cmap[ord(char)] = name


for char, base, mark in [('ǐ', 'ı', '\u030c'), ('ǒ', 'o', '\u030c'), ('ǔ', 'u', '\u030c'),
                         ('ǖ', 'ü', '\u0304'), ('ǘ', 'ü', '\u0301'), ('ǚ', 'ü', '\u030c'), ('ǜ', 'ü', '\u0300')]:
    compose(char, base, mark)

text = ''.join(chr(c) for c in range(0x20, 0x7f)) + 'āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüĀÁǍÀĒÉĚÈŌÓÒ' + '‘’“”–—…·×°é'
opts = subset.Options()
opts.flavor = 'woff2'
opts.layout_features = ['kern', 'mark', 'mkmk', 'ccmp', 'liga', 'calt', 'tnum', 'pnum']
sub = subset.Subsetter(opts)
sub.populate(text=text)
sub.subset(font)
out = Path('public/fonts/gabarito.woff2')
subset.save_font(font, str(out), opts)
have = TTFont(out).getBestCmap()
print(f'{out}: {out.stat().st_size // 1024} KB, missing {[c for c in text if ord(c) not in have] or "nothing"}')
