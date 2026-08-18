# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Mini Mall — 微型电商演示项目。技术栈：Next.js 16 (App Router + React Server Components + Server Actions) + TypeScript + Prisma 6 + SQLite + TailwindCSS 4。

功能：商品浏览（列表/详情/搜索/分类筛选/分页）、注册登录、购物车、下单与模拟支付、后台管理（商品 CRUD / 分类管理 / 订单管理）。

## Commands

- `npm run dev` — 开发服务器（Next 16 默认 Turbopack）
- `npm run build` — 生产构建
- `npm run start` — 启动生产服务器
- `npx tsc --noEmit` — 类型检查（仓库**没有** lint/test 脚本，Next 16 已移除 `next lint`）

Prisma / SQLite（开发期用 `db push`，无 migration 历史；首次运行前需先初始化）：

```bash
npx prisma generate      # 修改 schema 后重新生成 client
npx prisma db push       # 同步 schema 到 SQLite（建表）
npx tsx prisma/seed.ts   # 种子数据：管理员 + 分类 + 商品
npx prisma studio        # 可视化查看数据库（可选）
```

> 注意：`package.json` 尚未配置 `prisma.seed`，所以 seed 用 `npx tsx prisma/seed.ts` 直接跑，而非 `npx prisma db seed`。

## Environment

`.env`（已被 gitignore）：`DATABASE_URL="file:./dev.db"`、`SESSION_SECRET=...`。

## Architecture

### 数据模型（prisma/schema.prisma）

6 个模型：`User`、`Category`、`Product`、`CartItem`、`Order`、`OrderItem`。

- **SQLite 不支持 enum** — `User.role`、`Order.status` 都是 `String`；合法值在 `src/lib/constants.ts` 用 `as const` 联合类型（`Role`、`OrderStatus`）+ 中文标签 map 定义，不要在别处散落魔法字符串。
- **金额一律用整数「分」存储**，避免浮点误差；展示用 `src/lib/utils.ts` 的 `formatPrice()`。
- `OrderItem` 冗余 `name`/`price`（下单时快照），商品后续改价/删除不影响历史订单。
- `CartItem` 有 `@@unique([userId, productId])`，重复加购靠 upsert 累加数量。

### 认证（自建 Session，无第三方库）

- `src/lib/auth.ts`：自建会话全套。`hashPassword`/`verifyPassword`（bcryptjs 哈希/校验）；`setSession` 用 jose HS256 JWT 写 httpOnly cookie（`session`，7 天）；`getSession()` 用 React `cache()` 包裹；`getCurrentUser()` 查库返回用户（不含密码）；`requireUser()` / `requireAdmin()` 是 redirect 守卫。
- **路由保护靠 server component/layout 里调守卫**，例如 `src/app/admin/layout.tsx` 调 `requireAdmin()`。没有 `proxy.ts` / middleware。
- 种子管理员：`admin@example.com` / `admin123`（仅演示）。

### 写操作 = Server Actions

所有写操作集中在 `src/actions/*.ts`（`"use server"`）：`auth`、`cart`、`order`、`admin`。

- 返回校验状态的动作用 React 19 `useActionState`（表单在 `src/components/auth/`、`src/components/admin/`）。
- 简单动作用 `<form action={action.bind(null, ...id)}>`（购物车数量/删除、支付/取消、后台删除/改状态）。
- `src/components/ui/SubmitButton.tsx` 封装 `useFormStatus` 提供 pending 态。
- 输入校验用 zod（`src/lib/validation.ts`），价格/库存用 `z.coerce.number` 从表单字符串转换（价格表单单位是「元」，动作里 `Math.round(price * 100)` 转分）。

### 数据读取

- Server Components 直接查 Prisma；`src/lib/prisma.ts` 导出单例（globalThis 模式，避免 dev 热重载多实例）。
- 前台列表/搜索/筛选/分页统一走 `/products` 的 async `searchParams`（`?q=&category=&page=`）。

### Next 16 特有注意点

- `params`、`searchParams`、`cookies()` 都是 **async**，必须 `await`（页面里都是 `await params` / `await searchParams`）。
- Turbopack 是默认打包器；无 ESLint 配置。
- 已移除脚手架默认的 Geist 字体（`next/font/google` 需联网，改用系统字体）。

### 关键业务流程

- **下单**（`src/actions/order.ts` 的 `checkout`）在一个 Prisma `$transaction` 里：创建 `Order`(PENDING) + `OrderItem` 快照 → 扣库存 → 清空购物车。
- **状态流转**：PENDING → PAID（模拟支付，写 `paidAt`）→ SHIPPED → COMPLETED（后两级由后台推进）；**取消**（任意非 CANCELLED 状态）→ CANCELLED + 回补库存。
- 后台订单状态修改是手动覆盖，**不**改库存；改回非 PAID 状态时清空 `paidAt`。

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
