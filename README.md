# Clinic Booking Platform - Admin & Doctor Frontend

Giao diện quản trị và phòng khám dành cho **Quản trị viên (ADMIN)** và **Bác sĩ (DOCTOR)** thuộc nền tảng Đặt lịch hẹn khám bệnh trực tuyến, được phát triển bằng **React 19**, **Vite 8**, **TypeScript**, **Tailwind CSS v4**, **Zustand** và **shadcn/ui**.

---

## 1. Yêu cầu môi trường & Cài đặt (Dev local)

### Yêu cầu tiên quyết:
- **Node.js**: Phiên bản `^20.19.0` hoặc `>=22.12.0` (khuyên dùng **Node 22 LTS** đồng bộ với CI).
- **Trình quản lý gói**: `npm`.

### Cài đặt dependencies:
```bash
npm ci
```
*(Hoặc `npm install` nếu bạn thêm/cập nhật package mới).*

---

## 2. Cấu hình biến môi trường (`.env`)

1. Sao chép file mẫu `.env.example` thành `.env` ở thư mục gốc của dự án:
   ```bash
   cp .env.example .env
   ```
2. Kiểm tra nội dung cấu hình trỏ tới Backend:
   ```env
   # URL của Backend API Server
   VITE_API_URL=http://localhost:8080
   NEXT_PUBLIC_API_URL=http://localhost:8080

   # Tên hệ thống (Tùy chọn)
   VITE_APP_NAME="MediCare Clinic Platform"

   # Chế độ môi trường (development / production)
   VITE_ENV=development
   ```

---

## 3. Lưu ý Backend & Tài liệu Swagger API

- **Tài liệu API Swagger:** `http://localhost:8080/api-docs/#/`

> [!IMPORTANT]
> **LƯU Ý DÀNH CHO TEAM:**
> Cần **khởi động Backend Server ở cổng `8080` trước** khi đăng nhập hoặc thao tác dữ liệu từ Admin/Doctor Frontend (dù chạy bằng `npm run dev` hay Docker).

---

## 4. Các lệnh phát triển dự án

| Lệnh | Mục đích |
| :--- | :--- |
| `npm run dev` | Khởi chạy dev server (mặc định tại `http://localhost:5173`) |
| `npm run lint` | Kiểm tra chuẩn mã nguồn và React Hooks với ESLint |
| `npx tsc -b --noEmit` | Kiểm tra kiểu dữ liệu TypeScript toàn dự án |
| `npm run build` | Kiểm tra TypeScript và biên dịch production vào thư mục `dist/` |
| `npm run preview` | Xem trước bản build production tại local |

---

## 5. Chạy nhanh bằng Docker & GitHub Packages (`ghcr.io`)

Dự án đã tích hợp CD tự động đóng gói Docker image (`Nginx` phục vụ static SPA tại cổng `80`, map ra cổng `5173`) mỗi khi merge vào `main`.

### Cách 1: Kéo image đã build sẵn từ GitHub Packages (không cần cài Node.js hay build lại)

- **Nếu đã clone repo (khuyên dùng):**
  ```bash
  docker compose pull
  docker compose up -d
  ```
- **Nếu KHÔNG clone repo (chạy thẳng bằng 1 container Docker):**
  ```bash
  docker pull ghcr.io/clinic-booking-platform/clinic-booking-platform-frontend:latest
  docker rm -f clinic-admin-frontend
  docker run -d --name clinic-admin-frontend -p 5173:80 ghcr.io/clinic-booking-platform/clinic-booking-platform-frontend:latest
  ```
- Truy cập giao diện tại: **`http://localhost:5173`**

> [!NOTE]
> - Nếu Package `clinic-booking-platform-frontend` trên GitHub đang đặt ở chế độ **Public**: chạy trực tiếp không cần đăng nhập.
> - Nếu Package đặt ở chế độ **Private**: mỗi máy cần tạo **Personal Access Token (classic)** với quyền `read:packages` và đăng nhập **1 lần duy nhất**:
>   ```bash
>   docker login ghcr.io -u <github-username>
>   ```

### Cách 2: Build Docker từ source code local (khi test code đang dev trên `develop` / `feature/*`)
```bash
git pull
docker compose up --build -d
```

---

## 6. Quy trình Git & CI/CD

### Luồng nhánh làm việc
1. Tách nhánh mới từ `develop`:
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/ten-tinh-nang
   ```
2. Trước khi push, chạy kiểm tra tại máy để đảm bảo CI xanh:
   ```bash
   npm run lint
   npx tsc -b --noEmit
   npm run build
   ```
3. Push nhánh `feature/...` lên GitHub và tạo **Pull Request ➔ `develop`**.
4. Khi sẵn sàng phát hành, tạo **Pull Request từ `develop` ➔ `main`**.

### GitHub Actions Workflows
- **CI (`.github/workflows/ci.yml`):** Tự động chạy trên mọi `push` và `pull_request` vào `develop` và `main` với job **`Lint, Typecheck & Build`** (`npm ci` ➔ `npm run lint` ➔ `npx tsc -b --noEmit` ➔ `npm run build`).
- **CD (`.github/workflows/cd.yml`):** Tự động kích hoạt khi `CI` thành công trên nhánh `main` (`push`), build Docker image từ `Dockerfile` và đẩy lên `ghcr.io/clinic-booking-platform/clinic-booking-platform-frontend` với 2 tag `:latest` và `:sha-<7-ký-tự>`.

---

## 7. Cấu trúc thư mục dự án

```text
├── .github/
│   └── workflows/
│       ├── ci.yml          # Workflow kiểm tra Lint, Typecheck & Build
│       └── cd.yml          # Workflow build & push Docker image lên GHCR
├── public/                 # Tài nguyên tĩnh
├── src/
│   ├── assets/             # Hình ảnh, font, icon nội bộ
│   ├── components/         # Component dùng chung & theo phân hệ (admin, doctor, ui)
│   ├── config/             # Cấu hình điều hướng (navigation, roles)
│   ├── hooks/              # Custom React hooks
│   ├── layouts/            # Layout khung giao diện Admin/Doctor
│   ├── lib/                # Tiện ích helper
│   ├── pages/              # Các màn hình theo role (admin, doctor, auth)
│   ├── router/             # Cấu hình định tuyến React Router & ProtectedRoute
│   ├── services/           # Axios client & các module gọi API
│   ├── stores/             # Quản lý state toàn cục (Zustand)
│   ├── types/              # Định nghĩa TypeScript types/interfaces
│   ├── App.tsx             # Root component
│   └── main.tsx            # Entry point ứng dụng
├── .dockerignore           # Loại trừ file thừa khi đóng gói Docker
├── .env.example            # Mẫu biến môi trường
├── docker-compose.yml      # Cấu hình chạy container local/production
├── Dockerfile              # Multi-stage build (Node 22 + Nginx 1.27 Alpine)
├── nginx.conf              # Cấu hình Nginx fallback SPA & cache static assets
├── package.json            # Dependencies & scripts
└── README.md               # Tài liệu hướng dẫn dự án
```
