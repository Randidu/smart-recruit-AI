from fastapi import FastAPI, UploadFile, File, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import pdfplumber
import io

from .database import engine, Base, get_db
from .models import JobDescription, Candidate
from .schemas import JobCreate, JobResponse, CandidateResponse
from .ai_utils import get_embedding, calculate_cosine_similarity, extract_candidate_details

from fastapi.staticfiles import StaticFiles
import uuid
import shutil

# ... (Previous imports)

# Create Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SmartRecruit ATS")

# Mount Static Files for Resumes
import os
if not os.path.exists("backend/uploaded_resumes"):
    os.makedirs("backend/uploaded_resumes", exist_ok=True)
app.mount("/static/resumes", StaticFiles(directory="backend/uploaded_resumes"), name="resumes")

# CORS for Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, verify this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload-job", response_model=JobResponse)
async def upload_job(job: JobCreate, db: Session = Depends(get_db)):
    # 1. Generate Embedding for JD
    embedding = await get_embedding(job.title + " " + job.description)
    
    # 2. Save to DB
    new_job = JobDescription(
        title=job.title,
        description=job.description,
        embedding=embedding
    )
    db.add(new_job)
    db.commit()
    db.refresh(new_job)
    
    return new_job

@app.post("/upload-cvs")
async def upload_cvs(files: List[UploadFile] = File(...), db: Session = Depends(get_db)):
    # Get the latest Job Description to compare against
    current_job = db.query(JobDescription).order_by(JobDescription.created_at.desc()).first()
    
    if not current_job:
        raise HTTPException(status_code=400, detail="No Job Description found. Please upload a JD first.")
    
    results = []

    for file in files:
        if file.content_type != "application/pdf":
            continue
            
        # Step A: Extract Text
        content = await file.read()
        
        # Save File to Disk
        unique_filename = f"{uuid.uuid4()}_{file.filename}"
        file_path = f"backend/uploaded_resumes/{unique_filename}"
        with open(file_path, "wb") as f:
            f.write(content)
            
        # Relative path for serving
        serve_path = f"/static/resumes/{unique_filename}"

        text = ""
        try:
            with pdfplumber.open(io.BytesIO(content)) as pdf:
                for page in pdf.pages:
                    text += page.extract_text() or ""
        except Exception as e:
            print(f"Error reading PDF {file.filename}: {e}")
            continue
            
        if not text.strip():
            continue

        # Step B: Generate Extract & Compare
        cv_embedding = await get_embedding(text)
        similarity = calculate_cosine_similarity(cv_embedding, current_job.embedding)
        match_score = similarity * 100
        
        # Determine Status
        status = "Mismatch"
        if match_score >= 85:
            status = "Perfect Match"
        elif match_score >= 70:
            status = "Strong Candidate"
        elif match_score >= 50:
            status = "Potential"
        
        candidate_data = {
            "name": "Unknown",
            "email": "Unknown", 
            "phone": "",
            "key_skills": []
        }

        # Step C: Extract Info for ALL candidates
        extracted = await extract_candidate_details(text)
        candidate_data.update(extracted)
        
        # Step D: Save
        new_candidate = Candidate(
            name=candidate_data.get("name", "Unknown"),
            email=candidate_data.get("email", "Unknown"),
            phone=candidate_data.get("phone", ""),
            skills=candidate_data.get("key_skills", []),
            cv_text=text,
            embedding=cv_embedding,
            match_score=match_score,
            status_label=status,
            filename=file.filename,
            file_path=serve_path
        )
        db.add(new_candidate)
        results.append(new_candidate)
    
    db.commit()
    return {"message": f"Processed {len(results)} CVs", "processed_count": len(results)}

@app.get("/results", response_model=List[CandidateResponse])
def get_results(db: Session = Depends(get_db)):
    # Sort by match_score descending
    candidates = db.query(Candidate).order_by(Candidate.match_score.desc()).all()
    return candidates
