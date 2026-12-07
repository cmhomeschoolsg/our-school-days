from PIL import Image, ImageOps
import subprocess, os, sys, tempfile
def page_png(pdf, pdfpage, out, width=820, dpi=140):
    t = tempfile.mktemp()
    subprocess.run(['pdftoppm', '-f', str(pdfpage), '-l', str(pdfpage), '-r', str(dpi), '-gray', '-png', '-singlefile', pdf, t], check=True)
    im = Image.open(t + '.png').convert('L'); os.remove(t + '.png')
    bb = ImageOps.invert(im.point(lambda v: 255 if v > 185 else 0)).getbbox()
    if bb: im = im.crop((max(0, bb[0] - 16), max(0, bb[1] - 16), min(im.size[0], bb[2] + 16), min(im.size[1], bb[3] + 16)))
    im = im.point(lambda v: 255 if v > 170 else (0 if v < 70 else v))
    if im.size[0] > width: im = im.resize((width, int(im.size[1] * width / im.size[0])), Image.LANCZOS)
    im.quantize(colors=8).save(out, optimize=True)
