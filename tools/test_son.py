"""Rend chaque musique hors ligne (Edge sans fenêtre), mesure les niveaux et enregistre des WAV d'écoute.
Usage : python tools/test_son.py dossier_wav"""
import http.server, threading, subprocess, sys, json, base64, pathlib, tempfile, functools
sys.stdout.reconfigure(encoding='utf-8')
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
racine = pathlib.Path(__file__).resolve().parent.parent
dest = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "wav")
dest.mkdir(parents=True, exist_ok=True)
recu = {}
fini = threading.Event()


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_POST(self):
        n = int(self.headers['Content-Length'])
        recu['d'] = json.loads(self.rfile.read(n))
        self.send_response(200)
        self.end_headers()
        fini.set()


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(racine)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{srv.server_address[1]}/index.html?test=son"
with tempfile.TemporaryDirectory() as prof:
    p = subprocess.Popen([EDGE, "--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + prof,
                          "--autoplay-policy=no-user-gesture-required", url],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    ok = fini.wait(600)
    p.kill()
    p.wait()
srv.shutdown()
if not ok:
    print("pas de réponse")
    sys.exit(1)
d = recu['d']
print(f"{'morceau':12} {'humeur':>6} {'crête':>6} {'RMS':>6} {'RMS min/s':>9} {'RMS max/s':>9}")
for r in d['songs']:
    if 'error' in r:
        print(r['name'], r['mood'], 'ERREUR', r['error'])
        continue
    print(f"{r['name']:12} {r['mood']:6.1f} {r['peak']:6.2f} {r['rms']:6.3f} {r['minWin']:9.3f} {r['maxWin']:9.3f}" + ("  NaN!" if r['nan'] else ""))
    (dest / f"{r['name']}_{int(r['mood'] * 10)}.wav").write_bytes(base64.b64decode(r['wav']))
print("\nbruitages (crête/RMS) :")
print("  " + "  ".join(f"{s['name']} {s['peak']:.2f}/{s['rms']:.3f}" for s in d['sfx']))
if d['errors']:
    print("erreurs :", d['errors'][:10])
