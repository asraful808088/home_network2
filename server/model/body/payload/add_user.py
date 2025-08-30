from pydantic import BaseModel, EmailStr, Field

class UserMetadata(BaseModel):
    name: str = Field(..., min_length=3)
    email: EmailStr
    password: str =  Field(..., min_length=8)
    co_password: str =  Field(..., min_length=8)