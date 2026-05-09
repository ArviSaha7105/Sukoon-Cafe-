#!/usr/bin/env python3
"""
Backend API tests for Sukoon Cafe Billing endpoints
Tests all billing CRUD operations with admin authentication
"""

import requests
import json
import sys

# Configuration
BASE_URL = "https://dumdum-brew.preview.emergentagent.com/api"
ADMIN_KEY = "sukoon-admin-2025"

def test_1_post_bills_without_admin_key():
    """Test 1: POST /api/bills WITHOUT x-admin-key → 401"""
    print("\n" + "="*80)
    print("TEST 1: POST /api/bills WITHOUT x-admin-key → 401")
    print("="*80)
    
    try:
        url = f"{BASE_URL}/bills"
        payload = {
            "customer": {
                "name": "Aman Verma",
                "phone": "+91 99999 11111",
                "email": "aman@test.com",
                "table": "T-7"
            },
            "items": [
                {"id": 1, "qty": 2},
                {"id": 4, "qty": 1},
                {"id": 7, "qty": 1}
            ],
            "paymentMethod": "card"
        }
        
        response = requests.post(url, json=payload, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 401:
            print("✅ TEST 1 PASSED - Returns 401 without admin key")
            return True
        else:
            print(f"❌ TEST 1 FAILED - Expected 401, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ TEST 1 FAILED - Exception: {str(e)}")
        return False


def test_2_post_bills_with_admin_key():
    """Test 2: POST /api/bills WITH x-admin-key and valid data → 200"""
    print("\n" + "="*80)
    print("TEST 2: POST /api/bills WITH x-admin-key and valid data → 200")
    print("="*80)
    
    try:
        url = f"{BASE_URL}/bills"
        headers = {"x-admin-key": ADMIN_KEY}
        payload = {
            "customer": {
                "name": "Aman Verma",
                "phone": "+91 99999 11111",
                "email": "aman@test.com",
                "table": "T-7"
            },
            "items": [
                {"id": 1, "qty": 2},  # Gold-Dust Latte ₹349 x 2 = 698
                {"id": 4, "qty": 1},  # Saffron Croissant ₹280 x 1 = 280
                {"id": 7, "qty": 1}   # Truffle Mushroom Toast ₹540 x 1 = 540
            ],
            "paymentMethod": "card"
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code != 200:
            print(f"❌ TEST 2 FAILED - Expected 200, got {response.status_code}")
            return False, None
        
        data = response.json()
        
        # Verify response structure
        if not data.get("ok"):
            print("❌ TEST 2 FAILED - Missing 'ok' field")
            return False, None
        
        if not data.get("billNo"):
            print("❌ TEST 2 FAILED - Missing 'billNo' field")
            return False, None
        
        if not data["billNo"].startswith("SC"):
            print(f"❌ TEST 2 FAILED - billNo should start with 'SC', got {data['billNo']}")
            return False, None
        
        bill = data.get("bill")
        if not bill:
            print("❌ TEST 2 FAILED - Missing 'bill' object")
            return False, None
        
        # Verify calculations
        expected_subtotal = 349 * 2 + 280 + 540  # 1518
        expected_gst = round(1518 * 0.18 * 100) / 100  # 273.24
        expected_cgst = 136.62
        expected_sgst = 136.62
        expected_total = 1791.24
        
        print(f"\nCalculation Verification:")
        print(f"Subtotal: {bill.get('subtotal')} (expected: {expected_subtotal})")
        print(f"GST: {bill.get('gst')} (expected: {expected_gst})")
        print(f"CGST: {bill.get('cgst')} (expected: {expected_cgst})")
        print(f"SGST: {bill.get('sgst')} (expected: {expected_sgst})")
        print(f"Total: {bill.get('total')} (expected: {expected_total})")
        
        if bill.get("subtotal") != expected_subtotal:
            print(f"❌ TEST 2 FAILED - Subtotal mismatch")
            return False, None
        
        if bill.get("gst") != expected_gst:
            print(f"❌ TEST 2 FAILED - GST mismatch")
            return False, None
        
        # Allow small rounding differences for CGST/SGST
        cgst = bill.get("cgst", 0)
        sgst = bill.get("sgst", 0)
        
        if abs(cgst - expected_cgst) > 0.01:
            print(f"❌ TEST 2 FAILED - CGST mismatch")
            return False, None
        
        if abs(sgst - expected_sgst) > 0.01:
            print(f"❌ TEST 2 FAILED - SGST mismatch")
            return False, None
        
        # Verify CGST + SGST = GST
        if abs((cgst + sgst) - expected_gst) > 0.01:
            print(f"❌ TEST 2 FAILED - CGST + SGST does not equal GST")
            return False, None
        
        if bill.get("total") != expected_total:
            print(f"❌ TEST 2 FAILED - Total mismatch")
            return False, None
        
        # Verify items array
        items = bill.get("items", [])
        if len(items) != 3:
            print(f"❌ TEST 2 FAILED - Expected 3 items, got {len(items)}")
            return False, None
        
        # Verify each item has required fields
        for item in items:
            if not all(k in item for k in ["name", "price", "qty", "lineTotal"]):
                print(f"❌ TEST 2 FAILED - Item missing required fields: {item}")
                return False, None
        
        # Verify customer data
        customer = bill.get("customer", {})
        if customer.get("name") != "Aman Verma":
            print(f"❌ TEST 2 FAILED - Customer name mismatch")
            return False, None
        
        if customer.get("phone") != "+91 99999 11111":
            print(f"❌ TEST 2 FAILED - Customer phone mismatch")
            return False, None
        
        if customer.get("email") != "aman@test.com":
            print(f"❌ TEST 2 FAILED - Customer email mismatch")
            return False, None
        
        if customer.get("table") != "T-7":
            print(f"❌ TEST 2 FAILED - Customer table mismatch")
            return False, None
        
        # Verify status and payment method
        if bill.get("status") != "open":
            print(f"❌ TEST 2 FAILED - Expected status 'open', got {bill.get('status')}")
            return False, None
        
        if bill.get("paymentMethod") != "card":
            print(f"❌ TEST 2 FAILED - Expected paymentMethod 'card', got {bill.get('paymentMethod')}")
            return False, None
        
        # Capture bill ID for later tests
        bill_id = bill.get("id")
        if not bill_id:
            print("❌ TEST 2 FAILED - Missing bill.id")
            return False, None
        
        print(f"\n✅ TEST 2 PASSED - Bill created successfully")
        print(f"Bill ID: {bill_id}")
        print(f"Bill No: {data['billNo']}")
        
        return True, bill_id
        
    except Exception as e:
        print(f"❌ TEST 2 FAILED - Exception: {str(e)}")
        return False, None


def test_3_post_bills_empty_items():
    """Test 3: POST /api/bills with empty items array → 400"""
    print("\n" + "="*80)
    print("TEST 3: POST /api/bills with empty items array → 400")
    print("="*80)
    
    try:
        url = f"{BASE_URL}/bills"
        headers = {"x-admin-key": ADMIN_KEY}
        payload = {
            "customer": {
                "name": "Test User",
                "phone": "+91 88888 88888"
            },
            "items": [],
            "paymentMethod": "cash"
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 400:
            print("✅ TEST 3 PASSED - Returns 400 for empty items array")
            return True
        else:
            print(f"❌ TEST 3 FAILED - Expected 400, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ TEST 3 FAILED - Exception: {str(e)}")
        return False


def test_4_post_bills_missing_customer_name():
    """Test 4: POST /api/bills with missing customer.name → 400"""
    print("\n" + "="*80)
    print("TEST 4: POST /api/bills with missing customer.name → 400")
    print("="*80)
    
    try:
        url = f"{BASE_URL}/bills"
        headers = {"x-admin-key": ADMIN_KEY}
        payload = {
            "customer": {
                "phone": "+91 88888 88888"
            },
            "items": [{"id": 1, "qty": 1}],
            "paymentMethod": "cash"
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 400:
            print("✅ TEST 4 PASSED - Returns 400 for missing customer.name")
            return True
        else:
            print(f"❌ TEST 4 FAILED - Expected 400, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ TEST 4 FAILED - Exception: {str(e)}")
        return False


def test_5_post_bills_unknown_item_id():
    """Test 5: POST /api/bills with item id that doesn't exist → 400"""
    print("\n" + "="*80)
    print("TEST 5: POST /api/bills with unknown item id 999 → 400")
    print("="*80)
    
    try:
        url = f"{BASE_URL}/bills"
        headers = {"x-admin-key": ADMIN_KEY}
        payload = {
            "customer": {
                "name": "Test User",
                "phone": "+91 88888 88888"
            },
            "items": [{"id": 999, "qty": 1}],
            "paymentMethod": "cash"
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 400:
            data = response.json()
            error_msg = data.get("error", "")
            if "Unknown item id 999" in error_msg:
                print("✅ TEST 5 PASSED - Returns 400 with 'Unknown item id 999'")
                return True
            else:
                print(f"❌ TEST 5 FAILED - Expected error message 'Unknown item id 999', got '{error_msg}'")
                return False
        else:
            print(f"❌ TEST 5 FAILED - Expected 400, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ TEST 5 FAILED - Exception: {str(e)}")
        return False


def test_6_get_bills_without_admin_key():
    """Test 6: GET /api/bills WITHOUT x-admin-key → 401"""
    print("\n" + "="*80)
    print("TEST 6: GET /api/bills WITHOUT x-admin-key → 401")
    print("="*80)
    
    try:
        url = f"{BASE_URL}/bills"
        response = requests.get(url, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 401:
            print("✅ TEST 6 PASSED - Returns 401 without admin key")
            return True
        else:
            print(f"❌ TEST 6 FAILED - Expected 401, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ TEST 6 FAILED - Exception: {str(e)}")
        return False


def test_7_get_bills_with_admin_key(bill_id):
    """Test 7: GET /api/bills WITH x-admin-key → 200 with bills and stats"""
    print("\n" + "="*80)
    print("TEST 7: GET /api/bills WITH x-admin-key → 200 with bills and stats")
    print("="*80)
    
    try:
        url = f"{BASE_URL}/bills"
        headers = {"x-admin-key": ADMIN_KEY}
        response = requests.get(url, headers=headers, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text[:500]}...")  # Print first 500 chars
        
        if response.status_code != 200:
            print(f"❌ TEST 7 FAILED - Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        
        if not data.get("ok"):
            print("❌ TEST 7 FAILED - Missing 'ok' field")
            return False
        
        bills = data.get("bills")
        if not isinstance(bills, list):
            print("❌ TEST 7 FAILED - 'bills' should be an array")
            return False
        
        stats = data.get("stats")
        if not isinstance(stats, dict):
            print("❌ TEST 7 FAILED - 'stats' should be an object")
            return False
        
        # Verify stats fields are numeric
        required_stats = ["total", "today", "revenueToday", "revenueAll"]
        for field in required_stats:
            if field not in stats:
                print(f"❌ TEST 7 FAILED - Missing stats.{field}")
                return False
            if not isinstance(stats[field], (int, float)):
                print(f"❌ TEST 7 FAILED - stats.{field} should be numeric, got {type(stats[field])}")
                return False
        
        print(f"\nStats: {stats}")
        
        # Verify the bill from test 2 is present
        if bill_id:
            found = False
            for bill in bills:
                if bill.get("id") == bill_id:
                    found = True
                    print(f"\n✅ Found bill from test 2: {bill_id}")
                    break
            
            if not found:
                print(f"❌ TEST 7 FAILED - Bill from test 2 not found in list")
                return False
        
        print(f"\n✅ TEST 7 PASSED - GET /api/bills returns bills array and stats")
        return True
        
    except Exception as e:
        print(f"❌ TEST 7 FAILED - Exception: {str(e)}")
        return False


def test_8_patch_bill_status_paid(bill_id):
    """Test 8: PATCH /api/bills/{id} with status: 'paid' → 200"""
    print("\n" + "="*80)
    print("TEST 8: PATCH /api/bills/{id} with status: 'paid' → 200")
    print("="*80)
    
    if not bill_id:
        print("❌ TEST 8 SKIPPED - No bill_id from test 2")
        return False
    
    try:
        url = f"{BASE_URL}/bills/{bill_id}"
        headers = {"x-admin-key": ADMIN_KEY}
        payload = {"status": "paid"}
        
        response = requests.patch(url, json=payload, headers=headers, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code != 200:
            print(f"❌ TEST 8 FAILED - Expected 200, got {response.status_code}")
            return False
        
        # Verify the status was updated by fetching the bill
        get_url = f"{BASE_URL}/bills"
        get_response = requests.get(get_url, headers=headers, timeout=10)
        
        if get_response.status_code == 200:
            data = get_response.json()
            bills = data.get("bills", [])
            
            for bill in bills:
                if bill.get("id") == bill_id:
                    if bill.get("status") == "paid":
                        print(f"✅ TEST 8 PASSED - Bill status updated to 'paid'")
                        return True
                    else:
                        print(f"❌ TEST 8 FAILED - Status not updated, got {bill.get('status')}")
                        return False
            
            print(f"❌ TEST 8 FAILED - Bill not found in GET response")
            return False
        else:
            print(f"❌ TEST 8 FAILED - Could not verify status update")
            return False
            
    except Exception as e:
        print(f"❌ TEST 8 FAILED - Exception: {str(e)}")
        return False


def test_9_patch_bill_invalid_status(bill_id):
    """Test 9: PATCH /api/bills/{id} with invalid status → 400"""
    print("\n" + "="*80)
    print("TEST 9: PATCH /api/bills/{id} with invalid status 'foo' → 400")
    print("="*80)
    
    if not bill_id:
        print("❌ TEST 9 SKIPPED - No bill_id from test 2")
        return False
    
    try:
        url = f"{BASE_URL}/bills/{bill_id}"
        headers = {"x-admin-key": ADMIN_KEY}
        payload = {"status": "foo"}
        
        response = requests.patch(url, json=payload, headers=headers, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 400:
            print("✅ TEST 9 PASSED - Returns 400 for invalid status")
            return True
        else:
            print(f"❌ TEST 9 FAILED - Expected 400, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ TEST 9 FAILED - Exception: {str(e)}")
        return False


def test_10_patch_bill_nonexistent():
    """Test 10: PATCH /api/bills/nonexistent → 404"""
    print("\n" + "="*80)
    print("TEST 10: PATCH /api/bills/nonexistent → 404")
    print("="*80)
    
    try:
        url = f"{BASE_URL}/bills/nonexistent-id-12345"
        headers = {"x-admin-key": ADMIN_KEY}
        payload = {"status": "paid"}
        
        response = requests.patch(url, json=payload, headers=headers, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 404:
            print("✅ TEST 10 PASSED - Returns 404 for nonexistent bill")
            return True
        else:
            print(f"❌ TEST 10 FAILED - Expected 404, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ TEST 10 FAILED - Exception: {str(e)}")
        return False


def test_11_delete_bill(bill_id):
    """Test 11: DELETE /api/bills/{id} → 200, then verify it's gone"""
    print("\n" + "="*80)
    print("TEST 11: DELETE /api/bills/{id} → 200")
    print("="*80)
    
    if not bill_id:
        print("❌ TEST 11 SKIPPED - No bill_id from test 2")
        return False
    
    try:
        url = f"{BASE_URL}/bills/{bill_id}"
        headers = {"x-admin-key": ADMIN_KEY}
        
        response = requests.delete(url, headers=headers, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code != 200:
            print(f"❌ TEST 11 FAILED - Expected 200, got {response.status_code}")
            return False
        
        # Verify the bill is no longer in the list
        get_url = f"{BASE_URL}/bills"
        get_response = requests.get(get_url, headers=headers, timeout=10)
        
        if get_response.status_code == 200:
            data = get_response.json()
            bills = data.get("bills", [])
            
            for bill in bills:
                if bill.get("id") == bill_id:
                    print(f"❌ TEST 11 FAILED - Bill still exists after deletion")
                    return False
            
            print(f"✅ TEST 11 PASSED - Bill deleted successfully and no longer in list")
            return True
        else:
            print(f"❌ TEST 11 FAILED - Could not verify deletion")
            return False
            
    except Exception as e:
        print(f"❌ TEST 11 FAILED - Exception: {str(e)}")
        return False


def test_12_delete_bill_without_admin_key():
    """Test 12: DELETE /api/bills/{id} without admin key → 401"""
    print("\n" + "="*80)
    print("TEST 12: DELETE /api/bills/{id} without admin key → 401")
    print("="*80)
    
    try:
        # Create a bill first to have a valid ID
        url = f"{BASE_URL}/bills"
        headers = {"x-admin-key": ADMIN_KEY}
        payload = {
            "customer": {
                "name": "Delete Test",
                "phone": "+91 77777 77777"
            },
            "items": [{"id": 1, "qty": 1}],
            "paymentMethod": "cash"
        }
        
        create_response = requests.post(url, json=payload, headers=headers, timeout=10)
        
        if create_response.status_code != 200:
            print(f"❌ TEST 12 FAILED - Could not create test bill")
            return False
        
        bill_id = create_response.json().get("bill", {}).get("id")
        
        if not bill_id:
            print(f"❌ TEST 12 FAILED - Could not get bill ID")
            return False
        
        # Try to delete without admin key
        delete_url = f"{BASE_URL}/bills/{bill_id}"
        delete_response = requests.delete(delete_url, timeout=10)
        
        print(f"Status Code: {delete_response.status_code}")
        print(f"Response: {delete_response.text}")
        
        if delete_response.status_code == 401:
            print("✅ TEST 12 PASSED - Returns 401 when deleting without admin key")
            
            # Clean up: delete the test bill with admin key
            requests.delete(delete_url, headers=headers, timeout=10)
            
            return True
        else:
            print(f"❌ TEST 12 FAILED - Expected 401, got {delete_response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ TEST 12 FAILED - Exception: {str(e)}")
        return False


def main():
    """Run all billing endpoint tests"""
    print("\n" + "="*80)
    print("SUKOON CAFE BILLING API TESTS")
    print("="*80)
    print(f"Base URL: {BASE_URL}")
    print(f"Admin Key: {ADMIN_KEY}")
    
    results = []
    bill_id = None
    
    # Test 1: POST without admin key
    results.append(("Test 1: POST /api/bills without admin key", test_1_post_bills_without_admin_key()))
    
    # Test 2: POST with admin key and valid data
    test_2_result, bill_id = test_2_post_bills_with_admin_key()
    results.append(("Test 2: POST /api/bills with admin key", test_2_result))
    
    # Test 3: POST with empty items
    results.append(("Test 3: POST /api/bills with empty items", test_3_post_bills_empty_items()))
    
    # Test 4: POST with missing customer name
    results.append(("Test 4: POST /api/bills missing customer.name", test_4_post_bills_missing_customer_name()))
    
    # Test 5: POST with unknown item ID
    results.append(("Test 5: POST /api/bills with unknown item id", test_5_post_bills_unknown_item_id()))
    
    # Test 6: GET without admin key
    results.append(("Test 6: GET /api/bills without admin key", test_6_get_bills_without_admin_key()))
    
    # Test 7: GET with admin key
    results.append(("Test 7: GET /api/bills with admin key", test_7_get_bills_with_admin_key(bill_id)))
    
    # Test 8: PATCH status to paid
    results.append(("Test 8: PATCH /api/bills/{id} status to paid", test_8_patch_bill_status_paid(bill_id)))
    
    # Test 9: PATCH with invalid status
    results.append(("Test 9: PATCH /api/bills/{id} invalid status", test_9_patch_bill_invalid_status(bill_id)))
    
    # Test 10: PATCH nonexistent bill
    results.append(("Test 10: PATCH /api/bills/nonexistent", test_10_patch_bill_nonexistent()))
    
    # Test 11: DELETE bill
    results.append(("Test 11: DELETE /api/bills/{id}", test_11_delete_bill(bill_id)))
    
    # Test 12: DELETE without admin key
    results.append(("Test 12: DELETE /api/bills without admin key", test_12_delete_bill_without_admin_key()))
    
    # Summary
    print("\n" + "="*80)
    print("TEST SUMMARY")
    print("="*80)
    
    passed = 0
    failed = 0
    
    for test_name, result in results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{status} - {test_name}")
        if result:
            passed += 1
        else:
            failed += 1
    
    print("\n" + "="*80)
    print(f"Total: {len(results)} tests")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")
    print("="*80)
    
    return failed == 0


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
