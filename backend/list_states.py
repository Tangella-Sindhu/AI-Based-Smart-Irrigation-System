from app.database import engine
from sqlalchemy import text
with engine.connect() as conn:
    r = conn.execute(text("SELECT state_name FROM state_master ORDER BY state_name"))
    rows = [row[0] for row in r]
    print('\n'.join(rows))
