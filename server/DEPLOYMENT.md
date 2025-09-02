# Deployment Guide for Render

## Prerequisites

1. **Cloud MySQL Database**: You need a cloud-hosted MySQL database (e.g., PlanetScale, Railway, Aiven, etc.) since Render cannot access local databases.

2. **GitHub Repository**: Your code should be pushed to a GitHub repository.

## Step-by-Step Deployment

### 1. Prepare Your Cloud Database

- Set up a cloud MySQL database service
- Note down the connection details (host, port, username, password, database name)
- Ensure the database allows external connections

### 2. Deploy to Render

1. **Connect Repository**:
   - Go to [Render Dashboard](https://dashboard.render.com/)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the repository containing your project

2. **Configure Service**:
   - **Name**: `student-management-api` (or your preferred name)
   - **Root Directory**: `server` (important!)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

3. **Set Environment Variables**:
   Go to Environment tab and add these variables:

   ```
   NODE_ENV=production
   PORT=10000
   JWT_SECRET=your-super-secure-jwt-secret-for-production
   JWT_EXPIRES_IN=7d
   
   CLOUD_DB_HOST=your-cloud-mysql-host
   CLOUD_DB_PORT=3306
   CLOUD_DB_USER=your-cloud-username
   CLOUD_DB_PASSWORD=your-cloud-password
   CLOUD_DB_NAME=your-cloud-database-name
   
   MAX_FILE_SIZE=10485760
   ALLOWED_FILE_TYPES=xlsx,xls
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

   **Important**: Do NOT set LOCAL_DB_* variables on Render as they won't work.

4. **Deploy**:
   - Click "Create Web Service"
   - Render will automatically build and deploy your application

### 3. Verify Deployment

1. **Health Check**: Visit `https://your-app.onrender.com/health`
   - Should return status "healthy" with database connection info
   - If cloud database is connected, you're good to go!

2. **Test API Endpoints**:
   - Students API: `https://your-app.onrender.com/api/students`
   - Upload endpoint: `https://your-app.onrender.com/api/students/upload`

### 4. Configure Domain (Optional)

- In Render dashboard, go to Settings → Custom Domains
- Add your domain and configure DNS as instructed

## Troubleshooting

### Common Issues:

1. **Build Fails**:
   - Ensure Root Directory is set to `server`
   - Check that `package.json` exists in the server folder

2. **Database Connection Fails**:
   - Verify cloud database credentials
   - Ensure database allows external connections
   - Check if database service is running

3. **App Crashes on Startup**:
   - Check logs in Render dashboard
   - Verify all required environment variables are set
   - Ensure JWT_SECRET is set

4. **Health Check Returns Unhealthy**:
   - Database connection issue
   - Check environment variables
   - Verify cloud database accessibility

### Environment Differences:

- **Local Development**: Can use both local and cloud databases
- **Render Production**: Uses cloud database only (local DB connections will fail gracefully)

## Monitoring

- **Logs**: Available in Render dashboard under "Logs" tab
- **Metrics**: Monitor CPU, memory usage in Render dashboard
- **Health Check**: Use `/health` endpoint for monitoring

## Notes

- The application is designed to work in "cloud-only" mode on Render
- Local database connections will fail gracefully without breaking the app
- All student data will be stored in the cloud database only when deployed
- File uploads are handled in memory and processed immediately
