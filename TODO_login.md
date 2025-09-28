# Task: Add Login Pages for User and Admin

## Breakdown of Approved Plan

1. **Update backend/server.js**: Add 'role' field to user data, update registration and login to handle role.
2. **Update src/app/components/SignIn.jsx**: Change to use backend /api/auth/login instead of Firebase Auth.
3. **Create src/app/admin/login/page.js and AdminLogin.jsx**: Similar to SignIn, but for admin.
4. **Update src/app/contexts/AuthContext.jsx**: Change to use JWT from backend, add role.
5. **Update src/app/app/Home.jsx**: Add auth check, fetch loads only if authenticated.
6. **Add route protection**: In layout or middleware, redirect based on role.

## Progress
- [x] Step 1: Update backend/server.js
- [x] Step 2: Update SignIn.jsx
- [x] Step 3: Create AdminLogin
- [x] Step 4: Update AuthContext
- [x] Step 5: Update Home.jsx
- [x] Step 6: Add route protection
