#!/bin/bash
# Exit on any error
set -e

echo "Starting Deployment for Prompt Pro..."

# 1. Install System Dependencies
echo "Installing Node.js, Nginx, and PM2..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs nginx certbot python3-certbot-nginx
sudo npm install -g pm2 typescript

# 2. Setup Server (Backend)
echo "Setting up Server..."
cd /var/www/prompt-pro/server
npm install
npm run build

# 3. Setup Client (Frontend)
echo "Setting up Client..."
cd /var/www/prompt-pro/client
npm install
npm run build

# 4. Start PM2 Backend
echo "Starting Backend via PM2..."
cd /var/www/prompt-pro
pm2 start ecosystem.config.js
pm2 save
pm2 startup | grep "sudo env" | bash || true

# 5. Configure Nginx
echo "Configuring Nginx..."
# Remove default nginx config if exists
sudo rm -f /etc/nginx/sites-enabled/default
# Copy our custom config
sudo cp /var/www/prompt-pro/nginx.conf /etc/nginx/sites-available/prompt-pro.conf
sudo ln -sf /etc/nginx/sites-available/prompt-pro.conf /etc/nginx/sites-enabled/prompt-pro.conf
# Test and reload nginx
sudo nginx -t
sudo systemctl reload nginx

echo "Deployment finished! Next steps:"
echo "1. Edit /var/www/prompt-pro/nginx.conf to set your actual duckdns domain."
echo "2. Reload nginx: sudo systemctl reload nginx"
echo "3. Run certbot for SSL: sudo certbot --nginx -d your-domain.duckdns.org"
