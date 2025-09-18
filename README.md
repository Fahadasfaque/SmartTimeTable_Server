# SmartTimeTable Server

Backend server for the SmartTimeTable Android app. Provides authentication now and will provide timetable CRUD later.

## Tech Stack
- Node.js + Express
- MongoDB + Mongoose
- JWT auth (`jsonwebtoken`)
- Password hashing (`bcryptjs`)
- CORS, dotenv, morgan

## Project Structure
```
server/
  package.json
  .gitignore
  .env.example
  src/
    index.js
    models/
      User.js
    routes/
      auth.js
    middleware/
      auth.js
    utils/
      validators.js
```

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env` from the example and set your values:
   ```bash
   cp .env.example .env
   ```
   Update `.env`:
   - `MONGODB_URI` e.g. `mongodb://localhost:27017/smarttimetable`
   - `JWT_SECRET` a long random string
   - `PORT` optional, defaults to 4000

3. Start the server (dev):
   ```bash
   npm run dev
   ```
   Or production:
   ```bash
   npm start
   ```

4. Health check:
   - GET `http://localhost:4000/health`

## Auth API
Base URL is your server root (e.g. `http://localhost:4000/`). Android uses Retrofit with `API_BASE_URL` ending with `/api/` in placeholders, but our app calls plain `auth/...`. Ensure your Retrofit base URL matches how you deploy (e.g., `http://10.0.2.2:4000/` for Android emulator). In Android, `AuthApiService` expects:

- POST `auth/signup`
  - Request body:
    ```json
    { "name": "John Doe", "email": "john@example.com", "password": "SecretPass123" }
    ```
  - Responses:
    - 201 Created
      ```json
      { "userId": "<mongoId>", "message": "Signup successful" }
      ```
    - 400/409 on validation or duplicate email

- POST `auth/login`
  - Request body:
    ```json
    { "email": "john@example.com", "password": "SecretPass123" }
    ```
  - Response (200 OK):
    ```json
    { "userId": "<mongoId>", "token": "<jwt>", "name": "John Doe" }
    ```

## Notes for Android Integration
- For emulator: use `http://10.0.2.2:4000/` as base URL.
- Update Android `API_BASE_URL` to your server base (ensure trailing slash usage in Retrofit is consistent with your interface paths `auth/...`).
- Store JWT securely on device (e.g., EncryptedSharedPreferences). Send as `Authorization: Bearer <token>` for protected endpoints.

## Timetable API
All endpoints below require a valid JWT sent via header: `Authorization: Bearer <token>`.

- `GET /timetable?day=Monday`
  - Returns the authenticated user's lectures.
  - Optional query `day` filters to a single day (`Monday`..`Sunday`).
  - Response: `200 OK` JSON array of lecture objects.

- `POST /timetable`
  - Body:
    ```json
    {
      "lectureName": "Data Structures",
      "day": "Monday",
      "fromTime": "09:00",
      "toTime": "10:00",
      "lecturerName": "Prof. Smith",
      "roomNumber": "B-203"
    }
    ```
  - Notes: `day` must be one of Monday..Sunday; times must be `HH:mm` 24-hour and `fromTime < toTime`.
  - Response: `201 Created` with created lecture JSON.

- `PUT /timetable/:id`
  - Body: any updatable fields from the POST body.
  - Response: `200 OK` with updated lecture JSON, or `404` if not found.

- `DELETE /timetable/:id`
  - Response: `200 OK { "message": "Deleted", "id": "..." }`, or `404` if not found.

### Lecture object shape
```json
{
  "_id": "<mongoId>",
  "userId": "<mongoId>",
  "lectureName": "...",
  "day": "Monday",
  "fromTime": "09:00",
  "toTime": "10:00",
  "lecturerName": "Prof. Smith",
  "roomNumber": "B-203",
  "createdAt": "2025-09-18T05:30:00.000Z",
  "updatedAt": "2025-09-18T05:30:00.000Z"
}
```

## License
MIT
