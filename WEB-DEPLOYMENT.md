# STIG Viewer - Web Deployment

The STIG Viewer can be run as a web application accessible via browser.

## Development Mode

Start the development server on port 3000:

```bash
npm run dev:web
```

The server will be accessible at:
- Local: http://localhost:3000/
- Network: http://YOUR_IP:3000/

## Production Build

Build the static web application:

```bash
npm run build:web
```

This creates a `dist-web` directory with static files that can be served by any web server.

Preview the production build:

```bash
npm run preview:web
```

## Deploying to Production

### Option 1: Static File Server

After building, serve the `dist-web` directory with any static file server:

**Using Node.js serve:**
```bash
npx serve dist-web -l 3000
```

**Using Python:**
```bash
cd dist-web
python3 -m http.server 3000
```

**Using Nginx:**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/stigviewer/dist-web;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Option 2: Docker

Create a `Dockerfile`:

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build:web

FROM nginx:alpine
COPY --from=builder /app/dist-web /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Option 3: Cloud Platforms

The `dist-web` directory can be deployed to:
- **Netlify**: Drag and drop the `dist-web` folder
- **Vercel**: `vercel --prod dist-web`
- **GitHub Pages**: Copy `dist-web` contents to `gh-pages` branch
- **AWS S3 + CloudFront**: Upload to S3 bucket with static website hosting

## Differences from Desktop Version

The web version:
- ✅ Uses browser file picker dialogs instead of native OS dialogs
- ✅ Downloads files directly to browser's download folder
- ✅ No keyboard shortcuts from menu (use browser's native shortcuts)
- ✅ All STIG/CKL/CKLB functionality works identically
- ❌ No native window menus (File, View, Help)
- ❌ No system tray integration

## Security Considerations

When deploying to production:
1. Use HTTPS (required for file system access API in some browsers)
2. Set appropriate CORS headers if serving API endpoints
3. Consider authentication if hosting sensitive STIG data
4. The CSP in index.html may need adjustment for your environment

## Port Configuration

To change the default port (3000), edit `vite.web.config.ts`:

```typescript
server: {
  port: 8080,  // Your desired port
  host: '0.0.0.0'
}
```
