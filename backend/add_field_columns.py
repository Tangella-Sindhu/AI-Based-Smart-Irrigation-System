"""
Safe migration script to add new columns to the `fields` table if they don't exist.
Run: python backend\add_field_columns.py
"""
from sqlalchemy import text
from app.database import engine

ALTER_STMTS = [
    "ALTER TABLE fields ADD COLUMN IF NOT EXISTS sowing_date DATE;",
    "ALTER TABLE fields ADD COLUMN IF NOT EXISTS soil_moisture_level VARCHAR;",
    "ALTER TABLE fields ADD COLUMN IF NOT EXISTS mulching_used VARCHAR;",
    "ALTER TABLE fields ADD COLUMN IF NOT EXISTS last_irrigation_mm DOUBLE PRECISION DEFAULT 0.0;",
    "ALTER TABLE fields ADD COLUMN IF NOT EXISTS soil_ph DOUBLE PRECISION;",
]


def main():
    with engine.connect() as conn:
        for stmt in ALTER_STMTS:
            print("Executing:", stmt)
            conn.execute(text(stmt))
        conn.commit()
    print("Migration complete")


if __name__ == '__main__':
    main()
