#!/usr/bin/env python3
"""
Backend API Test Suite for Sukoon Cafe
Tests admin authentication and reservations CRUD endpoints
"""

import requests
import json
from datetime import datetime, timedelta

# Load base URL from environment
BASE_URL = "https://dumdum-brew.preview.emergentagent.com/api"
ADMIN_KEY = "sukoon-admin-2025"

def print_test(name, passed, details=""):
    status = "✅ PASSED" if passed else "❌ FAILED"
    print(f"\n{status}: {name}")
    if details:
        print(f"  Details: {details}")

def test_health_check():
    """Test 14: GET / health check"""
    try:
        response = requests.get(f"{BASE_URL.replace('/api', '/api')}", timeout=10)
        data = response.json()
        passed = (
            response.status_code == 200 and
            data.get("ok") == True and
            data.get("app") == "Sukoon Cafe" and
            data.get("version") == "1.0"
        )
        print_test(
            "Health check endpoint (GET /api)",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("Health check endpoint", False, f"Exception: {str(e)}")
        return False

def test_admin_login_success():
    """Test 1: POST /api/admin/login with correct password"""
    try:
        response = requests.post(
            f"{BASE_URL}/admin/login",
            json={"password": ADMIN_KEY},
            timeout=10
        )
        data = response.json()
        passed = (
            response.status_code == 200 and
            data.get("ok") == True and
            data.get("key") == ADMIN_KEY
        )
        print_test(
            "Admin login with correct password",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("Admin login with correct password", False, f"Exception: {str(e)}")
        return False

def test_admin_login_failure():
    """Test 2: POST /api/admin/login with wrong password"""
    try:
        response = requests.post(
            f"{BASE_URL}/admin/login",
            json={"password": "wrong-password"},
            timeout=10
        )
        data = response.json()
        passed = (
            response.status_code == 401 and
            data.get("error") == "Invalid password"
        )
        print_test(
            "Admin login with wrong password",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("Admin login with wrong password", False, f"Exception: {str(e)}")
        return False

def test_create_reservations():
    """Test 3: POST /api/reservations (public) - create 2 reservations"""
    reservation_ids = []
    try:
        # Create first reservation
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        reservation1 = {
            "name": "Aisha Khan",
            "email": "aisha.khan@example.com",
            "phone": "+92-300-1234567",
            "guests": 4,
            "date": tomorrow,
            "time": "19:00",
            "requests": "Window seat preferred"
        }
        response1 = requests.post(f"{BASE_URL}/reservations", json=reservation1, timeout=10)
        data1 = response1.json()
        
        # Create second reservation
        day_after = (datetime.now() + timedelta(days=2)).strftime("%Y-%m-%d")
        reservation2 = {
            "name": "Bilal Ahmed",
            "email": "bilal.ahmed@example.com",
            "phone": "+92-321-9876543",
            "guests": 2,
            "date": day_after,
            "time": "20:30",
            "requests": "Celebrating anniversary"
        }
        response2 = requests.post(f"{BASE_URL}/reservations", json=reservation2, timeout=10)
        data2 = response2.json()
        
        passed = (
            response1.status_code == 200 and
            response2.status_code == 200 and
            data1.get("ok") == True and
            data2.get("ok") == True and
            "ref" in data1 and data1["ref"].startswith("AH-") and
            "ref" in data2 and data2["ref"].startswith("AH-") and
            "reservation" in data1 and "id" in data1["reservation"] and
            "reservation" in data2 and "id" in data2["reservation"]
        )
        
        if passed:
            reservation_ids.append(data1["reservation"]["id"])
            reservation_ids.append(data2["reservation"]["id"])
        
        print_test(
            "Create 2 public reservations",
            passed,
            f"Reservation 1: {data1.get('ref')}, Reservation 2: {data2.get('ref')}"
        )
        return passed, reservation_ids
    except Exception as e:
        print_test("Create 2 public reservations", False, f"Exception: {str(e)}")
        return False, []

def test_get_reservations_unauthorized():
    """Test 4: GET /api/reservations without x-admin-key"""
    try:
        response = requests.get(f"{BASE_URL}/reservations", timeout=10)
        data = response.json()
        passed = (
            response.status_code == 401 and
            data.get("error") == "Unauthorized"
        )
        print_test(
            "GET reservations without admin key",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("GET reservations without admin key", False, f"Exception: {str(e)}")
        return False

def test_get_reservations_authorized():
    """Test 5: GET /api/reservations with x-admin-key"""
    try:
        headers = {"x-admin-key": ADMIN_KEY}
        response = requests.get(f"{BASE_URL}/reservations", headers=headers, timeout=10)
        data = response.json()
        
        # Check response structure
        has_stats = "stats" in data
        stats_valid = False
        if has_stats:
            stats = data["stats"]
            stats_valid = (
                isinstance(stats.get("total"), int) and
                isinstance(stats.get("today"), int) and
                isinstance(stats.get("upcoming"), int) and
                isinstance(stats.get("guests"), int)
            )
        
        passed = (
            response.status_code == 200 and
            data.get("ok") == True and
            "reservations" in data and
            isinstance(data["reservations"], list) and
            has_stats and
            stats_valid
        )
        print_test(
            "GET reservations with admin key (verify stats)",
            passed,
            f"Status: {response.status_code}, Reservations count: {len(data.get('reservations', []))}, Stats: {data.get('stats')}"
        )
        return passed, data.get("reservations", [])
    except Exception as e:
        print_test("GET reservations with admin key", False, f"Exception: {str(e)}")
        return False, []

def test_patch_reservation_valid(reservation_id):
    """Test 6: PATCH /api/reservations/{id} with valid status"""
    try:
        headers = {"x-admin-key": ADMIN_KEY}
        response = requests.patch(
            f"{BASE_URL}/reservations/{reservation_id}",
            headers=headers,
            json={"status": "seated"},
            timeout=10
        )
        data = response.json()
        passed = (
            response.status_code == 200 and
            data.get("ok") == True
        )
        print_test(
            "PATCH reservation with valid status",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("PATCH reservation with valid status", False, f"Exception: {str(e)}")
        return False

def test_patch_reservation_invalid_status(reservation_id):
    """Test 7: PATCH /api/reservations/{id} with invalid status"""
    try:
        headers = {"x-admin-key": ADMIN_KEY}
        response = requests.patch(
            f"{BASE_URL}/reservations/{reservation_id}",
            headers=headers,
            json={"status": "foo"},
            timeout=10
        )
        data = response.json()
        passed = (
            response.status_code == 400 and
            "error" in data
        )
        print_test(
            "PATCH reservation with invalid status",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("PATCH reservation with invalid status", False, f"Exception: {str(e)}")
        return False

def test_patch_reservation_not_found():
    """Test 8: PATCH /api/reservations/nonexistent-id"""
    try:
        headers = {"x-admin-key": ADMIN_KEY}
        response = requests.patch(
            f"{BASE_URL}/reservations/nonexistent-id-12345",
            headers=headers,
            json={"status": "seated"},
            timeout=10
        )
        data = response.json()
        passed = (
            response.status_code == 404 and
            "error" in data
        )
        print_test(
            "PATCH nonexistent reservation",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("PATCH nonexistent reservation", False, f"Exception: {str(e)}")
        return False

def test_patch_reservation_unauthorized(reservation_id):
    """Test 9: PATCH /api/reservations/{id} without admin key"""
    try:
        response = requests.patch(
            f"{BASE_URL}/reservations/{reservation_id}",
            json={"status": "seated"},
            timeout=10
        )
        data = response.json()
        passed = (
            response.status_code == 401 and
            data.get("error") == "Unauthorized"
        )
        print_test(
            "PATCH reservation without admin key",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("PATCH reservation without admin key", False, f"Exception: {str(e)}")
        return False

def test_delete_reservation_valid(reservation_id):
    """Test 10: DELETE /api/reservations/{id} with admin key"""
    try:
        headers = {"x-admin-key": ADMIN_KEY}
        response = requests.delete(
            f"{BASE_URL}/reservations/{reservation_id}",
            headers=headers,
            timeout=10
        )
        data = response.json()
        passed = (
            response.status_code == 200 and
            data.get("ok") == True
        )
        print_test(
            "DELETE reservation with admin key",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("DELETE reservation with admin key", False, f"Exception: {str(e)}")
        return False

def test_delete_reservation_unauthorized(reservation_id):
    """Test 11: DELETE /api/reservations/{id} without admin key"""
    try:
        response = requests.delete(
            f"{BASE_URL}/reservations/{reservation_id}",
            timeout=10
        )
        data = response.json()
        passed = (
            response.status_code == 401 and
            data.get("error") == "Unauthorized"
        )
        print_test(
            "DELETE reservation without admin key",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("DELETE reservation without admin key", False, f"Exception: {str(e)}")
        return False

def test_delete_reservation_not_found():
    """Test 12: DELETE /api/reservations/nonexistent-id"""
    try:
        headers = {"x-admin-key": ADMIN_KEY}
        response = requests.delete(
            f"{BASE_URL}/reservations/nonexistent-id-99999",
            headers=headers,
            timeout=10
        )
        data = response.json()
        passed = (
            response.status_code == 404 and
            "error" in data
        )
        print_test(
            "DELETE nonexistent reservation",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("DELETE nonexistent reservation", False, f"Exception: {str(e)}")
        return False

def test_create_reservation_validation():
    """Test 13: POST /api/reservations with missing fields"""
    try:
        response = requests.post(
            f"{BASE_URL}/reservations",
            json={"name": "Test User"},  # Missing required fields
            timeout=10
        )
        data = response.json()
        passed = (
            response.status_code == 400 and
            data.get("error") == "Missing required fields"
        )
        print_test(
            "POST reservation with missing fields",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("POST reservation with missing fields", False, f"Exception: {str(e)}")
        return False

def main():
    print("=" * 80)
    print("SUKOON CAFE API - BACKEND TEST SUITE")
    print("Testing Admin Auth + Reservations CRUD")
    print("=" * 80)
    
    results = []
    
    # Test 14: Health check
    results.append(test_health_check())
    
    # Test 1: Admin login success
    results.append(test_admin_login_success())
    
    # Test 2: Admin login failure
    results.append(test_admin_login_failure())
    
    # Test 3: Create 2 reservations (public)
    create_passed, reservation_ids = test_create_reservations()
    results.append(create_passed)
    
    # Test 4: GET reservations unauthorized
    results.append(test_get_reservations_unauthorized())
    
    # Test 5: GET reservations authorized with stats
    get_passed, reservations = test_get_reservations_authorized()
    results.append(get_passed)
    
    # Get a reservation ID for further tests
    test_id = None
    if reservation_ids:
        test_id = reservation_ids[0]
    elif reservations:
        test_id = reservations[0].get("id")
    
    if test_id:
        # Test 9: PATCH unauthorized (test before authorized to keep reservation intact)
        results.append(test_patch_reservation_unauthorized(test_id))
        
        # Test 6: PATCH with valid status
        results.append(test_patch_reservation_valid(test_id))
        
        # Test 7: PATCH with invalid status
        results.append(test_patch_reservation_invalid_status(test_id))
        
        # Test 11: DELETE unauthorized
        results.append(test_delete_reservation_unauthorized(test_id))
        
        # Test 10: DELETE with admin key
        results.append(test_delete_reservation_valid(test_id))
    else:
        print("\n⚠️  WARNING: No reservation ID available for PATCH/DELETE tests")
        results.extend([False, False, False, False, False])
    
    # Test 8: PATCH nonexistent
    results.append(test_patch_reservation_not_found())
    
    # Test 12: DELETE nonexistent
    results.append(test_delete_reservation_not_found())
    
    # Test 13: Validation
    results.append(test_create_reservation_validation())
    
    # Summary
    print("\n" + "=" * 80)
    print("TEST SUMMARY")
    print("=" * 80)
    passed = sum(results)
    total = len(results)
    print(f"Passed: {passed}/{total}")
    print(f"Failed: {total - passed}/{total}")
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED!")
        return 0
    else:
        print(f"\n⚠️  {total - passed} TEST(S) FAILED")
        return 1

if __name__ == "__main__":
    exit(main())
