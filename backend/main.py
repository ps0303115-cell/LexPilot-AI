from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
import tempfile
import re

from gemini_service import analyze_contract

from agents.planner import analyze_query
from agents.retriever import retrieve_documents
from agents.verifier import verify_sources

app = FastAPI(
    title="LexPilot AI",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "LexPilot AI Backend Running"
    }


@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    try:

        # Save uploaded PDF temporarily
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".pdf"
        ) as temp_file:

            content = await file.read()
            temp_file.write(content)
            temp_path = temp_file.name

        # Read PDF
        reader = PdfReader(temp_path)

        text = ""

        for page in reader.pages:
            extracted = page.extract_text()

            if extracted:
                text += extracted + "\n"

        if not text.strip():
            return {
                "success": False,
                "error": "No readable text found in PDF."
            }

        print("TEXT LENGTH:", len(text))

        # Agent Pipeline
        plan = analyze_query(text[:2000])

        documents = retrieve_documents(text[:2000])

        verified_documents = verify_sources(documents)

        result = analyze_contract(text[:15000])
        
        score = None
        
        patterns = [
            r"Legal Health Score.*?(\d+)\s*/\s*100",
            r"Health Score.*?(\d+)",
            r"Score.*?(\d+)"
        ]

        for pattern in patterns:
            match = re.search(
                pattern,
                result,
                re.IGNORECASE | re.DOTALL
            )
            
            if match:
                score = int(match.group(1))
                break
            
            print("EXTRACTED SCORE:", score)

        return {
            "success": True,

            "score": score,

            "analysis": result,

            "agent_workflow": {
                "planner": "completed",
                "retriever": "completed",
                "verifier": "completed",
                "gemini_analysis": "completed"
            },

            "plan": plan,

            "sources": verified_documents,

            "document_stats": {
                "characters": len(text),
                "pages": len(reader.pages)
            }
        }

    except Exception as e:
        print("ERROR:", str(e))

        return {
            "success": False,
            "error": str(e)
        }