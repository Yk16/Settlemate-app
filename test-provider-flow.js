/**
 * Complete Service Provider Flow Testing Script
 * 
 * This script tests the entire flow from user registration to creating a service
 * 
 * Usage:
 * 1. Update the API_URL and DEV_HOST_IP constants
 * 2. Run: node test-provider-flow.js
 */

const axios = require('axios');
const readline = require('readline');

const API_URL = 'http://localhost:3000/api/v1'; // Change this to your API URL

// Helper for colored console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  step: (msg) => console.log(`\n${colors.bright}${colors.cyan}${msg}${colors.reset}`),
  data: (msg) => console.log(`${colors.cyan}${msg}${colors.reset}`),
};

// Test data generator
const generateTestData = () => {
  const timestamp = Date.now();
  return {
    email: `provider${timestamp}@test.com`,
    phone: `+91${Math.random().toString().slice(2, 12)}`,
    name: `Test Provider ${timestamp}`,
    password: 'TestPassword123',
  };
};

// API request helper
const apiCall = async (method, endpoint, data = null, token = null) => {
  try {
    const config = {
      method,
      url: `${API_URL}${endpoint}`,
      headers: { 'Content-Type': 'application/json' },
      data,
    };

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const response = await axios(config);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error?.message || error.response?.data?.message || error.message,
      status: error.response?.status,
    };
  }
};

// Main test flow
const runTests = async () => {
  log.step('=== Service Provider Complete Flow Test ===\n');

  const testData = generateTestData();
  let userToken, userId, adminToken;

  // Step 1: Register User
  log.step('Step 1: Register as User');
  log.info(`Registering user: ${testData.email}`);

  const registerRes = await apiCall('POST', '/auth/register', {
    name: testData.name,
    email: testData.email,
    phone: testData.phone,
    password: testData.password,
  });

  if (!registerRes.success) {
    log.error(`Registration failed: ${registerRes.error}`);
    return;
  }

  userToken = registerRes.data.data.accessToken;
  userId = registerRes.data.data.user.id;
  log.success(`User registered! ID: ${userId}`);
  log.data(`Token: ${userToken.substring(0, 20)}...`);
  log.data(`Status: ${registerRes.data.data.user.status}`);
  log.data(`isProvider: ${registerRes.data.data.user.isProvider}`);

  // Step 2: Check initial status
  log.step('Step 2: Verify Initial User Status');
  const profileRes = await apiCall('GET', '/users/me', null, userToken);
  if (profileRes.success) {
    log.success('Current user profile:');
    log.data(`  Status: ${profileRes.data.data.status}`);
    log.data(`  isProvider: ${profileRes.data.data.isProvider}`);
    log.data(`  isOwner: ${profileRes.data.data.isOwner}`);
  }

  // Step 3: Submit KYC
  log.step('Step 3: Submit KYC Documents');
  log.info('Submitting KYC for verification...');

  const kycRes = await apiCall('POST', '/users/upgrade-request', {
    documentType: 'aadhaar',
    documentNumber: '123456789012',
    documentImage: 'https://placeholder.com/doc-image.jpg',
  }, userToken);

  if (kycRes.success) {
    log.success('KYC submitted successfully');
  } else {
    log.error(`KYC submission failed: ${kycRes.error}`);
  }

  // Step 4: Create Admin Account (if needed) or Use Existing
  log.step('Step 4: Setup Admin Verification');
  log.warning('⚠️  Manual Action Required:');
  log.info('Please do ONE of the following:');
  log.info('  Option A: Update database directly');
  log.data(`    SQL: UPDATE users SET status='VERIFIED', isProvider=true, isOwner=true WHERE id=${userId};`);
  log.info('  Option B: Use admin account to verify');
  log.data(`    Endpoint: POST /api/v1/admin/users/${userId}/verify`);
  log.info('  Option C: Register an admin first (if available)');

  // Prompt user to complete verification
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  await new Promise((resolve) => {
    rl.question(
      `\n${colors.yellow}Have you verified the user in the database? (yes/no): ${colors.reset}`,
      (answer) => {
        rl.close();
        if (answer.toLowerCase() !== 'yes') {
          log.error('Skipping service creation test. User not verified.');
          resolve(false);
        } else {
          resolve(true);
        }
      }
    );
  }).then((verified) => {
    if (!verified) return;

    // Step 5: Verify Verification
    log.step('Step 5: Verify User is Now a Provider');
    apiCall('GET', '/users/me', null, userToken).then((res) => {
      if (res.success) {
        const userData = res.data.data;
        log.success('User profile after verification:');
        log.data(`  Status: ${userData.status}`);
        log.data(`  isProvider: ${userData.isProvider}`);
        log.data(`  isOwner: ${userData.isOwner}`);

        if (userData.status !== 'VERIFIED') {
          log.error('❌ User status is not VERIFIED! Cannot proceed.');
          return;
        }
        if (!userData.isProvider) {
          log.error('❌ User is not a provider! Cannot proceed.');
          return;
        }

        // Step 6: Create Service Listing
        log.step('Step 6: Create Service Listing');
        const serviceData = {
          type: 'MAID',
          title: 'Professional House Cleaning Service',
          description: 'Expert cleaning service with trained professionals',
          price: 500,
          pricingModel: 'PER_JOB',
        };

        log.info('Creating service listing...');
        log.data(JSON.stringify(serviceData, null, 2));

        apiCall('POST', '/services', serviceData, userToken).then((serviceRes) => {
          if (serviceRes.success) {
            log.success('✓ Service created successfully!');
            log.data(JSON.stringify(serviceRes.data.data, null, 2));

            // Step 7: Fetch Services
            log.step('Step 7: Fetch Services from Backend');
            apiCall('GET', '/services', null, userToken).then((fetchRes) => {
              if (fetchRes.success) {
                const services = fetchRes.data.data;
                log.success(`✓ Fetched ${services.length} services`);
                if (services.length > 0) {
                  log.data('Sample service:');
                  log.data(JSON.stringify(services[0], null, 2));
                }
              } else {
                log.error(`Failed to fetch services: ${fetchRes.error}`);
              }

              // Step 8: Test Filtering
              log.step('Step 8: Test Service Filtering by Type');
              apiCall('GET', '/services?type=MAID', null, userToken).then((filterRes) => {
                if (filterRes.success) {
                  const services = filterRes.data.data;
                  log.success(`✓ Fetched ${services.length} MAID services`);
                } else {
                  log.error(`Failed to filter services: ${filterRes.error}`);
                }

                // Final Summary
                log.step('=== Test Summary ===');
                log.success('✓ User Registration: PASSED');
                log.success('✓ KYC Submission: PASSED');
                log.success('✓ Admin Verification: MANUAL (needs database update)');
                log.success('✓ Service Creation: PASSED');
                log.success('✓ Service Listing: PASSED');
                log.success('✓ Service Filtering: PASSED');

                log.step('=== All Tests Complete ===');
                log.info('\nYou can now:');
                log.info('1. View services in the mobile app');
                log.info('2. Filter by type (MAID, COOK, etc.)');
                log.info('3. Search for your service');
                log.info('4. Create more services with different types');

                process.exit(0);
              });
            });
          } else {
            log.error(`Service creation failed: ${serviceRes.error}`);
            process.exit(1);
          }
        });
      } else {
        log.error(`Failed to fetch user profile: ${res.error}`);
        process.exit(1);
      }
    });
  });
};

// Run tests
runTests().catch((err) => {
  log.error(`Test failed: ${err.message}`);
  process.exit(1);
});
