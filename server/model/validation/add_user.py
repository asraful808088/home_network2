from pydantic import BaseModel, EmailStr, field_validator
from data.controller.get_item import getItem

class UserForm(BaseModel):
    username: str
    email: EmailStr
    password: str
    co_password: str

    @field_validator("username")
    def username_required(cls, v):
        if not v.strip():
            raise ValueError("username cannot be empty")
        if getItem(None,v.strip()) == None:
            return v.strip()
        raise ValueError("this username account all ready exist") 

    
    @field_validator("email")
    def name_required(cls, v):
        if getItem(v.strip()) == None:
            return v.strip()
        raise ValueError("this email account all ready exist") 

    @field_validator("password")
    def password_strength(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v

    @field_validator("co_password", mode="after")
    def passwords_match(cls, v, info):
        password = info.data.get("password")
        if password and v != password:
            raise ValueError("Passwords do not match")
        return v