# ปิดการ์ด › ผู้เซ็นท้ายรายงาน: changing เลื่อนลายเซ็น saves at once (owner 18 Dec 2026), and the month file uses it
import os, sys, io
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../..'))
from streamlit.testing.v1 import AppTest
APP = r'''
import sys, io; sys.path.insert(0, %r)
import streamlit as st, report_page, report_core as rc
from PIL import Image
class DB:
    saved = []
    def load(self):
        s = dict(st.session_state.get("_signer", {"id": "s1", "rank": "เรือเอก", "name": "ทดสอบ"}))
        b = io.BytesIO(); Image.new("RGBA", (60, 20), (0, 0, 255, 255)).save(b, "PNG"); s["png"] = b.getvalue()
        card = {"no": "SGZ1/70", "agent": "X", "ship": "A", "imo": "", "cs": "", "loa": "1", "ev": [["EN : 17-12-10:20", "5.1", "SGS04", "218", "x"]]}
        return {"2026-12-18": {"date": "2026-12-18", "cards": [card]}}, s, {"s1": s["png"]}
    def put_signer(self, rank, name, png=None, cur_id="", dx=18, dy=0):
        st.session_state.setdefault("_saved", []).append(dx); st.session_state["_signer"] = {"id": cur_id, "rank": rank, "name": name, "dx": dx, "dy": dy}; return cur_id
db = DB(); days, signer, pngs = report_page._load(db)
ctx = {"db": db, "days": days, "signer": signer, "pngs": pngs, "sig": signer.get("png")}
report_page.month_and_settings(ctx)
st.text("SAVED " + str(st.session_state.get("_saved", [])))
''' % os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
at = AppTest.from_string(APP, default_timeout=60).run()
assert not at.exception, at.exception
ni = [n for n in at.number_input if n.key == "rep_dx"][0]
assert ni.value == 18, ni.value
ni.set_value(0).run()
assert not at.exception, at.exception
txt = " ".join(t.value for t in at.text)
ok1 = "SAVED [0]" in txt or "SAVED [0," in txt
ok2 = [n for n in at.number_input if n.key == "rep_dx"][0].value == 0
print("saved at once:", ok1, "| kept 0:", ok2, "|", [s.value for s in at.success][:2])
sys.exit(0 if ok1 and ok2 else 1)
