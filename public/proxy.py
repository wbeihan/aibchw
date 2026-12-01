#!/usr/bin/env python3
"""Local CORS proxy: forwards /feed/<section>.xml to the full-text RSS mirror.

Called by start-proxy.sh on Unix-like systems. Caches for 5 minutes.
"""

import http.server
import re
import socketserver
import time
import urllib.request

PORT = 8787
TTL = 300
BASE = "https://feed.quanwenrss.com/feed/"
FEEDS = {
    "bbc-news": "bbc-news.xml",
    "bbc-business": "bbc-business.xml",
    "bbc-technology": "bbc-technology.xml",
    "bbc-world": "bbc-world.xml",
}
CACHE = {}
PATTERN = re.compile(r"^/feed/(bbc-[a-z]+)\.xml$")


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
        match = PATTERN.match(self.path)
        if match is None or match.group(1) not in FEEDS:
            body = b"Not Found"
            self.send_response(404)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self._cors()
            self.end_headers()
            self.wfile.write(body)
            return

        name = match.group(1)
        hit = name in CACHE and time.time() - CACHE[name][0] < TTL
        if hit:
            body = CACHE[name][1]
        else:
            request = urllib.request.Request(
                BASE + FEEDS[name],
                headers={"User-Agent": "CanaryNewsBoard/1.0"},
            )
            with urllib.request.urlopen(request, timeout=30) as response:
                body = response.read()
            CACHE[name] = (time.time(), body)

        self.send_response(200)
        self.send_header("Content-Type", "application/rss+xml; charset=utf-8")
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
