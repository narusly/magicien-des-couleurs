"""Captures d'écran du jeu (Edge sans fenêtre). Usage : python tools/capture.py dossier "nom=params" ..."""
import subprocess, sys, pathlib, tempfile, concurrent.futures as cf
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
racine = pathlib.Path(__file__).resolve().parent.parent
dest = pathlib.Path(sys.argv[1]); dest.mkdir(parents=True, exist_ok=True)
def une(arg):
    nom, params = arg.split("=", 1)
    url = (racine / "index.html").as_uri() + "?" + params
    with tempfile.TemporaryDirectory() as prof:
        subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--user-data-dir=" + prof,
                        "--window-size=1280,720", "--virtual-time-budget=4000", "--screenshot=" + str(dest / (nom + ".png")), url],
                       capture_output=True, timeout=120)
    return nom
with cf.ThreadPoolExecutor(4) as ex:
    for n in ex.map(une, sys.argv[2:]): print("ok", n)
