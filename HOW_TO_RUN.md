# 🚀 Frontend Setup Guide

## Quick Start

Your React frontend is already set up with Vite! Follow these simple steps:

### 1. Navigate to Frontend Directory
```powershell
cd c:\kaviya\antigravity\EventVenueBookingSystem\frontend
```

### 2. Install Dependencies (if needed)
```powershell
npm install
```

### 3. Start Development Server
```powershell
npm run dev
```

The frontend will start on: **http://localhost:5173**

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (with hot reload) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |

---

## Tech Stack

✅ **React** - UI library
✅ **Vite** - Build tool (super fast!)
✅ **React Router** - Routing
✅ **Axios** - HTTP client for API calls
✅ **React Bootstrap** - UI components

---

## Connecting to Backend

The frontend is configured to connect to your Spring Boot backend at:
- **Backend URL**: `http://localhost:8080/api`

Make sure your backend is running before testing the frontend!

### Start Backend:
```powershell
cd c:\kaviya\antigravity\EventVenueBookingSystem\backend
mvn spring-boot:run
```

Or run from your IDE (Eclipse/IntelliJ).

---

## Full Stack Development Workflow

### Option 1: Both Running Simultaneously
```powershell
# Terminal 1 - Backend
cd c:\kaviya\antigravity\EventVenueBookingSystem\backend
mvn spring-boot:run

# Terminal 2 - Frontend
cd c:\kaviya\antigravity\EventVenueBookingSystem\frontend
npm run dev
```

### Option 2: Use Your IDE
- **Backend**: Run from Eclipse/IntelliJ
- **Frontend**: Run `npm run dev` in terminal

---

## Access Your Application

Once both are running:

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8080/api
- **Swagger UI**: http://localhost:8080/api/swagger-ui.html
- **API Health**: http://localhost:8080/api/actuator/health

---

## Troubleshooting

### Issue: "npm: command not found"
**Solution**: Install Node.js from https://nodejs.org/

### Issue: "Port 5173 already in use"
**Solution**: Kill the process or Vite will auto-increment the port (5174, 5175, etc.)

### Issue: "Cannot connect to backend"
**Solution**: 
1. Make sure backend is running on port 8080
2. Check `application.yml` CORS settings
3. Verify database is running

### Issue: "Module not found" errors
**Solution**: 
```powershell
rm -rf node_modules
npm install
```

---

## Hot Reload

Vite supports hot module replacement (HMR):
- Changes to React components reload instantly
- No need to refresh the browser
- State is preserved when possible

---

## Building for Production

When ready to deploy:

```powershell
npm run build
```

This creates optimized files in the `dist/` folder.

To preview the production build locally:
```powershell
npm run preview
```

---

## Environment Variables

Create `.env` file in frontend directory if needed:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Access in code:
```javascript
const API_URL = import.meta.env.VITE_API_BASE_URL;
```

---

## Next Steps

1. ✅ Start frontend: `npm run dev`
2. ✅ Start backend: `mvn spring-boot:run`
3. ✅ Open http://localhost:5173
4. ✅ Test login/registration

Happy coding! 🎉
