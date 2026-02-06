import os
import json
from openai import AsyncOpenAI
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))

async def get_embedding(text: str):
    """Generates vector embedding for the given text using text-embedding-3-small."""
    try:
        response = await client.embeddings.create(
            input=text,
            model="text-embedding-3-small"
        )
        return response.data[0].embedding
    except Exception as e:
        print(f"Error getting embedding: {e}")
        return []

def calculate_cosine_similarity(vec1, vec2):
    """Calculates cosine similarity between two vectors."""
    if not vec1 or not vec2:
        return 0.0
    
    # Reshape for sklearn (1, -1)
    v1 = np.array(vec1).reshape(1, -1)
    v2 = np.array(vec2).reshape(1, -1)
    
    score = cosine_similarity(v1, v2)[0][0]
    return float(score)

async def extract_candidate_details(text: str):
    """Uses GPT-4o-mini to extract structured data from resume text."""
    prompt = f"""
    You are an expert HR assistant. Extract the following details from the resume text below.
    Return ONLY valid JSON.
    Structure: {{ "name": "...", "email": "...", "phone": "...", "key_skills": ["risk management", "python", ...] }}
    
    Resume Text:
    Resume Text:
    {text}
    """
    
    try:
        response = await client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "system", "content": "You are a helpful assistant that extracts structured data from resumes."}, 
                      {"role": "user", "content": prompt}],
            response_format={ "type": "json_object" }
        )
        content = response.choices[0].message.content
        return json.loads(content)
    except Exception as e:
        print(f"Error extracting details: {e}")
        return {"name": "Unknown", "email": "Unknown", "phone": "", "key_skills": []}
