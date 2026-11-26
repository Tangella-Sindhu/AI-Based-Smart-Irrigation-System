from app.database import SessionLocal, engine
from app.routes.prediction import predict
from app.models import Field, Notification

# Create a DB session
session = SessionLocal()

# Find a field
field = session.query(Field).first()
if not field:
    print("No fields in DB to test notifications. Skipping.")
else:
    print("Using field:", field.field_id, field.field_name)
    # Call route function directly
    res = predict(field.field_id, payload={}, db=session)
    print("Prediction response:", res)

    notes = session.query(Notification).filter(Notification.field_id == field.field_id).all()
    print(f"Found {len(notes)} notifications for field {field.field_id}")
    for n in notes:
        print(n.notification_id, n.message, n.is_read, n.created_at)

session.close()
