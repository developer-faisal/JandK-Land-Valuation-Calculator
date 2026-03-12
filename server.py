from __future__ import annotations

import json
import sqlite3
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
DB_PATH = DATA_DIR / "logs.db"

DATA_DIR.mkdir(exist_ok=True)


def init_db() -> None:
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS calculation_logs (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              deed_type TEXT NOT NULL,
              calculated_by TEXT,
              gender TEXT,
              inputs_json TEXT,
              result_json TEXT,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
            """
        )


class AppHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_POST(self):  # noqa: N802
        if self.path != "/api/logs":
            self.send_error(404, "Not found")
            return

        content_length = int(self.headers.get("Content-Length", "0"))
        payload = self.rfile.read(content_length) if content_length > 0 else b"{}"

        try:
            body = json.loads(payload.decode("utf-8"))
        except json.JSONDecodeError:
            self.respond_json({"message": "Invalid JSON payload."}, 400)
            return

        deed_type = str(body.get("deedType", "unknown"))
        calculated_by = str(body.get("calculatedBy", "Anonymous"))
        gender = str(body.get("gender", "N/A"))
        inputs = json.dumps(body.get("inputs", {}))
        results = json.dumps(body.get("results", {}))

        with sqlite3.connect(DB_PATH) as conn:
            cursor = conn.execute(
                """
                INSERT INTO calculation_logs (deed_type, calculated_by, gender, inputs_json, result_json)
                VALUES (?, ?, ?, ?, ?)
                """,
                (deed_type, calculated_by, gender, inputs, results),
            )
            log_id = cursor.lastrowid

        self.respond_json({"id": log_id}, 201)

    def do_GET(self):  # noqa: N802
        parsed = urlparse(self.path)

        if parsed.path == "/api/logs":
            params = parse_qs(parsed.query)
            limit = min(int(params.get("limit", ["100"])[0]), 500)
            with sqlite3.connect(DB_PATH) as conn:
                conn.row_factory = sqlite3.Row
                rows = conn.execute(
                    """
                    SELECT id, deed_type, calculated_by, gender, inputs_json, result_json, created_at
                    FROM calculation_logs
                    ORDER BY id DESC
                    LIMIT ?
                    """,
                    (limit,),
                ).fetchall()

            logs = []
            for row in rows:
                logs.append(
                    {
                        "id": row["id"],
                        "deed_type": row["deed_type"],
                        "calculated_by": row["calculated_by"],
                        "gender": row["gender"],
                        "inputs": safe_load_json(row["inputs_json"]),
                        "results": safe_load_json(row["result_json"]),
                        "created_at": row["created_at"],
                    }
                )

            self.respond_json({"logs": logs})
            return

        if parsed.path == "/":
            self.path = "/index.html"

        super().do_GET()

    def respond_json(self, payload: dict, status: int = 200) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def safe_load_json(value: str) -> dict:
    try:
        return json.loads(value or "{}")
    except json.JSONDecodeError:
        return {}


if __name__ == "__main__":
    init_db()
    server = ThreadingHTTPServer(("0.0.0.0", 3000), AppHandler)
    print(f"[{datetime.now().isoformat()}] Server running at http://localhost:3000")
    server.serve_forever()
