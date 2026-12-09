# ปิดการ์ด: the main download is a .zip = merged card PDF + month report file(s) of the closed days (owner 9 Dec 2026)
# runs the download block of app.py in a small Streamlit page with a fake built PDF and a fake report (real month workbook builder)
import io, os, sys, textwrap, zipfile, json
from datetime import date, timedelta
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../..'))
import streamlit as st, streamlit.components.v1 as components
import nav_core as nc, report_page
src = open(os.path.join(os.path.dirname(__file__), '../../app.py'), encoding='utf-8').read()
blk = src[src.index('        _bp = st.session_state.get("built_pdf")'):src.index('            st.success("สร้างไฟล์เสร็จแล้ว!")')]
mode = st.query_params.get("mode", "ok")
st.session_state["up_sig"] = "s"
st.session_state.setdefault("built_pdf", {"data": b"%PDF-1.4 fake card", "name": "การ์ดประจำวันที่ 30 พ.ย.-1 ธ.ค. 69 (รวม).pdf", "subj": "รายงานการปิดการ์ดนำร่อง วันที่ 30 พ.ย.-1 ธ.ค. 2569", "sig": "s"})
card = lambda no: {"no": no, "agent": "PTTED", "ship": "MP PROSPECT", "imo": "", "cs": "", "loa": "70", "ev": [["ENTER", "30-11", "1700", "PSB-4", "178"]]}
days = {"2026-11-30": {"date": "2026-11-30", "cards": [card("SGZ1/70")]}, "2026-12-01": {"date": "2026-12-01", "cards": [card("SGZ2/70")]}}
if mode == "miss": days.pop("2026-12-01")
_ctx = None if mode == "nosheet" else {"days": days, "signer": {"rank": "ร.อ.", "name": "ทดสอบ"}, "pngs": {}}
_close_span = lambda: (date(2026, 11, 30), date(2026, 12, 1))
exec(textwrap.dedent(blk), globals())
