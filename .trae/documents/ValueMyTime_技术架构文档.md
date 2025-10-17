# ValueMyTime - 技术架构文档

## 1. Architecture design

```mermaid
graph TD
    A[Tauri Desktop App] --> B[Next.js Frontend]
    B --> C[Next.js API Routes]
    C --> D[Supabase Service]
    
    subgraph "Desktop Layer"
        A
    end
    
    subgraph "Frontend Layer"
        B
        E[React Components]
        F[shadcn/ui]
        G[Tailwind CSS]
        B --> E
        B --> F
        B --> G
    end
    
    subgraph "Backend Layer"
        C
        H[Authentication API]
        I[User Settings API]
        J[Timer Calculation API]
        C --> H
        C --> I
        C --> J
    end
    
    subgraph "Service Layer"
        D
        K[Supabase Auth]
        L[PostgreSQL Database]
        M[Real-time Subscriptions]
        D --> K
        D --> L
        D --> M
    end
```

## 2. Technology Description

- Frontend: Next.js@14 + React@18 + TypeScript + shadcn/ui + Tailwind CSS + Zustand
- Backend: Next.js API Routes + Supabase SDK
- Database: Supabase (PostgreSQL)
- Desktop: Tauri@2
- Package Manager: pnpm (frontend), uv (if needed for Python scripts)

## 3. Route definitions

| Route | Purpose |
|-------|---------|
| / | 欢迎页面，应用介绍和登录入口 |
| /auth/login | 登录页面，用户身份验证 |
| /auth/register | 注册页面，新用户账户创建 |
| /setup | 收入设置页面，首次使用时配置年收入目标 |
| /timer | 主计时器页面，实时显示时间价值累计 |
| /settings | 设置页面，修改收入目标和应用偏好 |

## 4. API definitions

### 4.1 Core API

用户认证相关
```
POST /api/auth/login
```

Request:
| Param Name| Param Type  | isRequired  | Description |
|-----------|-------------|-------------|-------------|
| email     | string      | true        | 用户邮箱地址 |
| password  | string      | true        | 用户密码 |

Response:
| Param Name| Param Type  | Description |
|-----------|-------------|-------------|
| success   | boolean     | 登录是否成功 |
| user      | object      | 用户信息对象 |
| error     | string      | 错误信息（如果有） |

用户注册
```
POST /api/auth/register
```

Request:
| Param Name| Param Type  | isRequired  | Description |
|-----------|-------------|-------------|-------------|
| email     | string      | true        | 用户邮箱地址 |
| password  | string      | true        | 用户密码 |
| name      | string      | true        | 用户姓名 |

收入设置
```
POST /api/user/income
```

Request:
| Param Name    | Param Type  | isRequired  | Description |
|---------------|-------------|-------------|-------------|
| annual_income | number      | true        | 年收入金额 |
| currency      | string      | true        | 货币类型 |

Response:
| Param Name        | Param Type  | Description |
|-------------------|-------------|-------------|
| per_second_income | number      | 每秒收入 |
| per_minute_income | number      | 每分钟收入 |
| per_hour_income   | number      | 每小时收入 |

计时器数据
```
GET /api/timer/stats
```

Response:
| Param Name    | Param Type  | Description |
|---------------|-------------|-------------|
| today_total   | number      | 今日累计收入 |
| week_total    | number      | 本周累计收入 |
| month_total   | number      | 本月累计收入 |
| total_seconds | number      | 总计时秒数 |

## 5. Server architecture diagram

```mermaid
graph TD
    A[Tauri Frontend] --> B[Next.js API Routes]
    B --> C[Authentication Service]
    B --> D[User Service]
    B --> E[Timer Service]
    C --> F[Supabase Auth]
    D --> G[Supabase Database]
    E --> G

    subgraph "API Layer"
        B
    end
    
    subgraph "Service Layer"
        C
        D
        E
    end
    
    subgraph "Data Layer"
        F
        G
    end
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
    USERS ||--o{ USER_SETTINGS : has
    USERS ||--o{ TIMER_SESSIONS : creates
    
    USERS {
        uuid id PK
        string email
        string name
        timestamp created_at
        timestamp updated_at
    }
    
    USER_SETTINGS {
        uuid id PK
        uuid user_id FK
        decimal annual_income
        string currency
        decimal per_second_income
        timestamp created_at
        timestamp updated_at
    }
    
    TIMER_SESSIONS {
        uuid id PK
        uuid user_id FK
        timestamp start_time
        timestamp end_time
        integer duration_seconds
        decimal earned_amount
        timestamp created_at
    }
```

### 6.2 Data Definition Language

用户表 (users)
```sql
-- 用户表由 Supabase Auth 自动创建，我们只需要扩展用户配置

-- 用户设置表
CREATE TABLE user_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    annual_income DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'CNY',
    per_second_income DECIMAL(10,6) GENERATED ALWAYS AS (annual_income / 31536000) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- 计时会话表
CREATE TABLE timer_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER GENERATED ALWAYS AS (
        CASE 
            WHEN end_time IS NOT NULL 
            THEN EXTRACT(EPOCH FROM (end_time - start_time))::INTEGER
            ELSE NULL
        END
    ) STORED,
    earned_amount DECIMAL(10,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_user_settings_user_id ON user_settings(user_id);
CREATE INDEX idx_timer_sessions_user_id ON timer_sessions(user_id);
CREATE INDEX idx_timer_sessions_start_time ON timer_sessions(start_time DESC);

-- 设置 RLS (Row Level Security)
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE timer_sessions ENABLE ROW LEVEL SECURITY;

-- 用户设置表权限
CREATE POLICY "Users can view own settings" ON user_settings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own settings" ON user_settings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own settings" ON user_settings
    FOR UPDATE USING (auth.uid() = user_id);

-- 计时会话表权限
CREATE POLICY "Users can view own sessions" ON timer_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" ON timer_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions" ON timer_sessions
    FOR UPDATE USING (auth.uid() = user_id);

-- 授权给认证用户
GRANT ALL PRIVILEGES ON user_settings TO authenticated;
GRANT ALL PRIVILEGES ON timer_sessions TO authenticated;

-- 授权给匿名用户（仅查看权限，用于公开数据）
GRANT SELECT ON user_settings TO anon;
GRANT SELECT ON timer_sessions TO anon;
```