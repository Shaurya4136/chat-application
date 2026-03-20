# Use official Node image
FROM node:18

# Set working directory inside container
WORKDIR /app

# Copy package files first
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy entire project
COPY . .

# Expose service port
EXPOSE 5006

# Start service
CMD ["npm", "run", "dev"]