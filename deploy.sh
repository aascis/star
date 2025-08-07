#!/bin/bash

# STAR Solutions Enterprise Portal - Deployment Script
# This script automates the deployment process on Ubuntu server

set -e  # Exit on any error

echo "🌟 STAR Solutions Enterprise Portal Deployment Script"
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   print_error "This script should not be run as root"
   exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    print_error "PostgreSQL is not installed. Please install PostgreSQL first."
    exit 1
fi

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    print_warning "PM2 is not installed. Installing PM2..."
    sudo npm install pm2 -g
fi

print_status "Starting deployment process..."

# 1. Install dependencies
print_status "Installing dependencies..."
npm install

# 2. Build the application
print_status "Building the application..."
npm run build

# 3. Check if .env file exists
if [ ! -f .env ]; then
    print_warning ".env file not found. Creating from template..."
    cp production.env.example .env
    print_warning "Please edit .env file with your actual configuration before starting the application."
    print_warning "Use: nano .env"
fi

# 4. Set proper permissions for .env file
if [ -f .env ]; then
    print_status "Setting .env file permissions..."
    chmod 600 .env
fi

# 5. Create PM2 ecosystem file if it doesn't exist
if [ ! -f ecosystem.config.js ]; then
    print_status "Creating PM2 ecosystem configuration..."
    cat > ecosystem.config.js << 'EOF'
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
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
EOF
fi

# 6. Create logs directory
mkdir -p logs

# 7. Check database connection (optional)
print_status "Checking if we can run database migrations..."
if npm run db:push; then
    print_status "Database setup completed successfully!"
else
    print_warning "Database setup failed. Please check your database configuration in .env file."
fi

# 8. Check if Nginx is installed and offer to configure it
if command -v nginx &> /dev/null; then
    print_status "Nginx is installed. Do you want to configure it for the portal? (y/n)"
    read -r configure_nginx
    if [[ $configure_nginx =~ ^[Yy]$ ]]; then
        print_status "Creating Nginx configuration..."
        
        # Get server IP or domain
        echo "Enter your server IP or domain name:"
        read -r server_name
        
        sudo tee /etc/nginx/sites-available/starportal > /dev/null << EOF
server {
    listen 80;
    server_name $server_name;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    location /assets/ {
        proxy_pass http://localhost:3000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOF
        
        # Enable the site
        sudo ln -sf /etc/nginx/sites-available/starportal /etc/nginx/sites-enabled/
        
        # Test and restart Nginx
        if sudo nginx -t; then
            sudo systemctl restart nginx
            print_status "Nginx configured successfully!"
        else
            print_error "Nginx configuration test failed!"
        fi
    fi
else
    print_warning "Nginx is not installed. Consider installing it for better performance and security."
fi

# 9. Start the application with PM2
print_status "Starting the application with PM2..."
pm2 start ecosystem.config.js

# 10. Save PM2 configuration
pm2 save

# 11. Setup PM2 startup script
pm2 startup | grep "sudo" | bash || true

print_status "Deployment completed!"
echo ""
echo "🎉 Your STAR Solutions Enterprise Portal is now running!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your actual configuration: nano .env"
echo "2. Restart the application: pm2 restart starportal"
echo "3. Check application status: pm2 status"
echo "4. View logs: pm2 logs starportal"
echo ""

if command -v nginx &> /dev/null && [[ $configure_nginx =~ ^[Yy]$ ]]; then
    echo "🌐 Your portal should be accessible at: http://$server_name"
else
    echo "🌐 Your portal should be accessible at: http://localhost:3000"
fi

echo ""
echo "📖 For detailed instructions, see DEPLOYMENT_GUIDE.md"
echo ""
print_status "Deployment script completed successfully!"