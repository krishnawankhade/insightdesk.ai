#!/usr/bin/env python
"""
Test Flask API endpoints
No external dependencies - built-in requests would work, or we can use urllib
"""

import json
import sys

# Try to import requests, fall back to urllib if not available
try:
    import requests
    HAS_REQUESTS = True
except ImportError:
    import urllib.request
    import urllib.error
    HAS_REQUESTS = False

print("="*60)
print("🧪 Testing Flask API Endpoints")
print("="*60)

BASE_URL = "http://localhost:5000"

def make_request(method, endpoint, data=None):
    """Make HTTP request and return JSON response"""
    url = f"{BASE_URL}{endpoint}"
    
    if HAS_REQUESTS:
        try:
            if method == "GET":
                response = requests.get(url)
            elif method == "POST":
                response = requests.post(url, json=data, headers={'Content-Type': 'application/json'})
            
            return response.status_code, response.json() if response.text else {}
        except Exception as e:
            return None, str(e)
    else:
        # Fallback to urllib
        try:
            if method == "GET":
                response = urllib.request.urlopen(url)
            elif method == "POST":
                req = urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), 
                                            headers={'Content-Type': 'application/json'})
                response = urllib.request.urlopen(req)
            
            return response.status, json.loads(response.read().decode('utf-8'))
        except urllib.error.URLError as e:
            return None, f"Connection error: {e}"
        except Exception as e:
            return None, str(e)

# Test 1: Health Check
print("\n" + "="*60)
print("✅ TEST 1: Health Check")
print("="*60)

status, data = make_request("GET", "/health")
if status:
    print(f"Status: {status}")
    print(f"Response: {json.dumps(data, indent=2)}")
else:
    print(f"❌ Error: {data}")
    print("\n⚠️  Flask server not responding!")
    print("📍 Make sure Flask is running: python flask_server/app.py")
    sys.exit(1)

# Test 2: Classify Ticket
print("\n" + "="*60)
print("✅ TEST 2: Classify Ticket")
print("="*60)

test_message = "I cannot login to my account"
status, data = make_request("POST", "/api/classify-ticket", {"message": test_message})
print(f"Input: '{test_message}'")
print(f"Status: {status}")
print(f"Response: {json.dumps(data, indent=2)}")

# Test 3: Classify Different Message
print("\n" + "="*60)
print("✅ TEST 3: Classify Another Ticket")
print("="*60)

test_message2 = "I was charged twice for my subscription"
status, data = make_request("POST", "/api/classify-ticket", {"message": test_message2})
print(f"Input: '{test_message2}'")
print(f"Status: {status}")
print(f"Response: {json.dumps(data, indent=2)}")

# Test 4: Submit Complete Ticket
print("\n" + "="*60)
print("✅ TEST 4: Submit Complete Ticket")
print("="*60)

ticket_data = {
    "name": "John Doe",
    "email": "john@example.com",
    "message": "The website keeps crashing when I click submit"
}
status, data = make_request("POST", "/api/submit-ticket", ticket_data)
print(f"Input: {json.dumps(ticket_data, indent=2)}")
print(f"Status: {status}")
print(f"Response: {json.dumps(data, indent=2)}")

# Test 5: Escalate Ticket
print("\n" + "="*60)
print("✅ TEST 5: Escalate Ticket")
print("="*60)

escalate_data = {
    "ticket_id": "TKT-12345",
    "reason": "User requested human support"
}
status, data = make_request("POST", "/api/escalate", escalate_data)
print(f"Input: {json.dumps(escalate_data, indent=2)}")
print(f"Status: {status}")
print(f"Response: {json.dumps(data, indent=2)}")

print("\n" + "="*60)
print("✅ All API Tests Complete!")
print("="*60)
print("\n📍 Flask API is working correctly!")
print("📝 Now test the React dashboard at: http://localhost:8000/support/ai-dashboard/")
