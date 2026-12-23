"""Fetch the latest NAVs from AMFI and write nav.json for IndexDost.

Run:   python scripts/update_nav.py            (download from AMFI)
       python scripts/update_nav.py FILE.txt   (use a saved copy, for testing)

To add a fund: add its exact site name and AMFI scheme code to funds.json.
Uses only Python's standard library. If anything looks wrong with a fund, its
old NAV is kept; if the whole file looks wrong, nothing is written.
"""
import json
import re
import sys
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

URL = "https://portal.amfiindia.com/spages/NAVAll.txt"
HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "nav.json"
IST = timezone(timedelta(hours=5, minutes=30))
MAX_JUMP = 0.25      # a bigger move since the last saved NAV is treated as an error
MAX_AGE_DAYS = 15    # older NAVs are not accepted
MIN_FOUND = 0.9      # stop if fewer than 90% of funds are readable


def download():
    req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 (IndexDost NAV updater)"})
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.read().decode("utf-8", "replace")


def parse(text):
    """Return {scheme code: {name, plan, option, nav, date}}, reading columns by header name."""
    cols, rows = None, {}
    for line in text.splitlines():
        parts = [p.strip() for p in line.split(";")]
        if parts[0].lower() == "scheme code":
            cols = {p.lower(): i for i, p in enumerate(parts)}
            continue
        if cols is None or not parts[0].isdigit() or len(parts) != len(cols):
            continue
        get = lambda key: parts[cols[key]] if key in cols else ""
        rows[int(parts[0])] = {
            "name": get("scheme name"), "plan": get("plan"), "option": get("option"),
            "nav": get("net asset value"), "date": get("date"),
        }
    return rows


def words(name):
    """Words for a loose name check, so a mistyped code can't show another fund's NAV."""
    s = re.sub(r"([a-z])(\d)", r"\1 \2", name.lower().replace("&", " "))
    s = re.sub(r"[^a-z0-9]+", " ", s)
    s = s.replace("large midcap", "largemidcap").replace("mid smallcap", "midsmallcap")
    return set(s.split())


def check(site_name, row, today, old):
    """Return (entry, None) or (None, reason)."""
    if row is None:
        return None, "scheme code not in AMFI file"
    missing = words(site_name) - words(row["name"])
    if missing:
        return None, f"name mismatch: AMFI has '{row['name']}'"
    label = f"{row['name']} {row['plan']} {row['option']}".lower()
    if "regular" in label or re.search(r"idcw|dividend", label):
        return None, f"not Direct Growth: {row['plan']} / {row['option']}"
    # A few AMFI rows leave plan and option empty; the pinned code identifies those.
    if row["plan"] and "direct" not in row["plan"].lower():
        return None, f"unexpected plan: {row['plan']}"
    if row["option"] and not re.search(r"growth|cumulative", row["option"], re.I):
        return None, f"unexpected option: {row['option']}"
    try:
        nav = float(row["nav"].replace(",", ""))
        date = datetime.strptime(row["date"], "%d-%b-%Y").date()
    except ValueError:
        return None, f"unreadable NAV or date: {row['nav']} / {row['date']}"
    if not 0 < nav < 1_000_000:
        return None, f"impossible NAV: {nav}"
    if date > today or (today - date).days > MAX_AGE_DAYS:
        return None, f"date out of range: {date}"
    if old:
        if date.isoformat() < old["date"]:
            return None, f"older than the saved NAV: {date}"
        if abs(nav / old["nav"] - 1) > MAX_JUMP:
            return None, f"moved more than {MAX_JUMP:.0%}: {old['nav']} -> {nav}"
    return {"nav": nav, "date": date.isoformat()}, None


def main():
    text = Path(sys.argv[1]).read_text("utf-8") if len(sys.argv) > 1 else download()
    rows = parse(text)
    funds = json.loads((HERE / "funds.json").read_text("utf-8"))
    old = json.loads(OUT.read_text("utf-8"))["funds"] if OUT.exists() else {}
    today = datetime.now(IST).date()

    result, problems = {}, []
    for name, code in funds.items():
        entry, reason = check(name, rows.get(code), today, old.get(name))
        if entry:
            result[name] = entry
        else:
            problems.append(f"{name} ({code}): {reason}")
            if name in old:
                result[name] = old[name]

    good = len(funds) - len(problems)
    print(f"{good} of {len(funds)} funds read from {len(rows)} AMFI schemes")
    for p in problems:
        print(f"::warning::{p}")
    if good < MIN_FOUND * len(funds):
        sys.exit("Too many funds failed, so nav.json was left unchanged.")

    if result == old:
        print("No new NAVs.")
        return
    data = {"source": URL, "asOf": max(e["date"] for e in result.values()), "funds": result}
    OUT.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", "utf-8")
    print(f"nav.json updated, latest NAV date {data['asOf']}")


if __name__ == "__main__":
    main()
