from app.database import engine
from sqlalchemy import text
with engine.connect() as conn:
    r = conn.execute(text('SELECT count(*) FROM notifications'))
    print('count:', r.fetchone()[0])
    r2 = conn.execute(text("SELECT notification_id, user_id, field_id, message, is_read, created_at FROM notifications ORDER BY created_at DESC LIMIT 5"))
    for row in r2:
        print(row)
