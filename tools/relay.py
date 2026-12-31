"""Plain-HTTP relay to peppercarrot.com for the development server (which has no HTTPS)."""
import http.server, sys, time, urllib.error, urllib.request
WAIT = float(sys.argv[1]) if len(sys.argv) > 1 else 0  # seconds per file, to watch progress slowly
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(s):
        time.sleep(WAIT)
        try:
            with urllib.request.urlopen(urllib.request.Request("https://www.peppercarrot.com"+s.path,headers={"User-Agent":"MangaStash/0.1"}),timeout=30) as r: code,body,ct=r.status,r.read(),r.headers.get("Content-Type","")
        except urllib.error.HTTPError as e: code,body,ct=e.code,b"",""
        s.send_response(code);s.send_header("Content-Type",ct);s.send_header("Content-Length",str(len(body)));s.end_headers();s.wfile.write(body)
    def log_message(s,*a):print(a[0]%a[1:],flush=True)
http.server.ThreadingHTTPServer(("127.0.0.1",9100),H).serve_forever()
