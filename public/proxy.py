#!/usr/bin/env python3
"""Local CORS proxy: forwards feed paths to upstream sources.

Called by start-proxy.sh on Unix-like systems. Caches for 24 hours.
"""

import http.server
import re
import socketserver
import time
import urllib.request

PORT = 5400
TTL = 86400
FEEDS = {
    "bbc-news": "https://feed.quanwenrss.com/feed/bbc-news.xml",
    "bbc-business": "https://feed.quanwenrss.com/feed/bbc-business.xml",
    "bbc-technology": "https://feed.quanwenrss.com/feed/bbc-technology.xml",
    "bbc-world": "https://feed.quanwenrss.com/feed/bbc-world.xml",
    "canary": "https://amcrypto.jp/VeraCrypt/canary.txt",
}
CACHE = {}
PATTERN = re.compile(r"^/feed/(bbc-[a-z]+\.xml|canary\.txt)$")


def resolve(path):
    match = PATTERN.match(path)
    if match is None:
        return None, None
    if match.group(1) == "canary.txt":
        return "canary", "text/plain; charset=utf-8"
    name = match.group(1)[:-4]
    if name not in FEEDS:
        return None, None
    return name, "application/rss+xml; charset=utf-8"


class Handler(http.server.BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Cache-Control", "no-store")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        name, content_type = resolve(self.path)
        if name is None:
            body = b"Not Found"
            self.send_response(404)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self._cors()
            self.end_headers()
            self.wfile.write(body)
            return

        hit = name in CACHE and time.time() - CACHE[name][0] < TTL
        if hit:
            body = CACHE[name][1]
        else:
            request = urllib.request.Request(
                FEEDS[name],
                headers={"User-Agent": "CanaryNewsBoard/1.0"},
            )
            with urllib.request.urlopen(request, timeout=30) as response:
                body = response.read()
            CACHE[name] = (time.time(), body)

        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Cache", "HIT" if hit else "MISS")
        self._cors()
        self.end_headers()
        self.wfile.write(body)
        print("%s  %s" % (self.path, "cache hit" if hit else "fetched"))

    def log_message(self, fmt, *args):
        pass


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    with Server(("127.0.0.1", PORT), Handler) as httpd:
        print("Local proxy running at http://127.0.0.1:%d/" % PORT)
        print("Press Ctrl+C to stop.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
