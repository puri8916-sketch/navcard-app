# navcard-app — notes for Claude (handoff)

Songkhla pilot web app "SKP·Port Premium" (Streamlit Cloud, deploys from `main`). Owner works in Thai; replies in Thai, dense (tables/bullets), big readable fonts in UIs.

## Working rules (agreed with the owner)
- Commit every change straight to `main` and push; end commit messages with the attribution lines the session gives.
- Test every change with Playwright before committing (mock the Apps Script API at `https://mock.test/**`, see "Testing"); find and fix bugs proactively — the owner does not want to be the one who finds them.
- Ask before ambiguous or behaviour-changing work (offer 2–4 ranked options); small cosmetic edits: just do them.
- Use installed skills (superpowers) only where worth the tokens: hard/multi-device bugs, big features. Not for small edits.
- Never put secrets (sheet KEYS, passwords) in the repo. `apps_script/Navcard.gs` keeps placeholder KEYS; the owner's copy has real ones.
- `requirements.txt` pins exact versions (a new pypdf broke ปิดการ์ด, 9 Dec 2026): upgrade one on purpose, run `.auto/tests/deps_smoke.py` + `build_pdf.py` in a venv with the new versions first.
- No paid AI/OCR services (owner declined image recognition that costs money).

## Autonomous work (scheduled task "navcard auto-dev"; continuous, no per-run task limit)
- MAJOR WORK ONLY (owner, 25 Nov 2026): no more small cosmetic/layout PRs. Each run builds the next part of IDEAS.md "งานใหญ่"; a feature is split into parts, each part a usable piece (≈300–600 lines), labels `auto-patch` + `major`. Small fixes only when the owner comments on an existing PR.
- Token budget (spend tokens on building, not hunting ideas): no skills; Grep + partial Read (≤150 lines) of big files, never whole; picking a task ≤5 tool calls, no Playwright exploring; one test script, 390 + 1280px; reviewer subagent on model sonnet, diff-only.
- Owner wants the usage quota used up every day: each run keeps doing tasks one after another (one PR each) until the usage limit stops it — no "up to N tasks" limit. Bigger multi-file features/UX redesigns are welcome if split into reviewable PRs.
- Runs can overlap: before starting a task, `git ls-remote origin 'refs/heads/auto/*'` — a branch for the same task without a PR yet = another run is building it, pick something else. Push the new branch early (first commit) to claim the task.
- Roles per task: Designer (pick the task) → Developer (build + Playwright test) → Reviewer (a separate subagent that did not see the build; can veto).
- Autonomous work NEVER touches `main`: branch `auto/<yyyymmdd>-<slug>`, open a PR with label `auto-patch`. Owner merges = approve, closes = reject, PR comment = change request. (Work the owner asks for in chat still goes straight to `main`.)
- Open PRs = the pending-approval list. Max 5 open `major` PRs (older small auto-patch PRs don't count); when full, only handle owner comments on them and rebase onto `main` — no new PR.
- Task source order: owner comments on open auto PRs → `IDEAS.md` ลำดับความสำคัญ → บั๊กที่เจอ → own idea (add it under "ไอเดียที่ AI เสนอ" in the PR).
- Not allowed autonomously: changes to `apps_script/Navcard.gs` that need a redeploy unless the PR body says so in bold at the top; deleting/renaming menus; changing sync data formats without a migration; anything listed under "Behaviour decided with the owner" (propose it as an idea instead).
- PR body in Thai: ทำอะไร / ทำไม / ภาพก่อน-หลัง (screenshots committed under `.auto/screens/`, linked via raw.githubusercontent.com) / ผลทดสอบ / ผลตรวจของ Reviewer / ความเสี่ยง / วิธีย้อนกลับ.
- GitHub GraphQL is blocked in sessions: use `gh api repos/puri8916-sketch/navcard-app/...` (REST) for PRs, labels, comments.

## Files / menus
| Menu (app.py `_PAGES`) | File | Notes |
|---|---|---|
| จัดตารางเรือ | `schedule.html` (tabs: แก้ไข = LINE board, จัดตาราง = print grid, ทะเบียนเรือ, ผก.&เวร) | huge single file; embedded via `components.html` |
| สมุดบันทึกเรือ | `pilot_log.html` + `sync_client.js` | SyncStore collections: calls, vessels, calcShips, prefs |
| ปิดการ์ด | `app.py` (+ `nav_core.py`, `report_core.py`, `report_page.py`) | merged card PDF, monthly report, e-mail copy box |
| แจ้งเรือขาดย้ายท่า | `schedule.html` notice mode | |
| แจ้งเรืออย. | `pilot_log.html` with `window.__ONLY__='ay'` | tick legs → LINE text |
| Server | `apps_script/Navcard.gs` (one script, one Google Sheet "ระบบจัดตารางเรือ") | schedule API (token+action) + sync API (key+ops) |

## Behaviour decided with the owner (keep)
- Schedule day D = D 17:00 → D+1 16:59 (cutoff 17:00). Separator row when consecutive ships are more than 1 h apart (06:45 → 08:00 separated; exactly 1 h: no separator; owner 26 Nov 2026); none between ships from 20:00 to midnight. Same time → berth order `BERTH_ORDER`.
- Auto placement (แก้ไข + จัดตาราง): a ship whose time is typed/changed moves to its place (time → berth) when you leave its row; berth edit re-orders only among same-time ships; Drf edits never move. Rows moved by hand are pinned 📌 (tap to unpin). จัดตาราง: a ship typed in (first entry) or re-timed lands exactly where จัดอัตโนมัติ would put it — shares a row only with a same-time ship of the other side (owner 26 Nov 2026). A ship typed (or re-timed) in a table with a time of another day stays in that table — จัดตาราง keeps it via note JSON `day` (เรือเพิ่ม พ excluded), แก้ไข never moves rows between tables (owner 2 Dec 2026). Right-click จัดอัตโนมัติ re-arranges all.
- แก้ไข → สมุด: a ship deleted from the board is offered for the log at once (dialog pops on delete, งด/no-time skipped; owner 25 Nov 2026 — no need to press "คัดลอกส่งLINE"). The dialog is modal: only a บันทึก button (untick ships to skip them), no ไม่บันทึก, no closing by a tap outside, keys blocked (owner 27 Nov 2026); unanswered ships are kept on the device and asked again on next open; บันทึก writes go through a device queue retried on next open. The board's `sent` snapshot is refreshed on every edit (latest Drf/time kept) and late (พ) ships are tracked from the moment they have name + time. An out leg goes to the ship's open inbound record = no ATD, not sailed -CAP- (capOut) and not ปิดการเงิน; none → the ship's card that got its ATD within 24 h of this leg, if that card is not closed (no ปิดการเงิน, no ลำดับการปิด) and did not sail -CAP- (re-timed / เรือเพิ่ม leg: out overwrites the ATD, shift is added unless the same time is there; owner 15 Dec 2026); else a new record (owner 3 Dec 2026). Out leg with a different agent than the open inbound record → pre-ticked "แยกใบแจ้งหนี้" (inbound gets ATD + แยกใบแจ้งหนี้, new out-only record gets inbound ETA + แยกใบแจ้งหนี้).
- A day table on แก้ไข whose ships were all deleted (all cells empty) is removed automatically; ↶ or ＋ เพิ่มตาราง brings it back.
- Sync: the sheet's clock is the version (device clocks differ). Board saves carry `base`; on conflict the server returns its table and the page does a 3-way merge from the sheet's table: only cells/rows this device changed, added, moved or deleted are applied (a device with an old table never replaces the whole table; base always sent, 0 = new; no base known → sheet wins; owner 8 Dec 2026). Log sync: last write to arrive wins, server-stamped.
- Mobile: right-click menus become a bottom toolbar (`body.touch .mbar`).
- ปิดการ์ด: file name/e-mail subject use the closing date range (e.g. `การ์ดประจำวันที่ 21-23 พ.ย. 69 (รวม).pdf`, subject `รายงานการปิดการ์ดนำร่อง วันที่ 21-23 พ.ย. 2569`, To: พี่ปลา การเงินนำร่อง); main download is a .zip named like the e-mail subject (`รายงานการปิดการ์ดนำร่อง วันที่ 9 ธ.ค. 2569.zip`) = merged card PDF + the month report file(s) (`ธ.ค.69.xlsx`) of the closed days (Hotmail blocks the card PDF as spam, the zip goes through; owner 9 Dec 2026; warns when a closed day isn't saved to the report yet) + a PDF button to view/print; downloads + e-mail box stay until the menu changes; single card PDFs can be added to the upload.
- สมุด ลำดับการปิด: closing rounds restart each month; the month box next to ลำดับการปิด (always shown) is the closing month — pick it before typing, the number keeps it on the card (`cnMon`, optional; cards without it = ATD month); filter, next-number hint and SGZ fill work within that month; after each number a month box changes that one card's closing month (owner 1–2 Dec 2026).
- รายงานSMS (Word SAMARN) matches the owner's own file (1 Dec 2026): ships that arrived before the period first (oldest arrival first) with arrival + all earlier shifts as lines whose time is a red "-" (owner 3 Dec 2026; was the old time in red); same arrival → earlier sailing first; split-invoice inbound record before its out-only record; arrival -CAP- at the end; tug+barge logged as two records is merged only when marked in the form field "เรือบาส (รายงานSMS)" — typed ship name with suggestions of the nearby days, saved as `towId` (either record; owner 2 Dec 2026) → "A + B" by arrival, later arrival + later sailing, counted once (a pair logged as one "A + B" record is just printed); "ทัก n ลำ" dropped from names; a name too long for its column gets smaller letters until one line (16→15→14 pt, 14 pt and smaller bottom-aligned; width modelled on the file's Angsana New (narrow spaces/figures): VALLIANZ COMMANDER = 15 pt, "ENA LEGEND + EASTERN WB400" = 14 pt, every other name of the owner's file 16 pt; owner 2 Dec 2026); ≤32 lines a page, a ship never split over pages; 5 empty lines after the last ship so the totals never stand alone on a page (owner 3 Dec 2026).
- สมุด: SGZ card No. typed on the first ship of a closing sequence (18/1) fills the later ones by their /n; LOA > 173 m → LOA (m) from the ×3.2808 calculator + Remark "เรือยาวเกินข้อกำหนด x เมตร" (no feet; owner 8 Dec 2026) (warn if not in calculator); shifts can be re-ordered (⠿ / ▲▼).
- จัดตาราง toolbar: ปริ้น (dark green), ดาวน์โหลด PDF + นำเข้าตารางPSB (dark red, white text), Email (light blue) copies the e-mail list (⚙ edits it, stored in sync `prefs/mailTo`).

## Server script
- The owner's sheet runs the latest `apps_script/Navcard.gs` (deployed; writes are server-stamped `updated == seq`). After changing `Navcard.gs`, send the owner the full file with their own `KEYS` / `OLD_LOG_SHEET_ID` lines (never commit those) and ask for Deploy › Manage deployments › ✏️ › New version.

## Testing (Playwright, Chromium preinstalled)
- `schedule.html`: `addInitScript(()=>{window.__SCHED__={url:'https://mock.test/x',key:'t'}})`, route `https://mock.test/**` answering `action=init` (`{ships,berths,agents,pilots,duty,fixed,settings,snapshots,boards,layouts}`), `movements`, `saveBoard` (`{updated}` or `{conflict,board}`), `load` (sync docs), POST `ops`.
- `pilot_log.html`: `addInitScript({path:'sync_client.js'})` runs local (no sheet); seed with `SyncStore.put('calls', id, doc)`; `window.__ONLY__='ay'` for แจ้งเรืออย.
- Streamlit: `streamlit run app.py --server.port 8599 --server.headless true` (no `[users]` secret = no login); stop with `pgrep -f "streamlit[ ]run" | xargs -r kill` (a plain `pkill -f` pattern kills the shell).
- Sample inputs the owner shared earlier: NavigationCard.zip (blank sample cards, no card numbers) + ReportCardIsClosedDaily1.xlsx.
