# TRAVELMASTER/Dockerfile

# 1) Build the React app
FROM node:18 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Build-time env: REACT_APP_API_URL (used by Create React App if present)
ARG REACT_APP_API_URL=http://backend:8080
ENV REACT_APP_API_URL=$REACT_APP_API_URL
RUN npm run build

# 2) Serve with nginx
FROM nginx:stable-alpine
COPY --from=build /app/build /usr/share/nginx/html

# (optional) copy a custom nginx config that handles SPA routing
# COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx","-g","daemon off;"]
