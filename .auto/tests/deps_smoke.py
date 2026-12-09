# Every library the Python side uses, on the pinned versions: Thai text images (Pillow), PDF text (pdfplumber),
# card merge (pypdf + reportlab), ship matching (scipy/numpy), monthly report (openpyxl). Run after changing requirements.txt.
import os, sys, io, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../..'))
import numpy as np, nav_core as nc, report_core as rc
from scipy.optimize import linear_sum_assignment
from reportlab.pdfgen import canvas
from PIL import Image
bad = []
def ck(name, f):
    try: f(); print('ok', name)
    except Exception as e: bad.append(name); print('FAIL', name, type(e).__name__, e)
ck('Pillow thai line', lambda: nc.render_thai_line('เรือยาวเกินข้อกำหนด 7.50 เมตร', 10))
ck('Pillow wrap', lambda: nc.wrap_thai('เรือยาวเกินข้อกำหนด 7.50 เมตร ' * 5, 200))
def pdftext():
    d = tempfile.mkdtemp(); p = os.path.join(d, 'a.pdf'); c = canvas.Canvas(p); c.drawString(50, 800, 'SGZ123/70 TEST'); c.save()
    assert 'SGZ123/70' in nc._page_text(p)
ck('pdfplumber text', pdftext)
ck('scipy assignment', lambda: linear_sum_assignment(np.array([[1, 0], [0, 1.0]])))
def month():
    sig = io.BytesIO(); Image.new('RGBA', (60, 20), (0, 0, 255, 255)).save(sig, 'PNG')
    tab = {'date': '2026-12-08', 'cards': [{'no': 'SGZ1/70', 'agent': 'PTTED', 'ship': 'MP PROSPECT', 'imo': '', 'cs': '', 'loa': '70', 'ev': [['ENTER', '8-12', '1700', 'PSB-4', '178']]}]}
    out = rc.build_month([tab], sig_png=sig.getvalue())
    assert out and len(out) > 1000
ck('openpyxl month report', month)
ck('shrink signature', lambda: rc.shrink_signature(Image.new('RGB', (900, 300)).tobytes() and (lambda b: (Image.new('RGB', (900, 300)).save(b, 'PNG'), b.getvalue())[1])(io.BytesIO())))
print('FAILED' if bad else 'ALL OK'); sys.exit(1 if bad else 0)
