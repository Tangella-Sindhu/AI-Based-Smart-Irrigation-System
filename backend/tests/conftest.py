import sys
from datetime import date, datetime
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool
from sqlalchemy.orm import sessionmaker


BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import database
from app.database import Base


# Importing the application normally creates tables on the configured database.
# Disable that startup-time side effect so this suite can use SQLite only.
_create_all = Base.metadata.create_all
Base.metadata.create_all = lambda *args, **kwargs: None
from app.main import app
Base.metadata.create_all = _create_all
app.router.on_startup.clear()

from app.auth import get_current_user, hash_password
from app.database import get_db
from app.models import (
    DistrictMaster,
    Field,
    Notification,
    PredictionHistory,
    StateMaster,
    User,
    VillageMaster,
    WeatherHistory,
)


TEST_ENGINE = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(bind=TEST_ENGINE, autocommit=False, autoflush=False)


@pytest.fixture()
def db_session():
    Base.metadata.create_all(bind=TEST_ENGINE)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=TEST_ENGINE)


@pytest.fixture()
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def seeded_data(db_session):
    user = User(
        user_id=1,
        name="Test Farmer",
        phone_number="9999999999",
        email="farmer@example.com",
        password=hash_password("correct-password"),
        preferred_language="English",
    )
    state = StateMaster(state_id=1, state_name="Karnataka")
    district = DistrictMaster(district_id=1, state_id=1, district_name="Bengaluru")
    village = VillageMaster(
        village_id=1,
        district_id=1,
        village_name="Test Village",
        latitude=12.97,
        longitude=77.59,
    )
    field = Field(
        field_id=1,
        user_id=1,
        field_name="North Field",
        crop_name="Rice",
        area=2.0,
        state_id=1,
        district_id=1,
        village_id=1,
        state="Karnataka",
        district="Bengaluru",
        village="Test Village",
        soil_name="Alluvial",
        water_source="Borewell",
        irrigation_method="Drip Irrigation",
        status="Active",
        sowing_date=date.today(),
        soil_moisture_level="Moist",
        mulching_used="No",
        soil_ph=6.5,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    weather = WeatherHistory(
        field_id=1,
        temperature=28.0,
        humidity=65,
        wind_speed=5.0,
        rainfall=0.0,
        weather_condition="Clear",
    )
    notification = Notification(
        notification_id=1,
        user_id=1,
        field_id=1,
        message="Test notification",
        is_read=False,
    )
    db_session.add_all([user, state, district, village, field, weather, notification])
    db_session.commit()
    return {"user": user, "field": field, "weather": weather, "notification": notification}


@pytest.fixture()
def auth_client(client, seeded_data):
    app.dependency_overrides[get_current_user] = lambda: {
        "user_id": 1,
        "email": "farmer@example.com",
        "name": "Test Farmer",
        "phone_number": "9999999999",
        "preferred_language": "English",
    }
    return client
