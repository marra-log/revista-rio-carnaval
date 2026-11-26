"""Gera as páginas do flipbook a partir de um PDF.
Uso: python3 tools/pdf-para-paginas.py Revista.pdf edicoes/<id-da-edicao>
Precisa de: pip install pymupdf pillow
Corta a sangria de impressão (TrimBox) e salva p001.jpg, p002.jpg... e capa.jpg.
No final mostra pages, size e pt para colocar em js/data.js."""
import pymupdf, os, sys, json
from PIL import Image
src, outdir = sys.argv[1], sys.argv[2]
FLIP_H = int(os.environ.get("FLIP_H", 1300)); Q = int(os.environ.get("Q", 72))
os.makedirs(outdir, exist_ok=True)
d = pymupdf.open(src)
sizes = set()
for i, p in enumerate(d):
    tb = p.trimbox if p.trimbox.width > 50 else p.rect
    zoom = FLIP_H / tb.height
    pix = p.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=tb, alpha=False)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    im.save(f"{outdir}/p{i+1:03d}.jpg", "JPEG", quality=Q, optimize=True, progressive=True)
    sizes.add((im.width, im.height, round(tb.width, 1), round(tb.height, 1)))
    if i == 0:
        im.resize((round(im.width * 640 / im.height), 640), Image.LANCZOS).save(f"{outdir}/capa.jpg", "JPEG", quality=82, optimize=True, progressive=True)
mb = sum(os.path.getsize(os.path.join(outdir, x)) for x in os.listdir(outdir)) / 1e6
print(json.dumps({"dir": outdir, "pages": d.page_count, "sizes": sorted(sizes), "MB": round(mb, 1)}))
