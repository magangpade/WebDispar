# 🚀 Panduan Deployment Produksi Web Dinas Pariwisata Sulteng (VPS Kominfo)

Panduan konfigurasi server VPS produksi menggunakan Linux Ubuntu, Nginx, PM2, dan MySQL sesuai standar keamanan portal pemerintah (`.go.id` / Kominfo).

---

## 1. Spesifikasi Server VPS (Rekomendasi Pengajuan ke Diskominfo)

| Komponen | Minimal (Cukup Jalan) | Rekomendasi Ideal (Aman untuk Publik & Event Besar) |
| :--- | :--- | :--- |
| **CPU** | 2 vCPU | **4 vCPU** |
| **RAM** | 4 GB | **8 GB** |
| **Storage** | 50 GB SSD | **100 GB SSD / NVMe** (wajib SSD, bukan HDD) |
| **Sistem Operasi** | Ubuntu Server 22.04 LTS | **Ubuntu Server 22.04 LTS / 24.04 LTS** |
| **Firewall** | Buka port `80`, `443` (publik), `22` (khusus VPN/IP admin) | Tutup port `3306` (MySQL) & `5000` (Node.js) dari publik |

---

## 2. Instalasi Kebutuhan Pokok
```bash
# Update repository
sudo apt update && sudo apt upgrade -y

# Install Node.js (v20 LTS), Nginx, MySQL 8, dan Certbot SSL
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs nginx mysql-server certbot python3-certbot-nginx

# Install PM2 Process Manager
sudo npm install -g pm2
```

---

## 3. Konfigurasi Database MySQL & Migrasi Lengkap
```bash
sudo mysql
```
```sql
CREATE DATABASE sulteng_tourism CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'dispar_admin'@'localhost' IDENTIFIED BY 'GantiDenganPasswordKuat2026!';
GRANT ALL PRIVILEGES ON sulteng_tourism.* TO 'dispar_admin'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

Import skema, data awal, tabel tema/slider, serta index performa:
```bash
mysql -u dispar_admin -p sulteng_tourism < database/sulteng_tourism.sql
cd backend
node scripts/migrate_admin_theme_slider.js
node scripts/add_performance_indexes.js
```

> ⚠️ **WAJIB SEBELUM GO-LIVE:** Segera login ke `/portal-internal-dispar/login` dan **ganti password akun `admin` (superadmin)** dengan password kuat minimal 12 karakter, lalu hapus file `backend/scripts/reset_admin.js` di server produksi.

---

## 4. Konfigurasi `.env` Produksi, Build Frontend & Menjalankan Backend

Buat file `/var/www/pariwisata/backend/.env` (berdasarkan `.env.example`):
```env
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://pariwisata.sultengprov.go.id
DB_HOST=localhost
DB_PORT=3306
DB_USER=dispar_admin
DB_PASSWORD=GantiDenganPasswordKuat2026!
DB_NAME=sulteng_tourism
DB_POOL_LIMIT=20
DB_QUEUE_LIMIT=100
JWT_SECRET=<hasil_node_-e_crypto.randomBytes(48).toString('hex')>
```

Jalankan backend (PM2 mode single-instance/fork agar in-memory cache konsisten) dan build frontend:
```bash
# Backend
cd /var/www/pariwisata/backend
npm ci --omit=dev
NODE_ENV=production pm2 start server.js --name "dispar-backend"
pm2 save
pm2 startup

# Frontend
cd /var/www/pariwisata/frontend
npm ci
npm run build
```

---

## 5. Konfigurasi Nginx Reverse Proxy, Security Headers & SSL
Edit file `/etc/nginx/sites-available/pariwisata`:
```nginx
server {
    listen 80;
    server_name pariwisata.sultengprov.go.id;

    # Sembunyikan versi Nginx & izinkan upload hingga 10MB (sesuai batas backend)
    server_tokens off;
    client_max_body_size 10M;

    # Kompresi Gzip untuk mempercepat muat halaman
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml image/svg+xml;

    # Security Headers standar portal pemerintah
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
    add_header Content-Security-Policy "default-src 'self'; img-src 'self' data: blob: https:; font-src 'self' data: https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline'; connect-src 'self' https:; frame-src 'self' https://www.youtube.com https://www.google.com;" always;

    # Frontend React Build
    root /var/www/pariwisata/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache agresif untuk bundle hasil build Vite
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Cache moderat untuk aset gambar statis
    location /images/ {
        expires 7d;
        add_header Cache-Control "public";
    }

    # Backend API Proxy (WAJIB teruskan IP asli klien agar rate-limit & statistik akurat)
    location /api/ {
        proxy_pass http://127.0.0.1:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 60s;
    }

    # Uploads Media (amankan MIME sniffing)
    location /uploads/ {
        alias /var/www/pariwisata/backend/uploads/;
        expires 7d;
        add_header X-Content-Type-Options "nosniff" always;
    }
}
```

Aktifkan konfigurasi dan pasang SSL HTTPS:
```bash
sudo ln -s /etc/nginx/sites-available/pariwisata /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d pariwisata.sultengprov.go.id
```

---

## 6. Integrasi Domain & Checklist Keamanan Diskominfo
1. **A-Record DNS:** Arahkan `pariwisata.sultengprov.go.id` ke IP Publik VPS (atau melalui Reverse Proxy/WAF Diskominfo).
2. **Verifikasi Health Check:** Pastikan `https://pariwisata.sultengprov.go.id/api/health` mengembalikan `{"status":"ok","database":"ok"}`.
3. **Backup Otomatis:** Jadwalkan `mysqldump` harian via cron + snapshot VM mingguan dari Diskominfo.
4. **Firewall (UFW):**
   ```bash
   sudo ufw allow OpenSSH
   sudo ufw allow 'Nginx Full'
   sudo ufw enable
   ```
