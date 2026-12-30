"""Serve the static portfolio with byte ranges for local MP4 scrubbing."""

import argparse
import re
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RANGE = re.compile(r"bytes=(\d*)-(\d*)")


class PortfolioHandler(SimpleHTTPRequestHandler):
    video_range = None

    def send_head(self):
        self.video_range = None
        path = Path(self.translate_path(self.path))
        header = self.headers.get("Range")
        if path.suffix.lower() != ".mp4" or not header or not path.is_file():
            return super().send_head()

        match = RANGE.fullmatch(header.strip())
        source = path.open("rb")
        length = path.stat().st_size
        start, end = match.groups() if match else ("", "")
        if start:
            first, last = int(start), min(int(end), length - 1) if end else length - 1
        elif end:
            first, last = max(0, length - int(end)), length - 1
        else:
            first, last = length, length - 1

        if first > last:
            source.close()
            self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
            self.send_header("Content-Range", f"bytes */{length}")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None

        self.video_range = (first, last)
        self.send_response(HTTPStatus.PARTIAL_CONTENT)
        self.send_header("Content-Type", "video/mp4")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {first}-{last}/{length}")
        self.send_header("Content-Length", str(last - first + 1))
        self.end_headers()
        return source

    def copyfile(self, source, destination):
        if self.video_range is None:
            return super().copyfile(source, destination)
        first, last = self.video_range
        source.seek(first)
        remaining = last - first + 1
        while remaining:
            chunk = source.read(min(remaining, 65536))
            if not chunk:
                break
            destination.write(chunk)
            remaining -= len(chunk)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", default=8000, type=int)
    parser.add_argument("--bind", default="127.0.0.1")
    args = parser.parse_args()
    handler = partial(PortfolioHandler, directory=str(Path(__file__).resolve().parent))
    with ThreadingHTTPServer((args.bind, args.port), handler) as server:
        server.serve_forever()
