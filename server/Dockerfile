# Environment
FROM node:18-alpine

# Working Directory
WORKDIR /app

# Dependencies
COPY package*.json ./
RUN npm install --production

# Application Code
COPY . .

# Environment Variables (can be overridden)
ENV PORT=5000
ENV NODE_ENV=production

# Expose Port
EXPOSE 5000

# Start Application
CMD ["node", "index.js"]
