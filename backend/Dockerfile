FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY . .
EXPOSE 3000
# Tạo bảng, nạp dữ liệu mẫu nếu DB còn trống, rồi chạy API
CMD ["sh", "-c", "node src/scripts/migrate.js && node src/scripts/seed.js --if-empty && node src/server.js"]
