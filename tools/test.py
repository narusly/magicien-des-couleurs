"""Lance le banc de test du jeu dans Edge sans fenêtre et affiche le résultat.
Usage : python tools/test.py [1|musique|sauts|dessin|boss|histoire]"""
import subprocess, sys, pathlib, re, html, tempfile
sys.stdout.reconfigure(encoding='utf-8')
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
racine = pathlib.Path(__file__).resolve().parent.parent
quoi = sys.argv[1] if len(sys.argv) > 1 else "1"
url = (racine / "index.html").as_uri() + "?test=" + quoi
with tempfile.TemporaryDirectory() as prof:
    r = subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + prof,
                        "--autoplay-policy=no-user-gesture-required", "--virtual-time-budget=5000",
                        "--enable-logging=stderr", "--v=0", "--dump-dom", url],
                       capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600)
m = re.search(r'<div id="test"[^>]*>(.*?)</div>', r.stdout, re.S)
print(html.unescape(m.group(1)) if m else "(pas de résultat)\n" + r.stdout[-2000:])
errs = [l for l in r.stderr.splitlines() if "CONSOLE" in l or "Uncaught" in l]
if errs:
    print("\n--- console ---")
    print("\n".join(errs[-40:]))
