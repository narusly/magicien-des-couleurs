"""Fait tourner le jeu en temps réel quelques secondes (Edge sans fenêtre) et relève les erreurs de la console."""
import subprocess, sys, pathlib, tempfile, time
sys.stdout.reconfigure(encoding='utf-8')
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
racine = pathlib.Path(__file__).resolve().parent.parent
for params in sys.argv[1:] or ["", "niveau=tuto", "niveau=bleu&boss=1", "niveau=jaune&x=170", "niveau=rouge&x=166", "ecran=histoire&page=fin"]:
    url = (racine / "index.html").as_uri() + ("?" + params if params else "")
    with tempfile.TemporaryDirectory() as prof:
        p = subprocess.Popen([EDGE, "--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + prof,
                              "--autoplay-policy=no-user-gesture-required", "--enable-logging=stderr", "--v=0", url],
                             stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
        time.sleep(7)
        p.kill(); err = p.communicate()[1]
    bad = [l for l in err.splitlines() if "CONSOLE" in l and "ProtocolLaunch" not in l]
    print(("OK    " if not bad else "ECHEC ") + (params or "titre"))
    for l in bad[:8]: print("      " + l[-220:])
