"""V19.1 browser end-to-end check (headless Chromium, mocked Supabase; no real account).
Serves the app with the PRODUCTION headers from vercel.json (incl. CSP) and verifies:
  #2  Supabase-hosted Studio media is allowed by the CSP
  #4  the admin "რედაქტირება" (edit) button opens the editor
  #18 progress requests send the learner's time zone
  #1  the settings page lists rejected writes
Run: python3 tests/v19-1-browser-e2e.py   (needs Python Playwright + Chromium; not part of npm test)
"""
import functools, http.server, json, os, shutil, threading, base64
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
headers = {h['key']: h['value'] for h in json.loads((root / 'vercel.json').read_text())['headers'][0]['headers']}
SUPA = 'https://olxszpilfdyezbxqgjio.supabase.co'
PNG = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=')
OWNER = {'id': '00000000-0000-4000-8000-0000000000aa', 'email': 'owner@example.ge', 'user_metadata': {'display_name': 'Owner'}}

class ProductionHeaders(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        for k, v in headers.items():
            self.send_header(k, v)
        super().end_headers()
    def log_message(self, *args):
        pass

def browser_path():
    for candidate in [os.environ.get('CHROME'), '/usr/bin/chromium', '/usr/bin/google-chrome', shutil.which('chromium'), shutil.which('google-chrome')]:
        if candidate and Path(candidate).exists():
            return candidate
    return None

seen_tz = []
def supabase(route):
    req = route.request
    url = req.url.split('?')[0].replace(SUPA, '')
    body = {}
    try:
        body = json.loads(req.post_data or '{}')
    except Exception:
        pass
    def ok(value, status=200):
        route.fulfill(status=status, content_type='application/json', body=json.dumps(value),
                      headers={'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*'})
    if req.method == 'OPTIONS':
        return ok({})
    if url.startswith('/storage/v1/object/sign/'):
        return route.fulfill(status=200, content_type='image/png', body=PNG, headers={'Access-Control-Allow-Origin': '*'})
    if url == '/auth/v1/token':
        return ok({'access_token': 'access', 'refresh_token': 'refresh', 'expires_in': 3600, 'user': OWNER})
    if url == '/auth/v1/user':
        return ok(OWNER)
    if url == '/rest/v1/lm_profiles':
        return ok([{'user_id': OWNER['id'], 'display_name': 'Owner', 'target_language': 'de', 'current_level': 'A1', 'daily_goal': 15}])
    if url == '/rest/v1/lm_admin_roles':
        return ok([{'role': 'owner'}])
    if url == '/rest/v1/lm_content_overrides':
        return ok([{'kind': 'word', 'language': 'de', 'level': 'B1', 'content_id': 'de-b1-0001', 'is_published': False,
                    'updated_at': '2026-11-29T10:00:00Z', 'updated_by': OWNER['id'], 'payload': {}}])
    if url in ('/rest/v1/rpc/lm_progress_summary', '/rest/v1/rpc/lm_daily_game_v171'):
        seen_tz.append(body.get('p_tz'))
        return ok({'learned': 0, 'favorites': 0, 'lessons': {}, 'exercises': 0, 'quizzes': 0, 'modes': {}, 'days': [], 'date': '2026-11-29', 'total': 0})
    if url.startswith('/rest/v1/rpc/'):
        return ok({})
    return ok([])

def main():
    exe = browser_path()
    if not exe:
        print('SKIP no Chromium/Chrome found')
        return
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(ProductionHeaders, directory=str(root)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/'
    errors, csp = [], []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, executable_path=exe, args=['--no-sandbox', '--disable-dev-shm-usage'])
            ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                                      timezone_id='Asia/Tbilisi', service_workers='block')
            ctx.route(SUPA + '/**', supabase)
            page = ctx.new_page()
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: csp.append(m.text) if 'Content Security Policy' in m.text else None)
            page.goto(base + '#login', wait_until='domcontentloaded')
            page.fill('input[name="email"]', 'owner@example.ge')
            page.fill('input[name="password"]', 'password123')
            page.click('#auth-form button[type="submit"]')
            page.wait_for_selector('.dashboard-screen', timeout=15000)
            print('PASS login with mocked Supabase reaches the dashboard')

            # #18 the learner's zone is sent with progress requests
            page.wait_for_timeout(800)
            assert 'Asia/Tbilisi' in seen_tz, seen_tz
            print('PASS #18 progress RPC carries p_tz=Asia/Tbilisi')

            # #2 Supabase Storage media is allowed by the production CSP
            loaded = page.evaluate("""() => new Promise(resolve => {
                const img = new Image();
                img.onload = () => resolve(true); img.onerror = () => resolve(false);
                img.src = '%s/storage/v1/object/sign/linguaos-media/a/b.png?token=x';
            })""" % SUPA)
            assert loaded, 'CSP blocked a Supabase Storage image: %s' % csp[-1:]
            print('PASS #2 Studio media from Supabase Storage loads under the production CSP')

            # #4 admin edit button opens the editor (level B1 is locked for this learner)
            page.evaluate("location.hash='#dashboard/admin'")
            page.wait_for_selector('[data-action="admin-tab"][data-tab="edits"]', timeout=10000)
            page.click('[data-action="admin-tab"][data-tab="edits"]')
            page.wait_for_selector('[data-action="admin-edit-open"]', timeout=10000)
            page.click('[data-action="admin-edit-open"]')
            page.wait_for_selector('#admin-editor h3:has-text("de-b1-0001")', timeout=15000)  # selector waits work under a strict CSP
            assert 'ჩაკეტილია' not in (page.text_content('#toast') or ''), 'level switcher swallowed the admin click'
            print('PASS #4 admin edit button opens the B1 editor')

            # #1 settings page shows the rejected-writes panel
            page.evaluate("location.hash='#dashboard/settings'")
            page.wait_for_selector('[data-action="study-settings-failed-refresh"]', timeout=10000)
            page.click('[data-action="study-settings-failed-refresh"]')
            page.wait_for_selector('.lm-failed-status:has-text("✓")', timeout=10000)
            print('PASS #1 settings list rejected writes (none here)')

            assert not errors, errors
            assert not csp, csp
            print('PASS no page errors and no CSP violations')
            browser.close()
    finally:
        server.shutdown()
    print('ALL V19.1 BROWSER CHECKS PASSED')

if __name__ == '__main__':
    main()
