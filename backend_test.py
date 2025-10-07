#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
import uuid

class DigitalShieldAPITester:
    def __init__(self, base_url="https://securitysim-learn.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test_name": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    Details: {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json()
                    details = f"Status: {response.status_code}, Response keys: {list(response_data.keys()) if isinstance(response_data, dict) else 'Non-dict response'}"
                except:
                    details = f"Status: {response.status_code}, Response: {response.text[:100]}"
            else:
                details = f"Expected {expected_status}, got {response.status_code}. Response: {response.text[:200]}"
            
            self.log_test(name, success, details)
            
            return success, response.json() if success and response.text else {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        test_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        test_username = f"testuser_{uuid.uuid4().hex[:8]}"
        
        user_data = {
            "email": test_email,
            "username": test_username,
            "password": "TestPassword123!",
            "is_business_account": False
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if success and 'id' in response:
            self.user_id = response['id']
            return test_email, "TestPassword123!"
        return None, None

    def test_user_login(self, email, password):
        """Test user login and get token"""
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={"email": email, "password": password}
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            return True
        return False

    def test_user_profile(self):
        """Test getting user profile"""
        success, response = self.run_test(
            "Get User Profile",
            "GET",
            "user/profile",
            200
        )
        return success

    def test_dashboard_data(self):
        """Test dashboard data retrieval"""
        success, response = self.run_test(
            "Get Dashboard Data",
            "GET",
            "user/dashboard",
            200
        )
        
        if success:
            required_keys = ['user', 'stats', 'recent_activity', 'available_badges']
            missing_keys = [key for key in required_keys if key not in response]
            if missing_keys:
                self.log_test("Dashboard Data Structure", False, f"Missing keys: {missing_keys}")
            else:
                self.log_test("Dashboard Data Structure", True, "All required keys present")
        
        return success

    def test_modules_list(self):
        """Test modules listing"""
        success, response = self.run_test(
            "Get Modules List",
            "GET",
            "modules",
            200
        )
        
        if success and isinstance(response, list):
            module_count = len(response)
            expected_modules = ['phishing_drill', 'mfa_gauntlet', 'vishing_scenarios', 'smishing_detection', 'pharming_quiz', 'bec_awareness']
            found_modules = [module.get('id') for module in response if 'id' in module]
            
            self.log_test("Modules Count", module_count >= 6, f"Found {module_count} modules")
            
            for expected in expected_modules:
                found = expected in found_modules
                self.log_test(f"Module {expected} exists", found, f"Module ID: {expected}")
        
        return success

    def test_simulation_result_submission(self):
        """Test simulation result submission"""
        simulation_data = {
            "user_id": "test_user",  # Backend will use authenticated user
            "module_id": "phishing_drill",
            "action": "mark_safe",
            "is_correct": True,
            "points_earned": 15,
            "feedback": "Good job identifying the safe email!"
        }
        
        success, response = self.run_test(
            "Submit Simulation Result",
            "POST",
            "simulation/result",
            200,
            data=simulation_data
        )
        
        if success:
            required_keys = ['success', 'points_earned', 'total_points', 'level', 'feedback']
            missing_keys = [key for key in required_keys if key not in response]
            if missing_keys:
                self.log_test("Simulation Response Structure", False, f"Missing keys: {missing_keys}")
            else:
                self.log_test("Simulation Response Structure", True, "All required keys present")
        
        return success

    def test_threat_of_week(self):
        """Test threat of the week endpoint"""
        success, response = self.run_test(
            "Get Threat of Week",
            "GET",
            "threat-of-week",
            200
        )
        
        if success:
            required_keys = ['title', 'description', 'scenario_type', 'content', 'points']
            missing_keys = [key for key in required_keys if key not in response]
            if missing_keys:
                self.log_test("Threat of Week Structure", False, f"Missing keys: {missing_keys}")
            else:
                self.log_test("Threat of Week Structure", True, "All required keys present")
        
        return success

    def test_leaderboard(self):
        """Test leaderboard endpoint"""
        success, response = self.run_test(
            "Get Leaderboard",
            "GET",
            "leaderboard",
            200
        )
        
        if success and 'leaderboard' in response:
            leaderboard_count = len(response['leaderboard'])
            self.log_test("Leaderboard Data", True, f"Found {leaderboard_count} users in leaderboard")
        
        return success

    def test_authentication_middleware(self):
        """Test protected endpoints without token"""
        # Temporarily remove token
        temp_token = self.token
        self.token = None
        
        success, _ = self.run_test(
            "Protected Route Without Token",
            "GET",
            "user/profile",
            401  # Should return unauthorized
        )
        
        # Restore token
        self.token = temp_token
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Digital Shield Academy API Tests")
        print("=" * 60)
        
        # Test user registration and login flow
        email, password = self.test_user_registration()
        if not email:
            print("❌ Registration failed, stopping tests")
            return False
        
        if not self.test_user_login(email, password):
            print("❌ Login failed, stopping tests")
            return False
        
        # Test authenticated endpoints
        self.test_user_profile()
        self.test_dashboard_data()
        self.test_modules_list()
        self.test_simulation_result_submission()
        self.test_threat_of_week()
        self.test_leaderboard()
        
        # Test authentication middleware
        self.test_authentication_middleware()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        print(f"✅ Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        return self.tests_passed == self.tests_run

    def save_results(self, filename):
        """Save test results to JSON file"""
        results = {
            "test_summary": {
                "total_tests": self.tests_run,
                "passed_tests": self.tests_passed,
                "success_rate": (self.tests_passed/self.tests_run)*100 if self.tests_run > 0 else 0,
                "timestamp": datetime.now().isoformat()
            },
            "test_details": self.test_results
        }
        
        with open(filename, 'w') as f:
            json.dump(results, f, indent=2)
        
        print(f"📄 Test results saved to {filename}")

def main():
    tester = DigitalShieldAPITester()
    
    try:
        success = tester.run_all_tests()
        tester.save_results("/app/test_reports/backend_api_test_results.json")
        
        return 0 if success else 1
        
    except Exception as e:
        print(f"❌ Test execution failed: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())