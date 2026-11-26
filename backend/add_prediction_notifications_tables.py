"""
Create PredictionHistory and Notifications tables if they don't exist.
Run: python backend\add_prediction_notifications_tables.py
"""
from sqlalchemy import text
from app.database import engine

stmts = [
    """
    CREATE TABLE IF NOT EXISTS prediction_history (
        prediction_history_id SERIAL PRIMARY KEY,
        field_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        irrigation_needed VARCHAR NOT NULL,
        water_liters DOUBLE PRECISION,
        confidence DOUBLE PRECISION,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS notifications (
        notification_id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        field_id INTEGER,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
    );
    """,
]


def main():
    with engine.connect() as conn:
        for s in stmts:
            print("Executing statement")
            conn.execute(text(s))
        conn.commit()
    print("Done")


if __name__ == '__main__':
    main()
