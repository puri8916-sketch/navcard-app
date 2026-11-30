# ปิดการ์ดหลายวัน: default start of ขั้นที่ 1 stays 28 for a 28-30 closing, before and after saving (file covers 30 only)
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../.."))
from datetime import date
from report_page import _default_start as f
nos = {"SGZ420/70", "SGZ421/70"}
days = {"2026-11-27": {"cards": [{"no": "SGZ419/70"}]}}
assert f("2026-11-30", days, nos) == date(2026, 11, 28), "before save"
days.update({d: {"cards": [{"no": "SGZ420/70"}]} for d in ["2026-11-28", "2026-11-29"]})
days["2026-11-30"] = {"cards": [{"no": "SGZ421/70"}]}
assert f("2026-11-30", days, nos) == date(2026, 11, 28), "after save: " + str(f("2026-11-30", days, nos))
assert f("2026-11-30", {"2026-11-29": {"cards": [{"no": "X"}]}}, nos) == date(2026, 11, 30), "normal next day"
assert f("2026-11-30", {}, nos) == date(2026, 11, 30), "no tabs"
print("PASS")
