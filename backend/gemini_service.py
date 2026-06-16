import os
import google.generativeai as genai
from dotenv import load_dotenv
from google.api_core.exceptions import ResourceExhausted

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

print("API KEY FOUND:", bool(api_key))

genai.configure(api_key=api_key)

# Use a model that exists in your account
model = genai.GenerativeModel("gemini-flash-latest")


def analyze_contract(contract_text):

    prompt = f"""
You are LexPilot AI, a legal due diligence assistant.

Analyze the following contract and provide:

1. Legal Health Score (0-100)
2. High Risk Issues
3. Medium Risk Issues
4. Recommendations

Contract:
{contract_text}

Return the response in clean markdown.
"""

    try:
        print("Sending request to Gemini...")
        response = model.generate_content(prompt)
        return response.text

    except ResourceExhausted as e:
        print("RESOURCE ERROR:", str(e))
        return f"Quota Error: {e}"
    
    except Exception as e:
        print("FULL ERROR:", repr(e))
        return f"Error: {e}"