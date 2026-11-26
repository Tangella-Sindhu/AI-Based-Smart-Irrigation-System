from app.database import SessionLocal
from app.models import Notification

s = SessionLocal()
note = Notification(user_id=1, field_id=22, message='Test notification from script', is_read=False)
s.add(note)
s.commit()
print('Inserted', note.notification_id)
s.close()
