# Vercel Deployment Guide

## Prerequisites

- Vercel account (https://vercel.com)
- Git repository pushed to GitHub
- Environment variables configured

## Deployment Steps

### 1. Configure Environment Variables on Vercel

When deploying to Vercel, add these environment variables in your Vercel project settings:

```
MONGODB_URI = your_mongodb_connection_string
JWT_SECRET = your_jwt_secret_key
CLOUDINARY_CLOUD_NAME = your_cloudinary_name
CLOUDINARY_API_KEY = your_cloudinary_api_key
CLOUDINARY_API_SECRET = your_cloudinary_api_secret
NODE_ENV = production
CLIENT_URL = https://your-domain.vercel.app
```

### 2. Deploy via GitHub

1. Push your code to GitHub account
2. Go to https://vercel.com/new
3. Import your Chat_Clone repository
4. Select the root directory as the project root
5. Add the environment variables listed above
6. Click "Deploy"

### 3. Verify Deployment

After deployment:

- Visit your Vercel domain to see the chat application
- Test login/signup functionality
- Send test messages to verify socket.io connection
- Check Vercel logs for any errors

## Important Notes

### For Production

- **CLIENT_URL** in Vercel environment must match your actual deployed domain
- The server automatically serves the built React client from `client/dist/`
- All API routes are prefixed with `/api/` and routed to the Express server
- Socket.io connections work through the same domain (no CORS issues)

### Build Configuration

- **buildCommand**: `npm run build` (installs dependencies for both client and server, builds React client)
- **outputDirectory**: `client/dist` (where Vite builds the React app)
- **Function Runtime**: Node.js 18.x

### File Structure for Production

```
/
├── server/
│   ├── index.js          (Entry point - started by Vercel)
│   └── src/
├── client/
│   └── dist/             (Built React app served by server)
└── vercel.json           (Deployment configuration)
```

## Troubleshooting

### "Command not found" Errors

- Ensure `concurrently` and other dependencies are proper `dependencies` (not `devDependencies`)

### Database Connection Issues

- Verify MONGODB_URI is correct and accessible from Vercel's IP
- Check MongoDB Atlas IP whitelist includes Vercel IPs

### CORS/Socket.io Issues

- Ensure CLIENT_URL environment variable matches your deployed domain
- The server CORS is configured to accept requests from CLIENT_URL

### Static Files Not Loading

- Build must complete successfully (`npm run build`)
- Server must have `client/dist/index.html` available
- Check Vercel logs for build errors

## Local Testing Before Deployment

```bash
# Install all dependencies
npm install --prefix server
npm install --prefix client

# Build for production
npm run build

# Run production server (serves client dist + API)
npm run start --prefix server
```

Then visit `http://localhost:5000` to test the full stack.

## Contact Support

If you encounter issues:

1. Check Vercel project logs: https://vercel.com/dashboard
2. Verify all environment variables are set correctly
3. Ensure MongoDB connection is working
4. Check browser console for client-side errors
5. Check server logs for API errors
