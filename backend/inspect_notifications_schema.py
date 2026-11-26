from app.database import engine
from sqlalchemy import text
with engine.connect() as conn:
    r = conn.execute(text("SELECT column_name, is_nullable, column_default FROM information_schema.columns WHERE table_name='notifications';"))
    for row in r:
        print(row)
