import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, JSON
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String)
    plan = Column(String, default="free")  # free, starter, professional, enterprise
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    projects = relationship("Project", back_populates="owner")

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    url = Column(String, nullable=False)
    owner_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    owner = relationship("User", back_populates="projects")
    scans = relationship("Scan", back_populates="project", cascade="all, delete-orphan")
    compliance_states = relationship("ComplianceState", back_populates="project", cascade="all, delete-orphan")

class Scan(Base):
    __tablename__ = "scans"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    status = Column(String, default="pending")  # pending, scanning, completed, failed
    score = Column(Integer, default=100)
    risk_level = Column(String, default="low")  # low, medium, high, critical
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    finished_at = Column(DateTime, nullable=True)

    project = relationship("Project", back_populates="scans")
    vulnerabilities = relationship("Vulnerability", back_populates="scan", cascade="all, delete-orphan")

class Vulnerability(Base):
    __tablename__ = "vulnerabilities"

    id = Column(Integer, primary_key=True, index=True)
    scan_id = Column(Integer, ForeignKey("scans.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    risk_level = Column(String, nullable=False)  # low, medium, high, critical
    category = Column(String, nullable=False)     # SQLi, XSS, SSRF, Headers, Ports, SSL, etc.
    fix_guidance = Column(String, nullable=False)
    code_example = Column(String, nullable=True)
    references = Column(String, nullable=True)     # JSON string or comma-separated URLs
    status = Column(String, default="open")       # open, patching, resolved, accepted
    assigned_to = Column(String, nullable=True)   # Email of assignee
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    scan = relationship("Scan", back_populates="vulnerabilities")

class ComplianceState(Base):
    __tablename__ = "compliance_states"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    standard = Column(String, nullable=False)     # ISO27001, SOC2, GDPR, HIPAA, PCIDSS
    status_json = Column(JSON, nullable=False)    # JSON details of checklist items
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    project = relationship("Project", back_populates="compliance_states")
