import argparse
import csv
import os
import sys
from datetime import datetime

import psycopg2
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, "..", "backend", ".env"))


def export_tasks(output_path: str) -> None:
    conn = None
    try:
        conn = psycopg2.connect(
            host=os.getenv("DB_HOST", "localhost"),
            port=int(os.getenv("DB_PORT", 5432)),
            user=os.getenv("DB_USER"),
            password=os.getenv("DB_PASSWORD"),
            dbname=os.getenv("DB_NAME"),
        )
        with conn.cursor() as cur:
            cur.execute(
                "SELECT id, title, description, status, created_at "
                "FROM tasks ORDER BY id"
            )
            rows = cur.fetchall()

        with open(output_path, "w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow(["id", "title", "description", "status", "created_at"])
            writer.writerows(rows)

        print(f"Экспортировано {len(rows)} задач: {output_path}")

    except psycopg2.Error as e:
        print(f"Ошибка БД: {e}", file=sys.stderr)
        sys.exit(1)
    finally:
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