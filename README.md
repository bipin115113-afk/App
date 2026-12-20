# Task Manager REST API

A RESTful CRUD API for managing tasks, built with **Node.js, Express, MongoDB and Mongoose**.

## Tech stack
Express 4 · MongoDB · Mongoose · dotenv · cors

## Project structure
```
ToDoApp/
├── Server/
│   ├── config/db.js            # Mongoose connection (reads MONGO_URL)
│   ├── Model/task.js           # Task schema / model (collection: tasks)
│   ├── routes/taskRoutes.js    # route definitions + request handlers
│   ├── .env                    # PORT and MONGO_URL
│   ├── index.js                # entry point: middleware, routes, error handler, starts server
│   └── package.json
├── api.http                                   # sample requests (VS Code REST Client)
└── Task-Manager-API.postman_collection.json   # Postman collection (all 5 endpoints)
```

## How the project was created (steps from the course guide)
```bash
# 1. create folder "ToDoApp", and a "Server" folder inside it
# 2. open a terminal in ToDoApp/Server (prompt must show ToDoApp/Server)
npm init -y
npm install express mongoose cors dotenv
npm install --save-dev nodemon
```
3. Create the database **tasksdb** with a **tasks** collection (MongoDB Compass: *Create Database* > database name `tasksdb`, collection name `tasks`; the collection is also created automatically on the first POST).
4. Make sure `Server/.env` contains `MONGO_URL` with `tasksdb` at the end of the URL.

## Database setup (MongoDB)

### Option A - local MongoDB (+ MongoDB Compass)
```env
PORT=3000
MONGO_URL=mongodb://127.0.0.1:27017/tasksdb
```
Connect Compass to `mongodb://127.0.0.1:27017` and open `tasksdb` > `tasks`.

### Option B - MongoDB Atlas (cloud)
1. Create a free cluster at https://www.mongodb.com/atlas, add a database user, and allow your IP under *Network Access*.
2. **Connect > Drivers**, copy the string into `Server/.env` and keep `tasksdb` at the end:
   ```env
   MONGO_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/tasksdb?retryWrites=true&w=majority
   ```
3. View data in Atlas under **Browse Collections**.

## Run
```bash
cd Server
npm install
npm run dev        # nodemon (auto-restart)  -  or: npm start
```
Expected console output:
```
Database connection established.
Server running on http://localhost:3000
```

## Verify the live endpoints
Import `Task-Manager-API.postman_collection.json` into Postman and send the requests in order (or use `api.http` in VS Code), or use curl:
```bash
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":"My first task"}'
curl http://localhost:3000/api/tasks
```

## Endpoints
| Method | Path | Success | Errors |
|---|---|---|---|
| POST | `/api/tasks` | 201 + created task | 400 validation |
| GET | `/api/tasks[?completed=true\|false]` | 200 + array | 400 bad filter |
| GET | `/api/tasks/:id` | 200 + task | 404 |
| PUT / PATCH | `/api/tasks/:id` | 200 + updated task | 400, 404 |
| DELETE | `/api/tasks/:id` | 204 | 404 |

## Task model
| Field | Type | Rules |
|---|---|---|
| _id | ObjectId | auto-generated |
| title | string | required, trimmed, max 100 chars |
| description | string | optional |
| isCompleted | boolean | default `false` |
| dueDate | date | optional |
| createdAt / updatedAt | timestamp | automatic |

## Error handling
- Malformed JSON → `400`; validation failures → `400` with field details
- Unknown route or id → `404`
- Any unexpected error (e.g. database outage) → `500 {"error":"Internal Server Error"}`; the stack trace is logged on the server only.
