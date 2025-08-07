# Quick Start Guide - Ubuntu Server Deployment

## Summary
This is the **fastest way** to get your STAR Solutions portal running on Ubuntu with limited internet access.

## Prerequisites Checklist
- [ ] Ubuntu Server 18.04+ installed
- [ ] Node.js 18+ installed (`node --version`)
- [ ] PostgreSQL installed and running
- [ ] Your project files copied to server

## 🚀 Quick Deployment (5 steps)

### Step 1: Install Dependencies
```bash
# Install npm dependencies
npm install

# Install PM2 process manager (if needed)
sudo npm install pm2 -g
```

### Step 2: Configure Environment
```bash
# Copy the environment template
cp production.env.example .env

# Edit with your settings
nano .env
```

**Required changes in .env:**
- Database password: `PGPASSWORD=your_db_password`
- AD server details: `AD_URL=ldap://your-ad-server:389`
- Zammad URL: `ZAMMAD_URL=http://zammad.star.ca:8080`
- Zammad API token: `ZAMMAD_TOKEN=your_token`
- Session secret: `SESSION_SECRET=random_64_char_string`

### Step 3: Setup Database
```bash
# Create PostgreSQL database and user
sudo -u postgres psql
```

In PostgreSQL prompt:
```sql
CREATE DATABASE starportal;
CREATE USER staruser WITH ENCRYPTED PASSWORD 'your_db_password';
GRANT ALL PRIVILEGES ON DATABASE starportal TO staruser;
ALTER USER staruser CREATEDB;
\q
```

### Step 4: Build and Deploy
```bash
# Build the application
npm run build

# Push database schema
npm run db:push

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Step 5: Access Your Portal
Open browser: `http://your-server-ip:3000`

---

## 🔧 Alternative: Automated Deployment
Run the automated script:
```bash
chmod +x deploy.sh
./deploy.sh
```

---

## 📝 Essential Commands

### Check Status
```bash
pm2 status              # Application status
pm2 logs starportal     # View logs
sudo systemctl status postgresql  # Database status
```

### Restart Application
```bash
pm2 restart starportal
```

### Stop Application
```bash
pm2 stop starportal
```

### Update Application
```bash
npm run build
pm2 restart starportal
```

---

## 🔒 Security Setup (Recommended)

### Install Nginx Reverse Proxy
```bash
sudo apt install nginx -y

# Create configuration
sudo nano /etc/nginx/sites-available/starportal
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-server-ip;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Enable and start:
```bash
sudo ln -s /etc/nginx/sites-available/starportal /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Configure Firewall
```bash
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80/tcp
```

---

## 🚨 Troubleshooting

**Application won't start:**
```bash
pm2 logs starportal  # Check error logs
```

**Database connection failed:**
```bash
sudo systemctl status postgresql
sudo -u postgres psql starportal  # Test connection
```

**Port already in use:**
```bash
sudo netstat -tlnp | grep :3000
sudo kill -9 <PID>  # Kill process using port
```

---

## 📞 Test Your Setup

1. **Homepage**: `http://your-server-ip` → Should show landing page
2. **Employee Login**: Use AD credentials (Administrator@star.ca)
3. **Customer Login**: Use Zammad customer credentials
4. **Contact Form**: Submit a test message (creates Zammad ticket)

---

## 📚 Need More Details?
See `DEPLOYMENT_GUIDE.md` for comprehensive instructions including SSL setup, performance optimization, and advanced configuration.