FROM node:18-alpine

# Set working directory
WORKDIR /app/demo-suite-frontend

# Copy package.json and package-lock.json if they exist (for caching)
COPY package*.json ./

# Install dependencies
RUN npm install -g @angular/cli && npm ci

# Copy the rest of the project files
COPY . .
RUN chmod +x ./entrypoint.sh

# Start Angular development server
ENTRYPOINT ["/app/demo-suite-frontend/entrypoint.sh"]