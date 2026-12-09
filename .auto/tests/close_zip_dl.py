# ปิดการ์ด: the merged PDF also comes as a .zip (Hotmail blocks the card PDF, lets the zip through; owner 9 Dec 2026)
# runs the download block of app.py in a small Streamlit page with a fake built PDF
import io, os, re, sys, textwrap, zipfile, json
import streamlit as st, streamlit.components.v1 as components
src = open(os.path.join(os.path.dirname(__file__), '../../app.py'), encoding='utf-8').read()
blk = src[src.index('        _bp = st.session_state.get("built_pdf")'):src.index('            st.success("สร้างไฟล์เสร็จแล้ว!")')]
st.session_state["up_sig"] = "s"
st.session_state.setdefault("built_pdf", {"data": b"%PDF-1.4 fake card", "name": "การ์ดประจำวันที่ 9 ธ.ค. 69 (รวม).pdf", "subj": "x", "sig": "s"})
exec(textwrap.dedent(blk), globals())
