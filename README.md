# 扫码付款演示系统

一个可完整演示的微信扫码付款系统，覆盖**生成二维码 → 顾客扫码 → 发起支付 → 支付成功**全流程。

## 技术栈

- **前端**：Vue 3 + TypeScript + Vite + Vue Router + Pinia + Axios + qrcode
- **后端**：Koa + TypeScript + koa-router + zod + 内存存储
- **微信支付**：Mock 模拟（字段对齐微信 JSAPI 服务商官方文档）

## 项目结构

```
wechattry/
├── require.md              # 需求文档
├── README.md               # 本文件
├── frontend-web/           # 前端工程（Vue3 + Vite）
│   └── src/
│       ├── api/            # HTTP 封装与接口调用
│       ├── components/     # 公共组件（QrPanel, AmountInput, OrderStatusList）
│       ├── views/          # 页面（MerchantPage, CustomerPayPage, PayResultPage）
│       ├── stores/         # Pinia 状态管理
│       ├── types/          # TypeScript 类型定义
│       └── router/         # 路由配置
└── backend-api/            # 后端工程（Koa + TS）
    └── src/
        ├── config/         # 环境配置
        ├── controllers/    # 控制器
        ├── routes/         # 路由
        ├── services/       # 业务服务（订单、支付、微信Mock、签名）
        ├── repositories/   # 数据存储（内存）
        ├── middlewares/     # 中间件（错误处理、RequestId）
        ├── types/          # 类型定义
        └── utils/          # 工具（日志）
```

## 快速启动

### 1. 安装依赖

```bash
# 后端
cd backend-api && npm install

# 前端
cd frontend-web && npm install
```

### 2. 启动后端（端口 3000）

```bash
cd backend-api
npm run dev
```

### 3. 启动前端（端口 5173）

```bash
cd frontend-web
npm run dev
```

### 4. 访问

- 商家端：http://localhost:5173/
- 顾客支付页：通过扫描商家生成的二维码访问

## 演示步骤

1. 打开 http://localhost:5173/（商家端）
2. 输入店铺ID、金额、商品描述，点击**「生成收款码」**
3. 页面显示二维码，用手机扫码（或在另一个浏览器标签页打开二维码对应的 URL）
4. 进入顾客支付页，确认金额后点击**「立即支付」**
5. 页面显示"支付处理中"，约 3 秒后自动跳转支付成功
6. 回到商家端页面，订单列表自动刷新显示"已支付"

## 接口列表

| 方法 | 路径 | 说明 |
| ---- | ---- | ---- |
| POST | `/api/merchant/qrcode` | 生成收款二维码内容 |
| POST | `/api/payments/jsapi/create` | 创建订单并返回 JSAPI 调起参数 |
| GET  | `/api/payments/:orderNo/status` | 查询订单状态 |
| GET  | `/api/payments/orders/recent` | 获取最近订单列表 |
| POST | `/api/wechat/pay/notify` | 微信支付结果通知（Mock 回调） |

## 核心流程说明

```
商家生成二维码 → 顾客扫码 → 前端调用 /payments/jsapi/create
→ 后端创建订单(PENDING) → 调用微信Mock下单 → 返回 prepay_id + 签名参数
→ 前端显示支付中 → 后端异步触发模拟通知到 /wechat/pay/notify
→ 回调验签 + 幂等更新订单为 PAID → 前端轮询拿到 PAID → 显示支付成功
```

## 配置项

后端 `backend-api/.env`：

| 变量 | 默认值 | 说明 |
| ---- | ------ | ---- |
| PORT | 3000 | 后端端口 |
| FRONTEND_BASE_URL | http://localhost:5173 | 前端地址 |
| WECHAT_SP_APPID | wxd678efh567hg6787 | 服务商 AppId |
| WECHAT_SP_MCHID | 1900000109 | 服务商商户号 |
| WECHAT_SUB_MCHID | 1900000100 | 子商户号 |
| MOCK_PAY_DELAY_MS | 3000 | 模拟支付延迟（毫秒） |
| MOCK_FAIL_RATE | 0 | 模拟失败概率（0-1） |

## 关键设计点

- **轮询 + 异步通知双保险**：前端每 2 秒轮询订单状态，后端同时通过 Mock 异步通知更新状态
- **幂等处理**：重复支付通知不重复更新订单状态
- **RSA 签名**：使用 Node.js crypto 生成 RSA 密钥对，模拟真实的签名验签流程
- **Mock 边界清晰**：`wechat-mock.service.ts` 是唯一需要替换的模块，替换后即可接入真实微信支付
