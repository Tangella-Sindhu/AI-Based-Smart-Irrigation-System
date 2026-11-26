from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    Float,
    ForeignKey,
    Date,
    Boolean,
    Time,
)
from sqlalchemy.sql import func
from .database import Base


class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    phone_number = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)
    preferred_language = Column(String, nullable=False, default="English")


class StateMaster(Base):
    __tablename__ = "state_master"

    state_id = Column(Integer, primary_key=True, index=True)
    state_name = Column(String, unique=True, nullable=False)


class DistrictMaster(Base):
    __tablename__ = "district_master"

    district_id = Column(Integer, primary_key=True, index=True)
    state_id = Column(
        Integer,
        ForeignKey("state_master.state_id"),
        nullable=False
    )
    district_name = Column(String, nullable=False)


class VillageMaster(Base):
    __tablename__ = "village_master"

    village_id = Column(Integer, primary_key=True, index=True)
    district_id = Column(
        Integer,
        ForeignKey("district_master.district_id"),
        nullable=False
    )
    village_name = Column(String, nullable=False)

    # Latitude and longitude for more accurate weather/geocoding
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)


class Field(Base):
    __tablename__ = "fields"

    field_id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.user_id"),
        nullable=False
    )

    field_name = Column(String, nullable=False)

    crop_name = Column(String, nullable=False)

    area = Column(Float, nullable=False)

    state_id = Column(
        Integer,
        ForeignKey("state_master.state_id"),
        nullable=True
    )

    district_id = Column(
        Integer,
        ForeignKey("district_master.district_id"),
        nullable=True
    )

    village_id = Column(
        Integer,
        ForeignKey("village_master.village_id"),
        nullable=True
    )

    village = Column(String, nullable=True)

    district = Column(String, nullable=True)

    state = Column(String, nullable=True)

    soil_name = Column(String, nullable=False)

    # New fields for ML inputs
    sowing_date = Column(Date, nullable=True)

    soil_moisture_level = Column(
        String,
        nullable=True,
        default="Moist"
    )

    mulching_used = Column(
        String,
        nullable=True,
        default="No"
    )

    last_irrigation_mm = Column(
        Float,
        nullable=True,
        default=0.0
    )

    soil_ph = Column(Float, nullable=True)

    water_source = Column(String, nullable=False)

    irrigation_method = Column(String, nullable=False)

    status = Column(String, default="Active")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )


class WeatherHistory(Base):
    __tablename__ = "weather_history"

    weather_history_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    field_id = Column(
        Integer,
        ForeignKey("fields.field_id"),
        nullable=False
    )

    temperature = Column(Float, nullable=False)

    humidity = Column(Integer, nullable=False)

    wind_speed = Column(Float, nullable=False)

    rainfall = Column(Float, default=0)

    weather_condition = Column(String, nullable=False)

    recorded_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class PredictionHistory(Base):
    __tablename__ = "prediction_history"

    prediction_history_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    field_id = Column(
        Integer,
        ForeignKey("fields.field_id"),
        nullable=False
    )

    user_id = Column(Integer, nullable=False)

    irrigation_needed = Column(
        String,
        nullable=False
    )

    water_liters = Column(
        Float,
        nullable=True
    )

    confidence = Column(
        Float,
        nullable=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class Notification(Base):
    __tablename__ = "notifications"

    notification_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        nullable=False
    )

    field_id = Column(
        Integer,
        ForeignKey("fields.field_id"),
        nullable=True
    )

    message = Column(
        String,
        nullable=False
    )

    is_read = Column(
        Boolean,
        nullable=False,
        default=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class Prediction(Base):
    __tablename__ = "predictions"

    prediction_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    field_id = Column(
        Integer,
        ForeignKey("fields.field_id"),
        nullable=False
    )

    weather_id = Column(
        Integer,
        ForeignKey("weather_history.weather_history_id"),
        nullable=False
    )

    irrigation_needed = Column(
        Boolean,
        nullable=False
    )

    water_quantity = Column(
        Float,
        nullable=False
    )

    irrigation_time = Column(
        String,
        nullable=False
    )

    recommendation = Column(
        String,
        nullable=False
    )

    model_name = Column(
        String,
        nullable=False
    )

    prediction_date = Column(
        DateTime,
        nullable=True
    )

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=True
    )

    status = Column(
        String,
        nullable=True
    )


class IrrigationSchedule(Base):
    __tablename__ = "irrigation_schedules"

    schedule_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    prediction_id = Column(
        Integer,
        ForeignKey("predictions.prediction_id"),
        nullable=False
    )

    field_id = Column(
        Integer,
        ForeignKey("fields.field_id"),
        nullable=False
    )

    irrigation_date = Column(
        Date,
        nullable=False
    )

    irrigation_time = Column(
        Time,
        nullable=False
    )

    water_quantity = Column(
        Float,
        nullable=False
    )

    status = Column(
        String,
        nullable=True
    )

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=True
    )


class FCMToken(Base):
    __tablename__ = "fcm_tokens"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.user_id"),
        nullable=False
    )

    token = Column(
        String,
        unique=True,
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )