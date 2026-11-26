from app.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    conn.execute(text('ALTER TABLE notifications ADD COLUMN IF NOT EXISTS field_id INTEGER;'))
    conn.commit()

print('ALTER TABLE notifications ensured field_id column exists')
