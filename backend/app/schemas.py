from pydantic import BaseModel, EmailStr
from datetime import datetime

class UserCreate(BaseModel):
    name: str
    phone_number: str
    email: EmailStr
    password: str
    preferred_language: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    user_id: int
    name: str
    phone_number: str
    email: EmailStr
    preferred_language: str

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    name: str | None = None
    phone_number: str | None = None
    email: EmailStr | None = None
    preferred_language: str | None = None


class ChangePassword(BaseModel):
    current_password: str
    new_password: str


class StateResponse(BaseModel):
    state_id: int
    state_name: str

    class Config:
        from_attributes = True


class DistrictResponse(BaseModel):
    district_id: int
    state_id: int
    district_name: str

    class Config:
        from_attributes = True


class VillageResponse(BaseModel):
    village_id: int
    district_id: int
    village_name: str

    class Config:
        from_attributes = True


class FieldCreate(BaseModel):
    field_name: str
    crop_name: str
    area: float
    state_id: int
    district_id: int
    village_id: int
    soil_name: str
    water_source: str
    irrigation_method: str
    status: str = "Active"

    # New optional ML-related fields
    sowing_date: datetime | None = None
    soil_moisture_level: str | None = None
    mulching_used: str | None = None
    soil_ph: float | None = None


class FieldResponse(BaseModel):
    field_id: int
    user_id: int
    field_name: str
    crop_name: str
    area: float
    state_id: int | None = None
    district_id: int | None = None
    village_id: int | None = None
    village: str | None = None
    district: str | None = None
    state: str | None = None
    soil_name: str
    water_source: str
    irrigation_method: str
    status: str
    created_at: datetime
    updated_at: datetime | None = None

    # New fields in responses
    sowing_date: datetime | None = None
    soil_moisture_level: str | None = None
    mulching_used: str | None = None
    last_irrigation_mm: float | None = None
    soil_ph: float | None = None

    class Config:
        from_attributes = True