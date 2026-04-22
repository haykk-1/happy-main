# PetStore API - Postman Collection

Comprehensive API automation tests for PetStore API using Postman Collection.

## Overview

This Postman collection covers automated testing for the PetStore API endpoints:

1. **POST /pet** - Create a new pet
2. **GET /pet/{petId}** - Retrieve pet details by ID

## Collection Files

- **Collection File**: `PetStore_API_Collection.postman_collection.json`
- **Environment File**: `PetStore_API_Environment.postman_environment.json`
- **API Base URL**: `https://petstore.swagger.io/v2` (configurable via environment variable `{{baseUrl}}`)

## Test Coverage

### POST /pet - Create Pet (14 Test Scenarios)

#### Valid Scenarios:
1. ✅ **Full Data** - Creates pet with all required and optional fields
2. ✅ **Minimal Required Fields** - Creates pet with only name and photoUrls
3. ✅ **All Status Types** - Tests with status: `available`, `pending`, `sold`

#### Invalid Scenarios:
4. ❌ **Missing Required Field: name** - Tests error handling
5. ❌ **Missing Required Field: photoUrls** - Tests error handling
6. ❌ **Empty photoUrls Array** - Tests edge case
7. ❌ **Invalid Data Type: id as String** - Tests type validation
8. ❌ **Invalid Status Value** - Tests invalid enum value

#### Edge Cases:
9. 🔍 **Very Long Name** - Tests boundary condition (long string)
10. 🔍 **Special Characters in Name** - Tests special character handling
11. 🔍 **Empty Name String** - Tests empty string validation
12. 🔍 **Null Values** - Tests null value handling
13. 🔍 **Invalid JSON Format** - Tests malformed JSON handling
14. 🔍 **Maximum Integer ID** - Tests boundary condition (max 32-bit int)

### GET /pet/{petId} - Get Pet by ID (11 Test Scenarios)

#### Valid Scenarios:
1. ✅ **Valid Pet ID** - Retrieves existing pet with full validation
2. ✅ **Integration Test** - Creates pet via POST, then retrieves via GET

#### Invalid Scenarios:
3. ❌ **Non-existent ID** - Tests 404 error handling
4. ❌ **Negative Number** - Tests invalid negative ID
5. ❌ **Zero as ID** - Tests zero value handling
6. ❌ **String Instead of Number** - Tests type validation
7. ❌ **Special Characters** - Tests invalid character handling
8. ❌ **SQL Injection Attempt** - Tests security validation

#### Edge Cases:
9. 🔍 **Very Large Pet ID** - Tests boundary condition (extremely large number)
10. 🔍 **Floating Point Number** - Tests decimal number handling
11. 🔍 **Empty Path Parameter** - Tests missing path parameter

## Test Validations

Each test includes comprehensive validations:

- ✅ **Status Code Validation** - Verifies correct HTTP status codes
- ✅ **Response Time** - Validates response time < 2000ms
- ✅ **Response Format** - Validates JSON response structure
- ✅ **Data Integrity** - Validates all required fields are present
- ✅ **Data Type Validation** - Validates correct data types
- ✅ **Business Logic** - Validates pet ID matching and data consistency
- ✅ **Error Handling** - Validates proper error responses for invalid inputs
- ✅ **Security** - Validates protection against injection attacks

## How to Use

### Import into Postman

1. Open Postman application
2. Click **Import** button
3. Select both files:
   - `PetStore_API_Collection.postman_collection.json` (Collection)
   - `PetStore_API_Environment.postman_environment.json` (Environment)
4. Click **Import**
5. **IMPORTANT**: Select the **"PetStore API Environment"** from the environment dropdown (top right)
   - This ensures all requests use the correct base URL from the environment variable
   - Without selecting the environment, requests will fail as `{{baseUrl}}` will not be resolved


### Run Individual Tests

1. Expand the collection in Postman
2. Select any test request
3. Click **Send** button
4. View test results in the **Test Results** tab (bottom panel)

### Run Collection

1. Click on the collection name
2. Click **Run** button (top right)
3. Select all requests or specific ones
4. Click **Run PetStore API - Complete Test Collection**
5. View detailed test results in the Collection Runner

### Environment Variables

The collection uses environment variables for dynamic test data and API configuration:

#### Required Environment Variables:
- `baseUrl` - Base URL for the PetStore API (default: `https://petstore.swagger.io/v2`)
  - Can be changed to point to different environments (dev, staging, prod)
  - All API requests use `{{baseUrl}}/pet` or `{{baseUrl}}/pet/{petId}`

#### Auto-managed Variables (set by tests):
- `createdPetId` - Automatically set after successful POST /pet
- `createdPetName` - Stores created pet name
- `minimalPetId` - ID from minimal pet creation
- `testPetId` - Used for GET requests (default: `9223372036854776000`)
- `integrationPetId` - Used for integration tests

#### Using the Environment File:
1. Import the environment file: `PetStore_API_Environment.postman_environment.json`
2. Select **"PetStore API Environment"** from the environment dropdown (top right)
3. You can modify the `baseUrl` value in the environment to test different API endpoints
4. Variables are automatically updated during test execution

**To use a different API URL:**
- Click on the environment name in Postman
- Edit the `baseUrl` variable
- Change to your desired endpoint (e.g., `https://dev-petstore.example.com/v2`)
- Save the environment
- All requests will now use the new base URL

## Test Execution Order

For best results, execute tests in this order:

1. **POST /pet** requests first (creates test data)
2. **GET /pet/{petId}** requests using created pet IDs
3. Integration test requires a successful POST request first

### Automatic Pet ID Flow

**✅ Recommended Flow:**

1. **Run "1. Valid Pet Creation - Full Data"** (POST /pet)
   - Creates a pet with all required fields
   - **Automatically stores the created petId** in environment variables:
     - `createdPetId` - The newly created pet ID
     - `testPetId` - Set to the same petId for use in GET requests
   - Console logs will confirm: `✅ Pet created successfully with ID: <petId>`

2. **Run "1. Valid Pet ID - Retrieve Existing Pet"** (GET /pet/{petId})
   - **Automatically uses the petId** stored from step 1
   - Pre-request script checks for `createdPetId` and uses it
   - Console logs will confirm: `✅ Using petId from created pet: <petId>`
   - Retrieves the exact pet that was just created

**This ensures:**
- ✅ The GET test always works with a valid, existing pet
- ✅ No manual petId entry required
- ✅ Tests are linked in sequence (create → retrieve)
- ✅ If POST test fails, GET test uses a fallback ID with a warning

## Expected Results

### Successful Tests
- ✅ Status code: 200
- ✅ Valid JSON response
- ✅ All required fields present
- ✅ Data types correct
- ✅ Response time acceptable

### Error Tests
- ❌ Status codes: 400, 404, 405, or 500 (as expected)
- ❌ Appropriate error messages
- ❌ No sensitive data exposed

## API Documentation

For detailed API documentation, visit:
- Swagger UI: https://petstore.swagger.io/
- API Base: https://petstore.swagger.io/v2