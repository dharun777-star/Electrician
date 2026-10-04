# 🚀 Production Deployment Guide
## R. NIPEKSHA — Electrician Management Portal
**Owner: J. RAJAMANICKAM**

The application is structured as a **single production-grade deployable container**:
- **Frontend:** React 18 + Vite (pre-built and served directly by Spring Boot)
- **Backend:** Spring Boot 3.3.4 (Java 21) REST API + Static Web Server
- **Database:** MySQL 8.0 (Asia/Kolkata timezone support)

---

## ⚡ Choose Your Deployment Strategy

| Platform | Difficulty | Estimated Cost | Best For |
| :--- | :--- | :--- | :--- |
| **Option 1: Railway** | ⭐ Very Easy | Free / ~$5/mo | Fastest full cloud deployment with built-in managed MySQL |
| **Option 2: Render** | ⭐ Easy | Free tier available | Zero-maintenance cloud hosting with automatic GitHub deployments |
| **Option 3: VPS / Cloud VM (AWS EC2, DigitalOcean, Hostinger)** | ⭐⭐ Intermediate | $4 - $6/mo | Full control, custom domain (e.g. `portal.rnipeksha.com`), Docker Compose |
| **Option 4: Local Shop PC / Cloudflare Tunnel** | ⭐ Easy | 100% Free | Run on the office PC with free HTTPS access from anywhere |

---

## 🟢 Option 1: Deploy on Railway (Recommended & Fastest)

Railway supports both Dockerized Spring Boot and MySQL databases in the same project with 1-click linking.

### Step 1: Push Code to GitHub
```bash
git init
git add .
git commit -m "feat: production ready electrician management system"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/electrician-management.git
git push -u origin main
```

### Step 2: Create Railway Project
1. Go to [railway.app](https://railway.app) and sign in with GitHub.
2. Click **"New Project"** ➔ **"Provision MySQL"**.
3. In the same project canvas, click **"New"** ➔ **"GitHub Repo"** ➔ Select your repository.
4. Railway will automatically detect the root `Dockerfile` and begin building.

### Step 3: Link Environment Variables
In your web service settings on Railway, go to **Variables** and set:
```env
SPRING_APPLICATION_NAME=electrician-management-system
DATABASE_URL=jdbc:mysql://${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}/${{MySQL.MYSQLDATABASE}}?useSSL=false&serverTimezone=Asia/Kolkata&allowPublicKeyRetrieval=true&createDatabaseIfNotExist=true
DATABASE_USERNAME=${{MySQL.MYSQLUSER}}
DATABASE_PASSWORD=${{MySQL.MYSQLPASSWORD}}
JWT_SECRET=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
TZ=Asia/Kolkata
```
5. Click **Settings** ➔ **Generate Domain**.
6. Your portal is live on `https://your-app.up.railway.app` with automatic HTTPS!

---

## 🔵 Option 2: Deploy on Render

### Step 1: Create a MySQL Database
Render offers PostgreSQL by default; for MySQL, you can use:
- **Aiven Cloud MySQL** (Free tier available at [aiven.io](https://aiven.io)) OR
- **Clever Cloud MySQL** ([clever-cloud.com](https://clever-cloud.com))

### Step 2: Create Web Service on Render
1. Go to [render.com](https://render.com) and log in.
2. Click **New +** ➔ **Web Service**.
3. Connect your GitHub repository.
4. Select **Docker** as the Runtime (Render will automatically pick up `Dockerfile`).
5. Choose region **Singapore** (lowest latency for India).
6. Under **Environment Variables**, add:
   * `DATABASE_URL`: `jdbc:mysql://<HOST>:<PORT>/<DATABASE>?useSSL=false&serverTimezone=Asia/Kolkata&allowPublicKeyRetrieval=true`
   * `DATABASE_USERNAME`: `<YOUR_MYSQL_USER>`
   * `DATABASE_PASSWORD`: `<YOUR_MYSQL_PASSWORD>`
   * `JWT_SECRET`: `404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970`
   * `TZ`: `Asia/Kolkata`
7. Click **Create Web Service**. Render builds and deploys your application on `https://your-service.onrender.com`.

---

## 🟡 Option 3: Self-Hosted VPS (AWS EC2 / DigitalOcean / Ubuntu)

Using the included `docker-compose.yml`, you can run MySQL and the application with a single command.

### Step 1: Connect to your Server
```bash
ssh ubuntu@YOUR_SERVER_IP
```

### Step 2: Install Docker & Docker Compose
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

### Step 3: Clone & Run
```bash
git clone https://github.com/YOUR_USERNAME/electrician-management.git
cd electrician-management

# Launch both MySQL and Web App in the background
docker compose up -d --build
```

### Step 4: Verify Containers
```bash
docker compose ps
```
The application is now accessible at `http://YOUR_SERVER_IP:8080`.

### Step 5: (Optional) Custom Domain & SSL with Nginx
```nginx
# /etc/nginx/sites-available/electrician.conf
server {
    server_name portal.rnipeksha.com;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
Run `sudo certbot --nginx -d portal.rnipeksha.com` for free automatic SSL.

---

## 🟣 Option 4: Local Shop PC with Cloudflare Tunnel (100% Free)

If you have a desktop PC in the shop or office running Windows:

1. **Keep Local Servers Running:**
   * Backend is running on port `8080`.
   * MySQL is running locally on port `3306`.
2. **Download Cloudflare Tunnel (cloudflared):**
   * Download `cloudflared.exe` from [Cloudflare](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/).
3. **Expose with 1 Command:**
   ```powershell
   cloudflared tunnel --url http://localhost:8080
   ```
4. Cloudflare will output a public HTTPS link (e.g., `https://random-name.trycloudflare.com`) that you can open from any mobile phone or computer anywhere in the world!

---

## 🔑 Default Administrator Credentials

* **URL:** `/`
* **Username:** `admin`
* **Password:** `admin123`
* *Note: Passwords can be changed directly inside the Settings page (`/settings`).*
