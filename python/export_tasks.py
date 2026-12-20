import argparse
import os
import sys
import tempfile
from datetime import datetime

import psycopg2
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, "..", "backend", ".env"))

COPY_SQL = (
    "COPY ("
    "SELECT id, title, description, status, "
    "to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at "
    "FROM tasks ORDER BY id"
    ") TO STDOUT WITH (FORMAT csv, HEADER true)"
)


def export_tasks(output_path: str) -> None:
    conn = None
    tmp_path = None
    try:
        conn = psycopg2.connect(
            host=os.getenv("DB_HOST", "localhost"),
            port=int(os.getenv("DB_PORT", 5432)),
            user=os.getenv("DB_USER"),
            password=os.getenv("DB_PASSWORD"),
            dbname=os.getenv("DB_NAME"),
        )
        output_dir = os.path.dirname(os.path.abspath(output_path))
        tmp_fd, tmp_path = tempfile.mkstemp(dir=output_dir, suffix=".part")

        with os.fdopen(tmp_fd, "w", newline="", encoding="utf-8") as f:
            with conn.cursor() as cur:
                cur.execute("SELECT count(*) FROM tasks")
                total = cur.fetchone()[0]
                cur.copy_expert(COPY_SQL, f)

        os.replace(tmp_path, output_path)  
        tmp_path = None
        print(f"Экспортировано {total} задач: {output_path}")

    except (psycopg2.Error, OSError) as e:
        print(f"Ошибка: {e}", file=sys.stderr)
        sys.exit(1)
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)
        if conn:
            conn.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Экспорт задач в CSV")
    parser.add_argument(
        "--output",
        default=f"tasks_{datetime.now():%Y%m%d_%H%M%S}.csv",
        help="Путь к CSV-файлу",
    )
    args = parser.parse_args()
    export_tasks(args.output)
