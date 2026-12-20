# Configuration and startup

## Server

Create `Server/.env` from `Server/.env.example`, then set:

```env
PORT=3000
MONGO_URL=mongodb://127.0.0.1:27017/tasksdb
JWT_SECRET=replace-with-a-long-random-secret
UI_URL=http://localhost:5173
```

Start MongoDB locally (or configure MongoDB Atlas and use its `tasksdb` connection string). Install and start the API:

```powershell
cd Server
npm install
npm start
```

The API logs that MongoDB is connected and listens on `http://localhost:3000`.

## Frontend

Create `todo-ui/.env`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

Then start it:

```powershell
cd todo-ui
npm install
npm run dev
```

Open `http://localhost:5173`.

## Database initialization proof

For local MongoDB, connect to `mongodb://127.0.0.1:27017` and initialize the `tasksdb` database by creating or opening it in MongoDB Compass. The `users` and `tasks` collections are created automatically when records are inserted. A successful API health check is:

```powershell
curl.exe http://localhost:3000/health
```

Expected response: `{"status":"ok"}`.

Authentication uses an HttpOnly session cookie; an active frontend session also sends the returned JWT as a Bearer Authorization header.
