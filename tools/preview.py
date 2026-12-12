# Reproduce mobile performance measurements with compressed static HTTP responses.
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import gzip
import io
import sys

class Preview(SimpleHTTPRequestHandler):
    def send_head(self):
        target = Path(self.translate_path(self.path))
        if target.is_file() and target.suffix in {".html",".css",".js",".svg",".xml",".json",".txt"} and "gzip" in self.headers.get("Accept-Encoding",""):
            data = gzip.compress(target.read_bytes(),compresslevel=5)
            self.send_response(200)
            self.send_header("Content-Type", self.guess_type(str(target)))
            self.send_header("Content-Encoding","gzip")
            self.send_header("Vary","Accept-Encoding")
            self.send_header("Content-Length",str(len(data)))
            self.end_headers()
            return io.BytesIO(data)
        return super().send_head()

if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    ThreadingHTTPServer(("127.0.0.1",int(sys.argv[1])),partial(Preview,directory=str(root))).serve_forever()
