"""Constant requests against one host while something changes behind it.
probe.py <seconds> <base-url> [--connect 127.0.0.1:18443] <path>[@pause] ...
A path that takes long on purpose shows whether running requests survive. Exit 1 when any request was not a 200.
"""
import collections, http.client, ssl, sys, threading, time
from urllib.parse import urlsplit

args = sys.argv[1:]
connect = None
if '--connect' in args:
    i = args.index('--connect')
    connect = args[i + 1]
    del args[i:i + 2]
seconds, base, paths = float(args[0]), urlsplit(args[1]), args[2:] or ['/']
secure = base.scheme == 'https'
address, _, port = (connect or base.netloc).partition(':')
port = int(port or (443 if secure else 80))
context = ssl._create_unverified_context() if connect else ssl.create_default_context()
end, out = time.time() + seconds, []


def hit(path):
    start = time.time()
    try:
        c = (http.client.HTTPSConnection(address, port, context=context, timeout=60) if secure
             else http.client.HTTPConnection(address, port, timeout=60))
        c.request('GET', path, headers={'Host': base.netloc, 'User-Agent': 'deploy-probe'})
        r = c.getresponse()
        r.read()
        status = r.status
        c.close()
    except Exception as e:
        status = type(e).__name__
    out.append((start, path, status))


def loop(spec):
    path, _, pause = spec.partition('@')
    while time.time() < end:
        hit(path)
        time.sleep(float(pause or 0.2))


threads = [threading.Thread(target=loop, args=(p,)) for p in paths]
[t.start() for t in threads]
[t.join() for t in threads]
bad = sorted((o for o in out if o[2] != 200), key=lambda o: o[0])
print('requests', len(out), 'failed', len(bad), dict(collections.Counter((b[1], b[2]) for b in bad)))
if bad:
    print('failing for %.1f s' % (bad[-1][0] - bad[0][0]))
sys.exit(1 if bad else 0)
