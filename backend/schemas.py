from pydantic import BaseModel
from typing import List, Optional

class JobCreate(BaseModel):
    title: str
    description: str

class JobResponse(JobCreate):
    id: int
    class Config:
        from_attributes = True

class CandidateResponse(BaseModel):
    id: int
    name: str = "Unknown"
    email: str = "Unknown"
    phone: Optional[str] = None
    skills: List[str] = []
    match_score: float
    status_label: str
    filename: str
    file_path: Optional[str] = None

    class Config:
        from_attributes = True
