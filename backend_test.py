#!/usr/bin/env python3
"""
Backend API Tests for The Artisanal Hearth
Tests all API endpoints mounted at /api via Next.js
"""

import requests
import json
from datetime import datetime, timedelta

# Base URL from .env
BASE_URL = "https://dumdum-brew.preview.emergentagent.com/api"

def test_health_check():
    """Test 1: GET /api - Health check endpoint"""
    print("\n" + "="*60)
    print("TEST 1: GET /api - Health Check")
    print("="*60)
    try:
        response = requests.get(BASE_URL, timeout=10)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data.get('ok') == True, "Expected ok: true"
        assert data.get('app') == "The Artisanal Hearth", f"Expected app name, got {data.get('app')}"
        assert data.get('version') == "1.0", f"Expected version 1.0, got {data.get('version')}"
        
        print("✅ PASSED: Health check endpoint working correctly")
        return True
    except Exception as e:
        print(f"❌ FAILED: {str(e)}")
        return False

def test_create_reservation_valid():
    """Test 2: POST /api/reservations with valid data"""
    print("\n" + "="*60)
    print("TEST 2: POST /api/reservations - Valid Data")
    print("="*60)
    try:
        # Use realistic data
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        payload = {
            "name": "Sarah Mitchell",
            "email": "sarah.mitchell@email.com",
            "phone": "+1-555-0123",
            "guests": 4,
            "date": tomorrow,
            "time": "19:00",
            "requests": "Window seat preferred, celebrating anniversary"
        }
        
        print(f"Payload: {json.dumps(payload, indent=2)}")
        response = requests.post(f"{BASE_URL}/reservations", json=payload, timeout=10)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data.get('ok') == True, "Expected ok: true"
        assert 'ref' in data, "Expected ref field in response"
        assert data['ref'].startswith('AH-'), f"Expected ref to start with AH-, got {data['ref']}"
        assert 'reservation' in data, "Expected reservation object in response"
        
        reservation = data['reservation']
        assert reservation['name'] == payload['name'], "Name mismatch"
        assert reservation['email'] == payload['email'], "Email mismatch"
        assert reservation['guests'] == payload['guests'], "Guests mismatch"
        assert 'id' in reservation, "Expected UUID id in reservation"
        assert 'createdAt' in reservation, "Expected createdAt timestamp"
        
        print("✅ PASSED: Valid reservation created successfully")
        print(f"   Reference: {data['ref']}")
        return True, data['ref']
    except Exception as e:
        print(f"❌ FAILED: {str(e)}")
        return False, None

def test_create_reservation_missing_fields():
    """Test 3: POST /api/reservations with missing required fields"""
    print("\n" + "="*60)
    print("TEST 3: POST /api/reservations - Missing Fields")
    print("="*60)
    try:
        # Missing 'name' field
        payload = {
            "email": "test@email.com",
            "phone": "+1-555-0124",
            "guests": 2,
            "date": "2024-12-25",
            "time": "18:00"
        }
        
        print(f"Payload (missing 'name'): {json.dumps(payload, indent=2)}")
        response = requests.post(f"{BASE_URL}/reservations", json=payload, timeout=10)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        data = response.json()
        assert 'error' in data, "Expected error message in response"
        
        print("✅ PASSED: Validation correctly rejects missing fields")
        return True
    except Exception as e:
        print(f"❌ FAILED: {str(e)}")
        return False

def test_get_reservations():
    """Test 4: GET /api/reservations - List all reservations"""
    print("\n" + "="*60)
    print("TEST 4: GET /api/reservations - List Reservations")
    print("="*60)
    try:
        response = requests.get(f"{BASE_URL}/reservations", timeout=10)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert data.get('ok') == True, "Expected ok: true"
        assert 'reservations' in data, "Expected reservations array in response"
        assert isinstance(data['reservations'], list), "Expected reservations to be an array"
        
        if len(data['reservations']) > 0:
            print(f"   Found {len(data['reservations'])} reservation(s)")
            first = data['reservations'][0]
            print(f"   Latest reservation: {first.get('name')} - {first.get('ref')}")
        else:
            print("   No reservations found (empty list)")
        
        print("✅ PASSED: Reservations list endpoint working correctly")
        return True
    except Exception as e:
        print(f"❌ FAILED: {str(e)}")
        return False

def test_nonexistent_endpoint():
    """Test 5: GET /api/nonexistent - 404 handling"""
    print("\n" + "="*60)
    print("TEST 5: GET /api/nonexistent - 404 Handling")
    print("="*60)
    try:
        response = requests.get(f"{BASE_URL}/nonexistent", timeout=10)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        data = response.json()
        assert 'error' in data, "Expected error message in response"
        
        print("✅ PASSED: 404 handling working correctly")
        return True
    except Exception as e:
        print(f"❌ FAILED: {str(e)}")
        return False

def verify_mongodb_persistence():
    """Verify data is persisted to MongoDB"""
    print("\n" + "="*60)
    print("VERIFICATION: MongoDB Persistence Check")
    print("="*60)
    print("Note: This test verifies data persistence by checking if")
    print("      reservations created via POST are returned by GET")
    
    # Create a new reservation
    tomorrow = (datetime.now() + timedelta(days=2)).strftime("%Y-%m-%d")
    payload = {
        "name": "James Anderson",
        "email": "james.anderson@email.com",
        "phone": "+1-555-0199",
        "guests": 2,
        "date": tomorrow,
        "time": "20:00",
        "requests": "Gluten-free options needed"
    }
    
    try:
        # Create reservation
        create_response = requests.post(f"{BASE_URL}/reservations", json=payload, timeout=10)
        assert create_response.status_code == 200, "Failed to create test reservation"
        ref = create_response.json()['ref']
        print(f"Created test reservation: {ref}")
        
        # Retrieve all reservations
        get_response = requests.get(f"{BASE_URL}/reservations", timeout=10)
        assert get_response.status_code == 200, "Failed to retrieve reservations"
        
        reservations = get_response.json()['reservations']
        found = any(r['ref'] == ref for r in reservations)
        
        assert found, f"Reservation {ref} not found in GET response - persistence failed"
        print(f"✅ PASSED: Reservation {ref} found in database - persistence working")
        return True
    except Exception as e:
        print(f"❌ FAILED: {str(e)}")
        return False

def main():
    """Run all backend tests"""
    print("\n" + "="*70)
    print("BACKEND API TESTS - The Artisanal Hearth")
    print("="*70)
    print(f"Base URL: {BASE_URL}")
    print(f"Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    results = []
    
    # Run all tests
    results.append(("Health Check", test_health_check()))
    results.append(("Create Reservation (Valid)", test_create_reservation_valid()[0]))
    results.append(("Create Reservation (Invalid)", test_create_reservation_missing_fields()))
    results.append(("Get Reservations", test_get_reservations()))
    results.append(("404 Handling", test_nonexistent_endpoint()))
    results.append(("MongoDB Persistence", verify_mongodb_persistence()))
    
    # Summary
    print("\n" + "="*70)
    print("TEST SUMMARY")
    print("="*70)
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
    
    print(f"\nTotal: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 All tests passed successfully!")
        return 0
    else:
        print(f"\n⚠️  {total - passed} test(s) failed")
        return 1

if __name__ == "__main__":
    exit(main())
