"""
Stiahne aktuálne farské oznamy z farnostsala.sk a uloží ich do data/program.json,
odkiaľ si ich načíta nová stránka (js/main.js).

Spustenie (stačí štandardný Python 3, žiadne knižnice navyše):
    python scripts/update_program.py

Na GitHube ho automaticky spúšťa .github/workflows/deploy.yml (niekoľkokrát denne).
"""

from __future__ import annotations

import html
import json
import re
import sys
import urllib.request
from datetime import date, datetime
from html.parser import HTMLParser
from pathlib import Path

SOURCE_URL = "https://www.farnostsala.sk/porad_bohosluzeb"
OUT_FILE = Path(__file__).resolve().parent.parent / "data" / "program.json"

# Miesta, ktoré nie sú kostolom → udalosť nie je svätá omša
NON_CHURCH = re.compile(r"kancel|miestnos|centrum|fara\b|sála|sala\b|klub", re.I)
# Texty, ktoré označujú inú udalosť než svätú omšu
NON_MASS = re.compile(
    r"úradné hodiny|stretnut|náuk|katechéz|večeradl|adorác|spoved|sviatost\w* zmieren|"
    r"ruženec|krížov\w* cest|chvál|skúšk|nácvik|prednáš|ples|púť|koncert|modlitb",
    re.I,
)
# Slová, ktoré majú ostať s veľkým písmenom pri prevode z VEĽKÝCH PÍSMEN
PROPER = [
    "Panny", "Márie", "Pána", "Ježiša", "Krista", "Kráľa", "Ducha", "Svätého", "Božej",
    "Božieho", "Matky", "Najsvätejšej", "Trojice", "Jozefa", "Petra", "Pavla", "Jána",
    "Gaudete", "Laetare", "Cirkvi", "Krstiteľa", "Michala", "Cyrila", "Metoda", "Štefana",
]


class TableParser(HTMLParser):
    """Zozbiera riadky tabuliek .porad_table ako zoznam buniek (trieda, text, html)."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.rows: list[dict] = []
        self.in_table = 0
        self.row: dict | None = None
        self.cell: dict | None = None
        self.red = 0  # hĺbka červeného <span> (sviatky)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = a.get("class") or ""
        if tag == "table" and "porad_table" in cls:
            self.in_table += 1
        if not self.in_table:
            return
        if tag == "tr":
            self.row = {"class": cls, "cells": []}
        elif tag == "td" and self.row is not None:
            self.cell = {"class": cls, "text": "", "red": False}
        elif tag == "span" and self.cell is not None and "color:red" in (a.get("style") or "").replace(" ", ""):
            self.cell["red"] = True

    def handle_endtag(self, tag):
        if not self.in_table:
            return
        if tag == "td" and self.cell is not None and self.row is not None:
            self.cell["text"] = re.sub(r"\s+", " ", self.cell["text"]).strip()
            self.row["cells"].append(self.cell)
            self.cell = None
        elif tag == "tr" and self.row is not None:
            self.rows.append(self.row)
            self.row = None
        elif tag == "table":
            self.in_table -= 1

    def handle_data(self, data):
        if self.cell is not None:
            self.cell["text"] += data


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "farnost-sala-web/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        charset = r.headers.get_content_charset() or "utf-8"
        return r.read().decode(charset, errors="replace")


def nice_feast(text: str) -> str:
    # slová písané VEĽKÝMI PÍSMENAMI prevedieme na malé, vlastné mená vrátime späť
    text = re.sub(r"\b\w{2,}\b", lambda m: m.group(0).lower() if m.group(0).isupper() else m.group(0), text.strip())
    for w in PROPER:
        text = re.sub(rf"\b{w.lower()}\b", w, text)
    return text[:1].upper() + text[1:]


def cell(row: dict, name: str) -> dict | None:
    return next((c for c in row["cells"] if f"porad_table_{name}" in c["class"]), None)


def parse_days(page: str) -> list[dict]:
    # rok z hlavičky „OD 06.12. DO 13.12.2026“
    m = re.search(r"OD\s*(\d{1,2})\.(\d{1,2})\.\s*DO\s*(\d{1,2})\.(\d{1,2})\.(\d{4})", page, re.I)
    end_year = int(m.group(5)) if m else date.today().year
    end_month = int(m.group(4)) if m else 12

    p = TableParser()
    p.feed(page)

    days: list[dict] = []
    place = ""
    for row in p.rows:
        if "porad_table_zahlavi" in row["class"]:
            d = cell(row, "datum")
            dm = re.match(r"(\d{1,2})\.(\d{1,2})\.", d["text"] if d else "")
            if not dm:
                continue
            day, month = int(dm.group(1)), int(dm.group(2))
            # prechod cez Nový rok (napr. 28.12. – 03.01.)
            year = end_year - 1 if month > end_month else end_year
            sv = cell(row, "svatek")
            raw = sv["text"] if sv else ""
            # nedele a slávnosti sú v oznamoch písané VEĽKÝMI písmenami alebo červenou
            upper = bool(re.search(r"\b[^\W\d_a-zß-ÿ]{4,}\b", raw)) and any(w.isupper() and len(w) >= 4 for w in raw.split())
            days.append({
                "date": date(year, month, day).isoformat(),
                "feast": nice_feast(raw),
                "solemn": upper or bool(sv and sv["red"]),
                "events": [],
            })
            place = ""
        elif "porad_table_zaznam" in row["class"] and days:
            mc = cell(row, "misto")
            if mc and mc["text"]:
                place = re.sub(r"\s+v Šali$", "", mc["text"])
            tc = cell(row, "cas")
            if not tc:
                continue
            tm = re.match(r"(\d{1,2}):(\d{2})\s*(.*)", tc["text"])
            if not tm:
                continue
            lang = "H" if tm.group(3).strip().upper().startswith("H") else "SK"
            ic = cell(row, "intence")
            txt = ic["text"] if ic else ""
            is_mass = not NON_CHURCH.search(place) and not NON_MASS.search(txt)
            days[-1]["events"].append({
                "t": f"{int(tm.group(1)):02d}:{tm.group(2)}",
                "l": lang,
                "p": place,
                "type": "omsa" if is_mass else "ine",
                "txt": txt,
            })
    return days


def parse_notes(page: str) -> list[dict]:
    """Príležitostné oznamy: každý odsek medzi nadpisom a koncom obsahu je jeden oznam."""
    m = re.search(r"Príležitostné oznamy(.*?)(?:<footer|class=\"footer|<script|id=\"footer)", page, re.S | re.I)
    if not m:
        return []
    notes = []
    group = "tyzden"
    for block in re.findall(r"<div[^>]*>(.*?)</div>", m.group(1), re.S):
        if "<div" in block:
            continue
        text = html.unescape(re.sub(r"<[^>]+>", "", block))
        text = re.sub(r"\s+", " ", text.replace("\xa0", " ")).strip()
        if re.match(r"pravideln", text, re.I) and len(text) < 60:
            group = "pravidelne"  # nadpis sekcie pravidelných oznamov
            continue
        if len(text) < 40:
            continue
        # zvýraznená časť (<strong>) – v stránke sa zobrazí tučne
        hl = ""
        for s in re.findall(r"<strong>(.*?)</strong>", block, re.S):
            s = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s)).replace("\xa0", " ")).strip(" .:–-")
            if len(s) >= 4:
                hl = s
                break
        notes.append({"group": group, "highlight": hl, "text": text})
    return notes


def main() -> int:
    try:
        page = fetch(SOURCE_URL)
    except Exception as e:  # sieť, server…
        print(f"Chyba pri sťahovaní {SOURCE_URL}: {e}", file=sys.stderr)
        return 1

    days = parse_days(page)
    if not days:
        print("Na stránke sa nenašiel žiadny program – súbor nemením.", file=sys.stderr)
        return 2

    notes = parse_notes(page)

    # Ak sa obsah nezmenil, súbor neprepisujeme – inak by GitHub Actions
    # pri každom spustení vytvoril zbytočný commit len kvôli času aktualizácie.
    if OUT_FILE.exists():
        try:
            old = json.loads(OUT_FILE.read_text(encoding="utf-8"))
            if old.get("days") == days and old.get("notes") == notes:
                print("Bez zmeny – program je aktuálny.")
                return 0
        except ValueError:
            pass

    data = {
        "source": SOURCE_URL,
        # čas s posunom pásma (napr. +00:00 na GitHube), prehliadač ho prepočíta na miestny
        "updated": datetime.now().astimezone().isoformat(timespec="minutes"),
        "days": days,
        "notes": notes,
    }
    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    n_events = sum(len(d["events"]) for d in days)
    print(f"OK: {len(days)} dní, {n_events} udalostí, {len(data['notes'])} oznamov → {OUT_FILE}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
