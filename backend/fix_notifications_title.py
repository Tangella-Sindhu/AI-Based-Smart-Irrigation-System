from app.database import engine
from sqlalchemy import text
with engine.connect() as conn:
    conn.execute(text("ALTER TABLE notifications ADD COLUMN IF NOT EXISTS title TEXT DEFAULT 'Notification'"))
    conn.commit()
print('Ensured title column with default')
