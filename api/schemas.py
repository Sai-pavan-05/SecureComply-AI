from pydantic import BaseModel, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime

# Auth Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    plan: Optional[str] = "free"

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(BaseModel):
    email: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# Project Schemas
class ProjectBase(BaseModel):
    name: str
    url: str

class ProjectCreate(ProjectBase):
    pass

class ProjectResponse(ProjectBase):
    id: int
    owner_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Vulnerability Schemas
class VulnerabilityBase(BaseModel):
    title: str
    description: str
    risk_level: str
    category: str
    fix_guidance: str
    code_example: Optional[str] = None
    references: Optional[str] = None
    status: Optional[str] = "open"
    assigned_to: Optional[str] = None

class VulnerabilityUpdate(BaseModel):
    status: Optional[str] = None
    assigned_to: Optional[str] = None

class VulnerabilityResponse(VulnerabilityBase):
    id: int
    scan_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Scan Schemas
class ScanBase(BaseModel):
    project_id: int

class ScanCreate(ScanBase):
    pass

class ScanResponse(ScanBase):
    id: int
    status: str
    score: int
    risk_level: str
    created_at: datetime
    finished_at: Optional[datetime] = None
    vulnerabilities: List[VulnerabilityResponse] = []

    class Config:
        from_attributes = True

# Compliance Schemas
class ComplianceStateResponse(BaseModel):
    id: int
    project_id: int
    standard: str
    status_json: Dict[str, Any]
    updated_at: datetime

    class Config:
        from_attributes = True

class ComplianceStateUpdate(BaseModel):
    status_json: Dict[str, Any]

# AI Assistant
class AIAssistantQuery(BaseModel):
    question: str
    context: Optional[str] = None

class AIAssistantResponse(BaseModel):
    answer: str
