from app.database import engine
from sqlalchemy import text
with engine.connect() as conn:
    conn.execute(text("ALTER TABLE notifications ALTER COLUMN title SET DEFAULT 'Notification';"))
    conn.execute(text("UPDATE notifications SET title='Notification' WHERE title IS NULL;"))
    conn.commit()
print('Set default and backfilled title')
