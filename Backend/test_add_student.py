import requests
import json

url = "http://127.0.0.1:8000/add-student"
data = {
    "name": "Test Student",
    "roll": "TEST-001",
    "course": "B.Tech",
    "batch": "2024",
    "department": "CSE",
    "section": "A"
}

try:
    response = requests.post(url, json=data)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
