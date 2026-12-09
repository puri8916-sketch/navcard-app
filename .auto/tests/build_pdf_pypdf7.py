# ปิดการ์ด › สร้างไฟล์ PDF รวม works on pypdf 7 (page must belong to a writer before merge_page; owner's error 9 Dec 2026)
import os, sys, tempfile, io
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../..'))
import pypdf, nav_core as nc
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
d = tempfile.mkdtemp(); cmap = {}; ships = []
for k in range(3):
    fn = f'card{k}.pdf'; c = canvas.Canvas(os.path.join(d, fn), pagesize=A4); c.drawString(50, 800, f'BLANK {k}'); c.save()
    cn = f'SGZ{100+k}/70'; cmap[cn] = fn
    ships.append({'card_no': cn, 'rows': [
        {'item': 'EN', 'day': '08', 'month': '12', 'time': '1700', 'berth': 'PSB-4', 'pilot': '178', 'draft': 5.5},
        {'item': 'SA', 'day': '09', 'month': '12', 'time': '0600', 'berth': 'PSB-4', 'pilot': '218', 'draft': 5.0}]})
rep = {'ships': ships, 'card_map': cmap, 'loa_map': {s['card_no']: 197 for s in ships}}
try:
    buf = nc.build_pdf(d, rep)
except Exception as e:
    print('FAIL', type(e).__name__, e); sys.exit(1)
r = pypdf.PdfReader(buf); txt = ' '.join(p.extract_text() for p in r.pages)
ok = len(r.pages) == 2 and all(f'BLANK {k}' in txt for k in range(3)) and 'PSB-4' in txt
print('pypdf', pypdf.__version__, 'pages', len(r.pages), 'PASS' if ok else 'FAIL', repr(txt[:120]))
sys.exit(0 if ok else 1)
