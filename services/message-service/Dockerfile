# Use official Node image
FROM node:18

# Create working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy project files
COPY . .

# Expose service port
EXPOSE 5008

# Start service
CMD ["npm", "run", "dev"]