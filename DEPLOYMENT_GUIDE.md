# Ubuntu Server Deployment Guide - STAR Solutions Enterprise Portal

This guide will help you deploy the STAR Solutions enterprise portal on your Ubuntu server with limited internet access.

## Prerequisites

### System Requirements
- Ubuntu Server 18.04+ (recommended: Ubuntu 20.04 or 22.04)
- Node.js 18+ and npm
- PostgreSQL 12+
- Minimum 2GB RAM, 4GB recommended
- 10GB+ disk space

### Required Services
- Active Directory server (for employee authentication)
- Zammad instance (for ticket management)
- PostgreSQL database

## Step 1: Initial System Setup

### 1.1 Update System (if internet access available)
```bash
sudo apt update
sudo apt upgrade -y
```

### 1.2 Install Node.js and npm
```bash
# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version  # Should show v20.x.x
npm --version   # Should show 9.x.x or higher
```

### 1.3 Install PostgreSQL
```bash
sudo apt install postgresql postgresql-contrib -y
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql
```

In PostgreSQL prompt:
```sql
CREATE DATABASE starportal;
CREATE USER staruser WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE starportal TO staruser;
ALTER USER staruser CREATEDB;
\q
```

### 1.4 Install PM2 (Process Manager)
```bash
sudo npm install pm2 -g
```

## Step 2: Application Deployment

### 2.1 Transfer Application Files
Transfer your application files to the server using one of these methods:

**Option A: Using SCP/SFTP**
```bash
# From your local machine
scp -r /path/to/your/project username@server-ip:/home/username/starportal
```

**Option B: Using Git (if you have local Git server)**
```bash
git clone http://your-git-server/starportal.git
cd starportal
```

**Option C: Using USB/Network Drive**
Copy the entire project folder to `/home/username/starportal`

### 2.2 Install Dependencies
```bash
cd /home/username/starportal
npm install --production

# If you need dev dependencies for building
npm install
```

### 2.3 Build the Application
```bash
npm run build
```

This creates:
- `dist/` folder with built frontend assets
- `dist/index.js` - the production server

## Step 3: Environment Configuration

### 3.1 Create Environment File
```bash
nano .env
```

Add the following configuration:
```env
# Database Configuration
DATABASE_URL=postgresql://staruser:your_secure_password@localhost:5432/starportal
PGHOST=localhost
PGPORT=5432
PGUSER=staruser
PGPASSWORD=your_secure_password
PGDATABASE=starportal

# Application Configuration
NODE_ENV=production
PORT=3000

# Active Directory Configuration
AD_URL=ldap://your-ad-server:389
AD_BASE_DN=DC=star,DC=ca
AD_USERNAME=Administrator@star.ca
AD_PASSWORD=your_ad_password

# Zammad Integration
ZAMMAD_URL=http://zammad.star.ca:8080
ZAMMAD_TOKEN=your_zammad_api_token

# Session Configuration
SESSION_SECRET=your_very_long_random_secret_key_here

# Optional: Custom domain
REPLIT_DOMAINS=your-domain.com
```

### 3.2 Secure the Environment File
```bash
chmod 600 .env
```

## Step 4: Database Setup

### 4.1 Run Database Migrations
```bash
npm run db:push
```

This creates all necessary tables in your PostgreSQL database.

### 4.2 Verify Database Setup
```bash
sudo -u postgres psql starportal
\dt  # List all tables
\q
```

You should see tables: `users`, `ad_users`, `tickets`, `application_links`, etc.

## Step 5: Configure Reverse Proxy (Nginx)

### 5.1 Install Nginx
```bash
sudo apt install nginx -y
```

### 5.2 Create Nginx Configuration
```bash
sudo nano /etc/nginx/sites-available/starportal
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-server-ip-or-domain;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;

    # Main application
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Static assets caching
    location /assets/ {
        proxy_pass http://localhost:3000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 5.3 Enable the Site
```bash
sudo ln -s /etc/nginx/sites-available/starportal /etc/nginx/sites-enabled/
sudo nginx -t  # Test configuration
sudo systemctl restart nginx
sudo systemctl enable nginx
```

## Step 6: Start the Application

### 6.1 Create PM2 Ecosystem File
```bash
nano ecosystem.config.js
```

Add this configuration:
```javascript
module.exports = {
  apps: [{
    name: 'starportal',
    script: 'dist/index.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
};
```

### 6.2 Start with PM2
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup  # Follow the instructions to enable auto-start
```

### 6.3 Monitor the Application
```bash
pm2 status     # Check application status
pm2 logs       # View logs
pm2 monit      # Real-time monitoring
```

## Step 7: Firewall Configuration

### 7.1 Configure UFW (Ubuntu Firewall)
```bash
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp  # If you plan to use HTTPS
sudo ufw status
```

## Step 8: SSL/HTTPS Setup (Optional but Recommended)

If you have a domain name and can obtain SSL certificates:

### 8.1 Install Certbot (if internet access available)
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com
```

### 8.2 Manual SSL Setup (if you have certificates)
Place your certificates in `/etc/ssl/certs/` and update Nginx configuration to include SSL settings.

## Step 9: Testing and Verification

### 9.1 Test Application Access
```bash
# Test local access
curl http://localhost:3000

# Test through Nginx
curl http://your-server-ip
```

### 9.2 Test Authentication
1. Open browser and navigate to `http://your-server-ip`
2. Try employee login with AD credentials
3. Try customer login with Zammad credentials
4. Test contact form submission

### 9.3 Monitor Logs
```bash
# Application logs
pm2 logs starportal

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# System logs
sudo journalctl -u nginx -f
```

## Step 10: Maintenance and Updates

### 10.1 Regular Maintenance
```bash
# View application status
pm2 status

# Restart application
pm2 restart starportal

# Update application (after transferring new files)
cd /home/username/starportal
npm run build
pm2 restart starportal
```

### 10.2 Database Backup
```bash
# Create backup
sudo -u postgres pg_dump starportal > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore backup
sudo -u postgres psql starportal < backup_file.sql
```

### 10.3 Log Rotation
PM2 automatically handles log rotation, but you can configure it:
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

## Troubleshooting

### Common Issues

**Application won't start:**
```bash
# Check logs
pm2 logs starportal

# Check if port is in use
sudo netstat -tlnp | grep :3000

# Check environment variables
pm2 env starportal
```

**Database connection issues:**
```bash
# Test database connection
sudo -u postgres psql starportal

# Check if PostgreSQL is running
sudo systemctl status postgresql
```

**Nginx issues:**
```bash
# Test Nginx configuration
sudo nginx -t

# Check Nginx status
sudo systemctl status nginx

# View error logs
sudo tail -f /var/log/nginx/error.log
```

**Permission issues:**
```bash
# Fix file permissions
chmod -R 755 /home/username/starportal
chown -R username:username /home/username/starportal
```

### Performance Optimization

1. **Enable Gzip in Nginx:**
Add to nginx configuration:
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
```

2. **Increase PM2 instances for multi-core servers:**
```bash
pm2 scale starportal +2  # Add 2 more instances
```

3. **Database optimization:**
```sql
-- In PostgreSQL
VACUUM ANALYZE;
```

## Security Checklist

- [ ] Environment file permissions set to 600
- [ ] Strong database passwords
- [ ] Firewall configured
- [ ] Nginx security headers enabled
- [ ] SSL/HTTPS configured (if possible)
- [ ] Regular security updates
- [ ] Application logs monitored
- [ ] Database backups scheduled

## Support

For additional support or issues, check:
1. Application logs: `pm2 logs starportal`
2. System logs: `sudo journalctl -u nginx`
3. Database logs: `sudo tail -f /var/log/postgresql/postgresql-*.log`

Your STAR Solutions enterprise portal should now be running successfully on your Ubuntu server!