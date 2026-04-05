# TypeScript API Boilerplate

![TypeScript](https://img.shields.io/badge/TypeScript-5.9+-3178c6?style=flat-square&logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=node.js)
![Express](https://img.shields.io/badge/Express-5.2+-000000?style=flat-square&logo=express)
![Prisma](https://img.shields.io/badge/Prisma-7.4+-2D3748?style=flat-square&logo=prisma)
![License](https://img.shields.io/badge/License-ISC-blue?style=flat-square)

Boilerplate profesional untuk membangun REST API yang scalable dan maintainable dengan menerapkan prinsip **Clean Architecture** dan **Domain-Driven Design (DDD)** menggunakan Node.js dan TypeScript.

## 🌟 Fitur Utama

- ✅ **Clean Architecture** - Pemisahan concern yang jelas dengan layer-based architecture
- ✅ **Domain-Driven Design (DDD)** - Fokus pada business logic dengan entities dan repositories
- ✅ **TypeScript** - Type-safe development dengan strict mode
- ✅ **Express.js** - Framework HTTP yang minimal dan flexible
- ✅ **Prisma ORM** - Type-safe database access dan auto-generated client
- ✅ **Zod Validation** - Runtime type checking dan validation
- ✅ **JWT Authentication** - Token-based authentication dengan refresh token
- ✅ **Rate Limiting** - Built-in rate limiter dengan Redis support
- ✅ **Winston Logger** - Logging yang powerful dengan multiple transports
- ✅ **Email Service** - Integration dengan Nodemailer untuk email notifications
- ✅ **File Upload** - Support untuk local storage dan AWS S3
- ✅ **Error Handling** - Centralized error handling dengan custom error types
- ✅ **Dependency Injection** - TSyringe untuk IoC container
- ✅ **Environment Configuration** - Zod-validated environment variables
- ✅ **Redis Integration** - Untuk caching dan session management

## 📋 Daftar Isi

- [Prasyarat](#-prasyarat)
- [Instalasi](#-instalasi)
- [Struktur Project](#-struktur-project)
- [Penjelasan Layer](#-penjelasan-layer)
- [Menjalankan Project](#-menjalankan-project)
- [API Documentation](#-api-documentation)
- [Contributing](#-contributing)
- [Author](#-author)
- [Support](#-support)

## 🔧 Prasyarat

- Node.js >= 20.x
- npm atau yarn
- MySQL 8.0+ (atau MariaDB)
- Redis (untuk token storage & rate limiting)

## 📦 Instalasi

### 1. Clone Repository

```bash
git clone https://github.com/alfianyulianto/typescript-api-boilerplate.git
cd typescript-api-boilerplate
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment

```bash
cp .env.example .env
```

Edit file `.env` dengan konfigurasi Anda:

```env
APP_NAME="YOUR APP NAME"
APP_ENV=development
APP_PORT=3000
APP_BASE_URL=http://127.0.0.1
APP_TIMEZONE=Asia/Jakarta

FRONTEND_BASE_URL=http://localhost:3000

DATABASE_USER=root
DATABASE_PASSWORD=your_password
DATABASE_NAME=typescript_api
DATABASE_HOST=localhost
DATABASE_PORT=3306

JWT_EXPIRE_DURATION=3600000
JWT_REFRESH_EXPIRE_DURATION=604800000

REDIS_URL=redis://default:@localhost:6379

STORAGE_TYPE=local

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_FROM=noreply@example.com

TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
```

### 4. Setup Database

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Seed database (optional)
npx prisma db seed
```

### 5. Generate JWT Keys

```bash
npm run generate:keys
```

Keys akan disimpan di folder `/keys`:
- `private.key` - Private key untuk signing tokens
- `public.key` - Public key untuk verifying tokens

## 🏗️ Struktur Project

```
typescript-api-boilerplate/
├── src/
│   ├── main.ts                       # Entry point aplikasi
│   ├── application/                  # Application layer (Use Cases)
│   │   ├── dtos/                     # Data Transfer Objects
│   │   │   ├── user.dto.ts
│   │   │   ├── auth.dto.ts
│   │   │   └── mappers/              # Mapper untuk transformasi data
│   │   ├── ports/                    # Interfaces untuk external services
│   │   │   ├── auth-service.interface.ts
│   │   │   ├── email-service.interface.ts
│   │   │   └── unit-of-work.interface.ts
│   │   └── usecases/                 # Business logic / Use cases
│   │       ├── auth/
│   │       ├── account/
│   │       └── user/
│   ├── domain/                       # Domain layer (Business Rules)
│   │   ├── entities/                 # Domain entities
│   │   │   └── user.entity.ts
│   │   └── repositories/             # Repository interfaces
│   │       └── user.repository.ts
│   ├── infrastructure/               # Infrastructure layer (External services)
│   │   ├── auth/
│   │   │   └── jwt.service.ts       # JWT token service
│   │   ├── database/
│   │   │   ├── prisma/              # Prisma client & configuration
│   │   │   └── repositories/        # Repository implementations
│   │   ├── email/                   # Email service implementation
│   │   ├── express/                 # Express app configuration
│   │   ├── logger/                  # Logging configuration (Winston)
│   │   ├── ratelimit/               # Rate limiting setup
│   │   └── redis/                   # Redis client & service
│   ├── presentation/                 # Presentation layer (HTTP)
│   │   ├── http/
│   │   │   ├── controllers/         # Request handlers
│   │   │   ├── middleware/          # Express middleware
│   │   │   ├── responses/           # Response formatters
│   │   │   └── routes/              # Route definitions
│   │   └── validators/              # Input validation schemas (Zod)
│   ├── shared/                      # Shared utilities & types
│   │   ├── errors/                  # Custom error classes
│   │   ├── types/                   # Global type definitions
│   │   └── utils/                   # Utility functions
│   └── config/                      # Configuration management
│       └── env.ts                   # Environment variables validation
├── prisma/                           # Prisma ORM
│   ├── schema.prisma                # Database schema
│   ├── seed.ts                      # Database seeding script
│   └── migrations/                  # Database migrations
├── generated/                        # Generated code
│   └── prisma/                      # Auto-generated Prisma types
├── keys/                             # JWT keys
│   ├── private.key
│   └── public.key
├── uploads/                          # File uploads storage
├── docs/                             # Documentation
├── package.json
├── tsconfig.json
└── babel.config.json
```

## 📚 Penjelasan Layer

### 1. **Presentation Layer** (`src/presentation/`)

**Tujuan:** Menangani HTTP requests/responses dan validasi input

**Komponen:**
- **Controllers** - Menghandle HTTP requests dan memanggil use cases
- **Routes** - Mendefinisikan endpoint API
- **Middleware** - Validasi, authentication, error handling, dll
- **Validators** - Schema validasi input menggunakan Zod
- **Responses** - Format response yang konsisten

**Contoh Flow:**
```
HTTP Request → Router → Middleware (Validation) → Controller → UseCase
```

### 2. **Application Layer** (`src/application/`)

**Tujuan:** Mengimplementasikan business logic dan orchestration

**Komponen:**
- **Use Cases** - Mewakili setiap aksi bisnis (login, register, create user, dll)
- **DTOs** - Data structures untuk input/output
- **Mappers** - Transformasi data antara layer
- **Ports (Interfaces)** - Abstraksi untuk external services

**Karakteristik:**
- Independent terhadap frameworks
- Fokus pada business rules
- Tidak tahu tentang database, HTTP, atau UI

### 3. **Domain Layer** (`src/domain/`)

**Tujuan:** Mengimplementasikan core business rules dan entities

**Komponen:**
- **Entities** - Objects dengan identity yang merepresentasikan core business concepts
- **Value Objects** - Immutable objects yang hanya punya value
- **Repository Interfaces** - Contracts untuk data access

**Karakteristik:**
- **Pure Business Logic** - No frameworks, no libraries
- **Language of Business** - Menggunakan ubiquitous language
- **Validation Rules** - Business rules di dalam entities
- **Self-contained** - Bisa di-reuse dalam berbagai konteks

### 4. **Infrastructure Layer** (`src/infrastructure/`)

**Tujuan:** Mengimplementasikan technical concerns dan external integrations

**Komponen:**
- **Database** - Prisma ORM dan repository implementations
- **Auth** - JWT token generation dan verification
- **Email** - SMTP configuration dan email service
- **Logger** - Winston logging configuration
- **Redis** - Redis client untuk caching dan rate limiting
- **Express** - Express app setup dan configuration

**Karakteristik:**
- Implementasi concrete dari port/interfaces
- Dependency terhadap external libraries
- Bisa di-replace tanpa mengubah business logic

### 5. **Shared Layer** (`src/shared/`)

**Tujuan:** Menyediakan utility, error handling, dan type definitions yang digunakan di semua layer

**Komponen:**
- **Errors** - Custom error classes
- **Utils** - Helper functions
- **Types** - Global type definitions

## ▶️ Menjalankan Project

### Development

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Start development server (auto-reload)
npm run dev
```

Server akan berjalan di `http://localhost:3000`

### Production Build

```bash
# Build TypeScript
npm run build

# Generate JWT keys
npm run generate:keys

# Start production server
node dist/main.js
```

## 📝 API Documentation

Dokumentasi API tersedia dalam 2 format:

### OpenAPI (Swagger)
- File: `docs/api-spec.json`
- Untuk melihat dokumentasi interaktif:
  - [Swagger UI](https://editor.swagger.io/) - Copy paste isi `api-spec.json`
  - [Postman](https://www.postman.com/) - Import `api-spec.json`

### Postman Collection
- File: `docs/Sekeleton TypeScript.postman_collection.json`
- Buka [Postman](https://www.postman.com/) → Import file langsung
- Siap untuk testing semua endpoint API

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit: `git commit -m 'feat: add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Open Pull Request

## 👨‍💼 Author

**Alfian Yulianto**

- GitHub: [@alfianyulianto](https://github.com/alfianyulianto)

## 📞 Support

Jika ada pertanyaan atau issue:

1. Cek [GitHub Issues](https://github.com/alfianyulianto/typescript-api-boilerplate/issues)
2. Hubungi author via email

---

**Made with ❤️ by Alfian Yulianto**

