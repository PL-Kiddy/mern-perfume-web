# MERN Perfume Project

Dự án fullstack quản lý nước hoa: **MongoDB + Express + React + Node.js**.

---

## Yêu cầu

- **Node.js** (khuyến nghị v18+)
- **MongoDB** (local hoặc MongoDB Atlas)
- **npm** hoặc **yarn**

---

## Bước 1: Cấu hình Backend (Server)

### 1.1. Cài đặt dependency

```bash
cd server
npm install
```

### 1.2. Tạo file biến môi trường

Tạo file `server/.env` với nội dung (xem mẫu tại `server/.env.example`):

```env
MONGO_URI=mongodb://localhost:27017/mern-perfume
JWT_SECRET=your-secret-key-here
PORT=5000
```

- **MONGO_URI**: Chuỗi kết nối MongoDB.  
  - Local: `mongodb://localhost:27017/mern-perfume`  
  - Atlas: `mongodb+srv://<user>:<password>@cluster.xxxxx.mongodb.net/mern-perfume?retryWrites=true&w=majority`
- **JWT_SECRET**: Chuỗi bí mật dùng ký JWT (đổi thành giá trị bất kỳ, giữ bí mật).
- **PORT**: Cổng chạy API (mặc định 5000).

### 1.3. (Tùy chọn) Tạo tài khoản Admin và User mẫu

**Tạo Admin** (đăng nhập với quyền quản trị):

```bash
cd server
node createAdmin.js
```

**Tạo User mẫu** (đăng nhập với quyền thành viên, dùng test):

```bash
cd server
node createSampleUser.js
```

---

## Bước 2: Chạy Backend

```bash
cd server
npm run dev
```

- Server chạy tại: **http://localhost:5000**
- API gốc: **http://localhost:5000/api/...**
- Dùng `npm start` nếu muốn chạy không auto-reload.

---

## Bước 3: Cấu hình & Chạy Frontend (Client)

Mở **terminal thứ hai** (giữ server đang chạy).

### 3.1. Cài đặt dependency

```bash
cd client
npm install
```

### 3.2. Chạy React

```bash
cd client
npm start
```

- Ứng dụng mở tại: **http://localhost:3000**
- Frontend gọi API tại `http://localhost:5000` (đã cấu hình trong code).

---

## Tóm tắt lệnh chạy nhanh

**Terminal 1 – Backend:**

```bash
cd server
npm install
# Tạo file .env (MONGO_URI, JWT_SECRET, PORT)
node createAdmin.js   # (tùy chọn)
npm run dev
```

**Terminal 2 – Frontend:**

```bash
cd client
npm install
npm start
```

Sau đó truy cập **http://localhost:3000** để dùng web, **http://localhost:5000** để kiểm tra API.

---

## Tài khoản đăng nhập

Sau khi chạy script tạo tài khoản mẫu (xem mục 1.3):

| Vai trò | Email             | Mật khẩu  | Cách tạo        |
|--------|-------------------|-----------|------------------|
| **Admin**  | admin@example.com | admin123  | `node createAdmin.js`     |
| **User**   | user@example.com  | user123   | `node createSampleUser.js` |

**User thường** cũng có thể tự đăng ký qua trang **Register** (http://localhost:3000/register).

---

## Cấu trúc thư mục

```
mern-perfume-project/
├── client/          # React frontend (port 3000)
├── server/          # Express API (port 5000)
│   ├── .env         # Biến môi trường (tự tạo)
│   ├── createAdmin.js
│   ├── server.js
│   ├── models/
│   ├── routes/
│   └── middleware/
└── README.md
```
