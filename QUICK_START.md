# 🚀 QUICK START - Service Provider Complete Flow

**Everything is implemented and ready!** This is the fastest way to test.

---

## ⚡ 5-Minute Quick Start

### Option 1: Use Pre-Setup Test Data (Easiest!)

```bash
# 1. Load test data into database
mysql> source setup-test-data.sql;

# 2. In mobile app, login with:
#    Email: maid@example.com
#    Password: Password123

# 3. Go to Services → Add Service
# Fill form and submit

# 4. View services in Services tab ✓
```

---

### Option 2: Full Automated Test (Testing-Oriented)

```bash
# 1. Run automated test
node test-provider-flow.js

# 2. When prompted, verify in database:
mysql> UPDATE users SET status='VERIFIED', isProvider=true, isOwner=true 
       WHERE email='provider...' (from script output);

# 3. Script creates service and fetches it ✓
```

---

### Option 3: Manual Flow (Learning-Oriented)

```bash
# 1. REGISTER
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Provider",
    "email": "john@example.com",
    "phone": "+919876543210",
    "password": "Password123"
  }'
# Save: accessToken

# 2. SUBMIT KYC
curl -X POST http://localhost:3000/api/v1/users/upgrade-request \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "documentType": "aadhaar",
    "documentNumber": "123456789012",
    "documentImage": "https://placeholder.com/doc.jpg"
  }'

# 3. VERIFY IN DATABASE (CRITICAL!)
# mysql> UPDATE users SET status='VERIFIED', isProvider=true, isOwner=true 
#        WHERE email='john@example.com';

# 4. CREATE SERVICE
curl -X POST http://localhost:3000/api/v1/services \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "MAID",
    "title": "Professional Cleaning",
    "description": "Expert service",
    "price": 500,
    "pricingModel": "PER_JOB"
  }'

# 5. FETCH SERVICES
curl -X GET http://localhost:3000/api/v1/services \
  -H "Authorization: Bearer <TOKEN>"
```

---

## 📍 Where Everything Is

| What | File | Location |
|------|------|----------|
| Full Guide | `COMPLETE_PROVIDER_FLOW_TEST.md` | Root directory |
| Implementation Summary | `IMPLEMENTATION_SUMMARY.md` | Root directory |
| Test Script | `test-provider-flow.js` | Root directory |
| SQL Setup | `setup-test-data.sql` | Root directory |
| Backend Fix | `user.service.ts` | `src/modules/user/` |
| Frontend Improvements | `AddServiceScreen.tsx` | `settlemate-mobile/src/screens/` |
| API Improvements | `servicesApi.ts` | `settlemate-mobile/src/api/` |

---

## ✅ Checklist Before Testing

- [ ] Backend running: `npm run dev` (or server running)
- [ ] Database connected and migrations applied
- [ ] Mobile app base URL configured in `api/client.ts`
- [ ] You have test database access (MySQL/MariaDB)
- [ ] Node.js installed for running test scripts

---

## 🎯 Expected Results

### If Everything Works

1. **Register** → ✅ Get accessToken
2. **Submit KYC** → ✅ Success message
3. **Verify in DB** → ✅ Status changes to VERIFIED
4. **Create Service** → ✅ Service ID returned
5. **Fetch Services** → ✅ Your service in list
6. **View in App** → ✅ Service shows in Services tab

### If Something Fails

Check this order:
1. Backend running? → `curl http://localhost:3000/health`
2. User verified? → `SELECT * FROM users WHERE email='...';`
3. isProvider true? → Check output of above query
4. API token valid? → Try with fresh token

---

## 🔑 Key Points to Remember

| Point | Why | What to Do |
|-------|-----|-----------|
| User must be VERIFIED | Required by middleware | `UPDATE users SET status='VERIFIED'...` |
| User must be isProvider | Checked in API | `UPDATE users SET isProvider=true...` |
| Admin can verify users | Automated approval | Create admin account or use direct DB update |
| Services need provider | Foreign key constraint | Create service only with verified provider token |
| App fetches from backend | Real data required | Make sure backend is running and accessible |

---

## 🚨 Common Mistakes

❌ **Mistake:** Submit KYC but not verify
→ **Fix:** Run the admin verify endpoint or DB update

❌ **Mistake:** Try to create service with unverified account
→ **Fix:** First verify user, then create service

❌ **Mistake:** Wrong base URL in mobile app
→ **Fix:** Check `settlemate-mobile/src/api/client.ts`

❌ **Mistake:** Using user token instead of authorization header
→ **Fix:** Always use: `Authorization: Bearer <TOKEN>`

❌ **Mistake:** Creating service without type/title/price
→ **Fix:** All required fields must be filled

---

## 📱 In Mobile App

**Step 1: Login**
```
Login Screen → Email: maid@example.com → Password: Password123
```

**Step 2: Add Service**
```
Services Tab → Add Service button → Fill form → Submit
```

**Step 3: View Services**
```
Services Tab → See your service in list → Filter by type
```

---

## 💡 Pro Tips

1. **Use test script first** → Fastest way to understand flow
2. **Save all tokens** → Reuse for multiple requests
3. **Keep logs running** → `npm run dev` shows real-time API activity
4. **Verify in DB often** → Makes debugging easier
5. **Use Postman** → Better than curl for testing APIs

---

## 🔗 Quick Links

- [Full Testing Guide](COMPLETE_PROVIDER_FLOW_TEST.md)
- [Implementation Details](IMPLEMENTATION_SUMMARY.md)
- [Automated Test Script](test-provider-flow.js)
- [Test Data SQL](setup-test-data.sql)

---

## ✨ One-Liner Commands

```bash
# Load all test data
mysql < setup-test-data.sql

# Run full test
node test-provider-flow.js

# Check all providers
mysql -e "SELECT email, name, isProvider FROM users WHERE isProvider=true;"

# Check all services
mysql -e "SELECT type, title, price FROM service_providers;"

# Verify first provider
mysql -e "UPDATE users SET status='VERIFIED', isProvider=true, isOwner=true WHERE id=1;"
```

---

## 🎉 You're Ready!

Pick one of the three options above and start testing:

1. **Easiest:** Load SQL → Login app → Add service
2. **Best for Understanding:** Run test script → Follow prompts
3. **Most Control:** Manual API calls → See everything step-by-step

---

**Happy Building! 🚀**
