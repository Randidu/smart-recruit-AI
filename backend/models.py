from sqlalchemy import Column, Integer, String, Float, Text, JSON, DateTime, LargeBinary
from sqlalchemy.sql import func
from .database import Base

class JobDescription(Base):
    __tablename__ = "job_descriptions"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(Text)
    embedding = Column(JSON)  # Storing vector as JSON array
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Candidate(Base):
    __tablename__ = "candidates_v3"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, default="Unknown")
    email = Column(String, default="Unknown")
    phone = Column(String, nullable=True)
    skills = Column(JSON, default=[])  # List of skills
    
    cv_text = Column(Text) # Extracted text
    embedding = Column(JSON) # Vector
    match_score = Column(Float) # 0-100
    status_label = Column(String) # Perfect Match, Good Match, etc.
    
    filename = Column(String)
    file_path = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
