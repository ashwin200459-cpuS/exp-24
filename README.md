# Task 24 - Role-Based Access Control (RBAC)

## Overview
Implements JWT authentication and authorization for Admin, Moderator, and User roles.

### Routes
- `/api/login` - Login to receive JWT token (role embedded)
- `/api/admin/dashboard` - Admin only
- `/api/moderator/manage` - Moderator and Admin
- `/api/user/profile` - User, Moderator, or Admin

### Steps to Run
1. `npm install`
2. `npm start`
3. Test via Postman:
   - `POST /api/login` with one of:
     - {"username":"admin","password":"123456"}
     - {"username":"mod","password":"123456"}
     - {"username":"user","password":"123456"}
   - Use the token in Authorization header:
     `Authorization: Bearer <token>`
   - Access each protected route to verify role restrictions.
