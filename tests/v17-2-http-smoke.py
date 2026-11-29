#!/usr/bin/env python3
"""V17.2 smoke wrapper (uses V17's proven 116 local HTTP resource test)."""
from pathlib import Path
import subprocess,sys
p=Path(__file__).with_name('v17-http-smoke.py')
assert subprocess.call([sys.executable,str(p)])==0
print('PASS V17.2 complete HTTP/PWA smoke')
