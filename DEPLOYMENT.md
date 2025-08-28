# PlaceX Deployment Guide

## 🚀 Production Deployment

This guide covers deploying the PlaceX Student Management System to production environments.

## 📋 Prerequisites

### System Requirements
- Node.js 20.19+ or 22.12+
- MySQL 8.0+ or MariaDB 10.5+
- Minimum 2GB RAM
- 10GB available disk space
- SSL certificate (recommended)

### Environment Setup
- Ubuntu 20.04+ or CentOS 8+ (recommended)
- Nginx or Apache for reverse proxy
- PM2 for process management
- Git for code deployment

## 🏗️ Infrastructure Setup

### 1. Server Preparation

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Node.js (using NodeSource repository)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MySQL
sudo apt install mysql-server -y
sudo mysql_secure_installation

# Install Nginx
sudo apt install nginx -y

# Install PM2 globally
sudo npm install -g pm2
```

### 2. Database Setup

```sql
-- Login to MySQL
mysql -u root -p

-- Create database and user
CREATE DATABASE placex_production;
CREATE USER 'placex_user'@'localhost' IDENTIFIED BY 'secure_password_here';
GRANT ALL PRIVILEGES ON placex_production.* TO 'placex_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. Application Deployment

```bash
# Clone the repository
git clone <your-repo-url> /opt/placex
cd /opt/placex

# Set proper ownership
sudo chown -R $USER:$USER /opt/placex

# Install backend dependencies
cd server
npm ci --production

# Install frontend dependencies and build
cd ../client
npm ci
npm run build

# Copy built frontend to serve directory
sudo mkdir -p /var/www/placex
sudo cp -r dist/* /var/www/placex/
sudo chown -R www-data:www-data /var/www/placex
```

## ⚙️ Configuration

### 1. Backend Environment Configuration

Create `/opt/placex/server/.env`:

```env
# Server Configuration
NODE_ENV=production
PORT=5000
HOST=0.0.0.0

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=placex_user
DB_PASSWORD=secure_password_here
DB_NAME=placex_production

# File Upload Configuration
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760

# Logging Configuration
LOG_LEVEL=info
LOG_FILE=logs/app.log

# CORS Configuration
CORS_ORIGIN=https://yourdomain.com

# Security
SESSION_SECRET=your_session_secret_here
JWT_SECRET=your_jwt_secret_here
```

### 2. PM2 Configuration

Create `/opt/placex/server/ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'placex-server',
    script: 'server.js',
    cwd: '/opt/placex/server',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: '/var/log/placex/error.log',
    out_file: '/var/log/placex/out.log',
    log_file: '/var/log/placex/combined.log',
    time: true,
    max_memory_restart: '1G',
    node_args: '--max-old-space-size=1024'
  }]
};
```

### 3. Nginx Configuration

Create `/etc/nginx/sites-available/placex`:

```nginx
# HTTP redirect to HTTPS
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS server
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # Frontend static files
    location / {
        root /var/www/placex;
        try_files $uri $uri/ /index.html;
        
        # Caching for static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # API proxy
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeout settings
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Health check endpoint
    location /health {
        proxy_pass http://localhost:5000;
        access_log off;
    }

    # File upload size limit
    client_max_body_size 10M;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private must-revalidate auth;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript application/json;
}
```

### 4. SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Test automatic renewal
sudo certbot renew --dry-run
```

## 🚀 Deployment Process

### 1. Initial Deployment

```bash
# Create log directory
sudo mkdir -p /var/log/placex
sudo chown $USER:$USER /var/log/placex

# Initialize database
cd /opt/placex/server
node -e "require('./config/database.js').initializeDatabase()"

# Start application with PM2
pm2 start ecosystem.config.js

# Enable Nginx site
sudo ln -s /etc/nginx/sites-available/placex /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Save PM2 configuration
pm2 save
pm2 startup
```

### 2. Updates and Maintenance

```bash
# Update application
cd /opt/placex
git pull origin main

# Update backend
cd server
npm ci --production
pm2 restart placex-server

# Update frontend
cd ../client
npm ci
npm run build
sudo cp -r dist/* /var/www/placex/
```

## 📊 Monitoring and Logging

### 1. PM2 Monitoring

```bash
# View application status
pm2 status

# View logs
pm2 logs placex-server

# Monitor resource usage
pm2 monit

# View detailed info
pm2 show placex-server
```

### 2. System Monitoring

Install monitoring tools:

```bash
# Install htop for system monitoring
sudo apt install htop -y

# Install logrotate for log management
sudo apt install logrotate -y
```

Configure log rotation `/etc/logrotate.d/placex`:

```
/var/log/placex/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
    postrotate
        pm2 reloadLogs
    endscript
}
```

### 3. Database Monitoring

```sql
-- Monitor database performance
SHOW PROCESSLIST;
SHOW ENGINE INNODB STATUS;

-- Check table sizes
SELECT table_name, 
       ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Size (MB)'
FROM information_schema.tables 
WHERE table_schema = 'placex_production';
```

## 🔒 Security Best Practices

### 1. System Security

```bash
# Configure firewall
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443

# Disable root login
sudo nano /etc/ssh/sshd_config
# Set: PermitRootLogin no
sudo systemctl restart ssh

# Install fail2ban
sudo apt install fail2ban -y
```

### 2. Database Security

```sql
-- Remove anonymous users
DELETE FROM mysql.user WHERE User='';

-- Remove test database
DROP DATABASE IF EXISTS test;

-- Update root password
ALTER USER 'root'@'localhost' IDENTIFIED BY 'strong_root_password';

-- Flush privileges
FLUSH PRIVILEGES;
```

### 3. Application Security

- Keep dependencies updated
- Use environment variables for sensitive data
- Implement rate limiting
- Enable CORS with specific origins
- Use HTTPS everywhere
- Validate all inputs
- Implement proper error handling

## 📈 Performance Optimization

### 1. Database Optimization

```sql
-- Add indexes for frequently queried fields
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_students_course ON students(course);
CREATE INDEX idx_students_department ON students(department);
CREATE INDEX idx_students_created_at ON students(created_at);

-- Optimize MySQL configuration
-- Edit /etc/mysql/mysql.conf.d/mysqld.cnf
innodb_buffer_pool_size = 1G
innodb_log_file_size = 256M
query_cache_size = 64M
max_connections = 500
```

### 2. Application Optimization

```javascript
// Enable compression in Express
const compression = require('compression');
app.use(compression());

// Set up connection pooling
const pool = mysql.createPool({
  connectionLimit: 20,
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  acquireTimeout: 60000,
  timeout: 60000
});
```

### 3. Frontend Optimization

- Enable Nginx gzip compression
- Set proper cache headers
- Use CDN for static assets
- Implement lazy loading
- Optimize images
- Minimize JavaScript bundles

## 🔄 Backup Strategy

### 1. Database Backup

Create `/opt/placex/scripts/backup-db.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/opt/backups/mysql"
DB_NAME="placex_production"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/placex_$DATE.sql"

mkdir -p $BACKUP_DIR

mysqldump -u placex_user -p$DB_PASSWORD $DB_NAME > $BACKUP_FILE
gzip $BACKUP_FILE

# Keep only last 30 days of backups
find $BACKUP_DIR -name "placex_*.sql.gz" -mtime +30 -delete

echo "Database backup completed: $BACKUP_FILE.gz"
```

### 2. File Backup

Create `/opt/placex/scripts/backup-files.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/opt/backups/files"
SOURCE_DIR="/opt/placex/server/uploads"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

tar -czf "$BACKUP_DIR/uploads_$DATE.tar.gz" -C "$SOURCE_DIR" .

# Keep only last 30 days of backups
find $BACKUP_DIR -name "uploads_*.tar.gz" -mtime +30 -delete

echo "Files backup completed: $BACKUP_DIR/uploads_$DATE.tar.gz"
```

### 3. Automated Backups

Add to crontab (`crontab -e`):

```bash
# Database backup every day at 2 AM
0 2 * * * /opt/placex/scripts/backup-db.sh

# Files backup every day at 3 AM
0 3 * * * /opt/placex/scripts/backup-files.sh
```

## 🆘 Troubleshooting

### Common Issues

1. **Application won't start**
   - Check PM2 logs: `pm2 logs`
   - Verify environment variables
   - Check database connectivity

2. **Database connection errors**
   - Verify MySQL service: `sudo systemctl status mysql`
   - Check credentials in .env file
   - Test connection manually

3. **Frontend not loading**
   - Check Nginx configuration: `sudo nginx -t`
   - Verify file permissions
   - Check browser console for errors

4. **File upload issues**
   - Check upload directory permissions
   - Verify file size limits
   - Check disk space

### Health Checks

```bash
# Application health
curl http://localhost:5000/health

# Database health
mysql -u placex_user -p -e "SELECT 1;"

# System resources
htop
df -h
```

## 📞 Support

For production support and maintenance:
- Monitor application logs regularly
- Set up alerting for critical errors
- Perform regular security updates
- Test backup and restore procedures
- Monitor system performance metrics

---

This deployment guide provides a comprehensive setup for production environments. Adjust configurations based on your specific requirements and infrastructure.
