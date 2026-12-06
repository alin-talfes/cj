#!/usr/bin/env python3
"""Regenerează docs/manifest.json (acte normative) și docs/postul/manifest.json (Descrierea postului)
din fișierele .docx aflate în foldere. Păstrează câmpul „descriere” completat manual, pe nume de fișier.
Rulare:  python tools/generate-manifest.py
"""
import json, os, re, sys, unicodedata

RAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PARTI = re.compile(r"\b(?:integral|Partea|Titlul|Cap\.|Sec\.?|Sec[țţ]iunea)\b.*$", re.I)

def titlu(nume):
    t = os.path.splitext(nume)[0]
    t = re.sub(r"^\s*\d+\s*[.)]\s*", "", t)
    return unicodedata.normalize("NFC", t).strip()

def ordine(nume):
    m = re.match(r"\s*(\d+)", nume)
    return int(m.group(1)) if m else 10**6

def genereaza(folder, prefix):
    cale = os.path.join(RAD, folder)
    os.makedirs(cale, exist_ok=True)
    mf = os.path.join(cale, "manifest.json")
    vechi = {}
    if os.path.exists(mf):
        try:
            for e in json.load(open(mf, encoding="utf-8")):
                vechi[e.get("fisier", "")] = e
        except Exception as ex:
            print("Avertisment: manifestul existent nu a putut fi citit (%s); se regenerează." % ex)
    fis = sorted((f for f in os.listdir(cale) if f.lower().endswith(".docx") and not f.startswith("~$")),
                 key=lambda f: (ordine(f), f.lower()))
    out = []
    for k, f in enumerate(fis, 1):
        t = titlu(f)
        m = PARTI.search(t)
        e = {"id": "%s%02d" % (prefix, k), "ordine": k, "titlu": t, "fisier": f}
        if m: e["parti"] = m.group(0).strip()
        d = (vechi.get(f) or {}).get("descriere", "")
        if d: e["descriere"] = d
        out.append(e)
    with open(mf, "w", encoding="utf-8", newline="\n") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=2); fh.write("\n")
    print("%s: %d fișiere -> %s" % (folder, len(out), os.path.relpath(mf, RAD)))

if __name__ == "__main__":
    genereaza("docs", "b")
    genereaza(os.path.join("docs", "postul"), "p")
