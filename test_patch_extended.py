#!/usr/bin/env python3
"""
Regression Test for Extended PATCH Support - Sukoon Cafe API
Tests that PATCH /api/reservations/{id} now supports updating all fields, not just status
"""

import requests
import json
from datetime import datetime, timedelta

BASE_URL = "https://dumdum-brew.preview.emergentagent.com/api"
ADMIN_KEY = "sukoon-admin-2025"

def print_test(name, passed, details=""):
    status = "✅ PASSED" if passed else "❌ FAILED"
    print(f"\n{status}: {name}")
    if details:
        print(f"  Details: {details}")

def test_1_admin_login():
    """Test 1: POST /api/admin/login with correct password"""
    try:
        response = requests.post(
            f"{BASE_URL}/admin/login",
            json={"password": ADMIN_KEY},
            timeout=10
        )
        data = response.json()
        passed = response.status_code == 200 and data.get("ok") == True
        print_test(
            "Test 1: Admin login",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("Test 1: Admin login", False, f"Exception: {str(e)}")
        return False

def test_2_create_reservation():
    """Test 2: POST /api/reservations - create a test reservation"""
    try:
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        reservation = {
            "name": "Fatima Malik",
            "email": "fatima.malik@example.com",
            "phone": "+92 333 1234567",
            "guests": 4,
            "date": tomorrow,
            "time": "07:00 PM",
            "requests": "Quiet corner please"
        }
        response = requests.post(f"{BASE_URL}/reservations", json=reservation, timeout=10)
        data = response.json()
        
        passed = (
            response.status_code == 200 and
            data.get("ok") == True and
            "ref" in data and
            "reservation" in data and
            "id" in data["reservation"]
        )
        
        reservation_id = data["reservation"]["id"] if passed else None
        ref = data.get("ref", "")
        
        print_test(
            "Test 2: Create reservation",
            passed,
            f"Status: {response.status_code}, Ref: {ref}, ID: {reservation_id}"
        )
        return passed, reservation_id, ref
    except Exception as e:
        print_test("Test 2: Create reservation", False, f"Exception: {str(e)}")
        return False, None, None

def test_3_patch_multiple_fields(reservation_id):
    """Test 3: PATCH /api/reservations/{id} with multiple fields"""
    try:
        headers = {"x-admin-key": ADMIN_KEY}
        update_data = {
            "name": "Updated Name",
            "phone": "+91 99999 88888",
            "guests": 6,
            "date": "2026-12-25",
            "time": "08:00 PM",
            "requests": "Window seat",
            "status": "seated"
        }
        response = requests.patch(
            f"{BASE_URL}/reservations/{reservation_id}",
            headers=headers,
            json=update_data,
            timeout=10
        )
        data = response.json()
        passed = response.status_code == 200 and data.get("ok") == True
        print_test(
            "Test 3: PATCH with multiple fields",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed, update_data
    except Exception as e:
        print_test("Test 3: PATCH with multiple fields", False, f"Exception: {str(e)}")
        return False, None

def test_4_verify_persistence(reservation_id, expected_data):
    """Test 4: GET /api/reservations and verify all updated fields persisted"""
    try:
        headers = {"x-admin-key": ADMIN_KEY}
        response = requests.get(f"{BASE_URL}/reservations", headers=headers, timeout=10)
        data = response.json()
        
        if response.status_code != 200 or not data.get("ok"):
            print_test("Test 4: Verify persistence", False, f"Failed to GET reservations: {data}")
            return False
        
        # Find the reservation by ID
        reservations = data.get("reservations", [])
        reservation = None
        for r in reservations:
            if r.get("id") == reservation_id:
                reservation = r
                break
        
        if not reservation:
            print_test("Test 4: Verify persistence", False, f"Reservation {reservation_id} not found")
            return False
        
        # Verify all fields match
        fields_match = (
            reservation.get("name") == expected_data["name"] and
            reservation.get("phone") == expected_data["phone"] and
            reservation.get("guests") == expected_data["guests"] and
            reservation.get("date") == expected_data["date"] and
            reservation.get("time") == expected_data["time"] and
            reservation.get("requests") == expected_data["requests"] and
            reservation.get("status") == expected_data["status"]
        )
        
        details = f"Retrieved: name={reservation.get('name')}, phone={reservation.get('phone')}, guests={reservation.get('guests')}, date={reservation.get('date')}, time={reservation.get('time')}, requests={reservation.get('requests')}, status={reservation.get('status')}"
        
        print_test(
            "Test 4: Verify all fields persisted",
            fields_match,
            details
        )
        return fields_match
    except Exception as e:
        print_test("Test 4: Verify persistence", False, f"Exception: {str(e)}")
        return False

def test_5_patch_empty_body(reservation_id):
    """Test 5: PATCH /api/reservations/{id} with empty body → 400"""
    try:
        headers = {"x-admin-key": ADMIN_KEY}
        response = requests.patch(
            f"{BASE_URL}/reservations/{reservation_id}",
            headers=headers,
            json={},
            timeout=10
        )
        data = response.json()
        passed = (
            response.status_code == 400 and
            data.get("error") == "No valid fields to update"
        )
        print_test(
            "Test 5: PATCH with empty body",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("Test 5: PATCH with empty body", False, f"Exception: {str(e)}")
        return False

def test_6_patch_invalid_status(reservation_id):
    """Test 6: PATCH /api/reservations/{id} with invalid status → 400"""
    try:
        headers = {"x-admin-key": ADMIN_KEY}
        response = requests.patch(
            f"{BASE_URL}/reservations/{reservation_id}",
            headers=headers,
            json={"status": "foobar"},
            timeout=10
        )
        data = response.json()
        passed = (
            response.status_code == 400 and
            data.get("error") == "Invalid status"
        )
        print_test(
            "Test 6: PATCH with invalid status",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("Test 6: PATCH with invalid status", False, f"Exception: {str(e)}")
        return False

def test_7_patch_status_only(reservation_id):
    """Test 7: PATCH /api/reservations/{id} with status-only update"""
    try:
        headers = {"x-admin-key": ADMIN_KEY}
        response = requests.patch(
            f"{BASE_URL}/reservations/{reservation_id}",
            headers=headers,
            json={"status": "completed"},
            timeout=10
        )
        data = response.json()
        passed = response.status_code == 200 and data.get("ok") == True
        print_test(
            "Test 7: PATCH with status-only (still works)",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("Test 7: PATCH with status-only", False, f"Exception: {str(e)}")
        return False

def test_8_patch_unauthorized(reservation_id):
    """Test 8: PATCH /api/reservations/{id} without admin key → 401"""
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
            "Test 8: PATCH without admin key",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("Test 8: PATCH without admin key", False, f"Exception: {str(e)}")
        return False

def test_9_delete_and_verify(reservation_id):
    """Test 9: DELETE /api/reservations/{id} and verify removal"""
    try:
        headers = {"x-admin-key": ADMIN_KEY}
        
        # Delete the reservation
        delete_response = requests.delete(
            f"{BASE_URL}/reservations/{reservation_id}",
            headers=headers,
            timeout=10
        )
        delete_data = delete_response.json()
        
        if delete_response.status_code != 200 or not delete_data.get("ok"):
            print_test("Test 9: DELETE and verify", False, f"DELETE failed: {delete_data}")
            return False
        
        # Verify it's removed by GET
        get_response = requests.get(f"{BASE_URL}/reservations", headers=headers, timeout=10)
        get_data = get_response.json()
        
        if get_response.status_code != 200:
            print_test("Test 9: DELETE and verify", False, f"GET after DELETE failed: {get_data}")
            return False
        
        # Check that the reservation is not in the list
        reservations = get_data.get("reservations", [])
        found = any(r.get("id") == reservation_id for r in reservations)
        
        passed = not found
        print_test(
            "Test 9: DELETE and verify removal",
            passed,
            f"DELETE status: {delete_response.status_code}, Reservation still exists: {found}"
        )
        return passed
    except Exception as e:
        print_test("Test 9: DELETE and verify", False, f"Exception: {str(e)}")
        return False

def main():
    print("=" * 80)
    print("SUKOON CAFE API - EXTENDED PATCH SUPPORT REGRESSION TEST")
    print("Testing that PATCH now supports updating all reservation fields")
    print("=" * 80)
    
    results = []
    
    # Test 1: Admin login
    results.append(test_1_admin_login())
    
    # Test 2: Create reservation
    create_passed, reservation_id, ref = test_2_create_reservation()
    results.append(create_passed)
    
    if not reservation_id:
        print("\n❌ CRITICAL: Cannot continue without reservation ID")
        print("=" * 80)
        print(f"FAILED: 1/{len(results)} tests passed")
        return 1
    
    # Test 3: PATCH with multiple fields
    patch_passed, update_data = test_3_patch_multiple_fields(reservation_id)
    results.append(patch_passed)
    
    # Test 4: Verify persistence
    if update_data:
        results.append(test_4_verify_persistence(reservation_id, update_data))
    else:
        results.append(False)
    
    # Test 5: PATCH with empty body
    results.append(test_5_patch_empty_body(reservation_id))
    
    # Test 6: PATCH with invalid status
    results.append(test_6_patch_invalid_status(reservation_id))
    
    # Test 7: PATCH with status-only
    results.append(test_7_patch_status_only(reservation_id))
    
    # Test 8: PATCH without admin key
    results.append(test_8_patch_unauthorized(reservation_id))
    
    # Test 9: DELETE and verify
    results.append(test_9_delete_and_verify(reservation_id))
    
    # Summary
    print("\n" + "=" * 80)
    print("TEST SUMMARY")
    print("=" * 80)
    passed = sum(results)
    total = len(results)
    print(f"Passed: {passed}/{total}")
    print(f"Failed: {total - passed}/{total}")
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED - Extended PATCH support working correctly!")
        return 0
    else:
        print(f"\n⚠️  {total - passed} TEST(S) FAILED")
        return 1

if __name__ == "__main__":
    exit(main())
