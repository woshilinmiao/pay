# 扫码付款流程实现需求文档（require.md）

## 1. 项目目标
实现一个可完整演示的扫码付款系统，覆盖从「生成二维码 -> 顾客扫码 -> 发起支付 -> 支付成功」的全流程，满足以下约束：

- 前端：Vue + TypeScript
- 后端：TypeScript + Koa
- 必须有真实前后端通信，不能仅前端模拟
- 微信支付按照「JSAPI 支付（服务商）」的接口模型开发
- 因无真实商户与证书，微信支付链路采用 Mock；Mock 数据结构需与官方文档字段保持一致

---

## 2. 演示场景与角色

### 2.1 角色
- 商家（店主）：打印/展示收款二维码
- 顾客：微信扫码后完成付款
- 系统后端：下单、签名、状态管理、支付通知处理
- 微信支付（Mock）：模拟统一下单与支付结果通知

### 2.2 演示目标
面试时可以现场演示：
1. 打开商家端页面，生成店铺收款码
2. 手机扫码进入顾客支付页
3. 点击支付，页面出现支付中
4. 数秒后支付成功，顾客页与商家端订单状态同步更新

---

## 3. 总体架构

### 3.1 架构概述
- `frontend-web`：Vue3 + TS，包含商家页、顾客页、结果页
- `backend-api`：Koa + TS，提供订单、支付、回调、轮询状态接口
- `mock-wechat`：后端内部模块，模拟微信支付 API 行为
- `storage`：内存存储（面试版），可替换 SQLite/Redis

### 3.2 技术选型建议
- 前端：Vite + Vue3 + Vue Router + Pinia + Axios + qrcode
- 后端：Koa + koa-router + koa-bodyparser + zod + uuid + dayjs
- 签名：Node `crypto`（模拟签名与验签流程）

---

## 4. 项目目录结构（目标）

```txt
wechattry/
  require.md
  frontend-web/
    package.json
    tsconfig.json
    vite.config.ts
    src/
      main.ts
      router/index.ts
      api/http.ts
      api/payment.ts
      views/
        MerchantPage.vue
        CustomerPayPage.vue
        PayResultPage.vue
      components/
        QrPanel.vue
        AmountInput.vue
        OrderStatusList.vue
      stores/
        order.ts
      types/
        payment.ts
  backend-api/
    package.json
    tsconfig.json
    src/
      app.ts
      server.ts
      config/
        env.ts
      routes/
        merchant.ts
        payment.ts
        wechat.ts
      controllers/
        merchant.controller.ts
        payment.controller.ts
        wechat.controller.ts
      services/
        order.service.ts
        payment.service.ts
        wechat-mock.service.ts
        sign.service.ts
      repositories/
        order.repo.ts
      types/
        payment.ts
      middlewares/
        error-handler.ts
        request-id.ts
      utils/
        logger.ts
```

---

## 5. 关键业务流程设计

### 5.1 核心流程（推荐：轮询 + 异步通知双保险）
1. 商家生成收款码（URL 含 `storeId`，可选含默认金额）
2. 顾客扫码打开支付页，输入/确认金额
3. 前端调用后端 `POST /api/payments/jsapi/create`
4. 后端创建本地订单（`PENDING`）
5. 后端调用 `wechat-mock.service` 模拟微信 `JSAPI下单`
6. Mock 返回 `prepay_id`（结构与官方一致）
7. 后端生成前端调起支付参数（`appId/timeStamp/nonceStr/package/signType/paySign`）返回前端
8. 前端调用 `WeixinJSBridge`（演示中可降级为 Mock 调起函数）
9. 后端异步触发“模拟微信支付通知”到 `/api/wechat/pay/notify`
10. 回调处理成功后将订单状态改为 `PAID`
11. 前端轮询 `GET /api/payments/:orderNo/status`，拿到 `PAID` 跳转成功页

### 5.2 时序图

```mermaid
sequenceDiagram
  participant M as 商家端
  participant C as 顾客端(Vue)
  participant B as 后端(Koa)
  participant W as 微信支付Mock

  M->>B: 创建收款码参数(storeId, amount?)
  B-->>M: payUrl(二维码内容)
  C->>B: POST /api/payments/jsapi/create
  B->>B: 创建订单(PENDING)
  B->>W: 模拟JSAPI下单(服务商模式)
  W-->>B: prepay_id
  B-->>C: 支付调起参数(paySign等)
  C->>C: 调起支付SDK(或Mock bridge)
  W->>B: POST /api/wechat/pay/notify
  B->>B: 验签(模拟) + 更新订单(PAID)
  C->>B: 轮询订单状态
  B-->>C: PAID
  C-->>C: 展示支付成功
```

---

## 6. 接口设计（后端）

统一前缀：`/api`

### 6.1 商家相关

#### `POST /api/merchant/qrcode`
生成收款二维码内容。

请求：
```json
{
  "storeId": "store_001",
  "amount": 12.34,
  "subject": "小卖铺收款"
}
```

响应：
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "payUrl": "http://localhost:5173/pay?storeId=store_001&amount=12.34&subject=%E5%B0%8F%E5%8D%96%E9%93%BA%E6%94%B6%E6%AC%BE"
  }
}
```

### 6.2 支付下单（JSAPI）

#### `POST /api/payments/jsapi/create`
创建订单并返回 JSAPI 调起参数。

请求：
```json
{
  "storeId": "store_001",
  "description": "小卖铺-矿泉水",
  "amount": 3.5,
  "payer": {
    "openid": "oUpF8uMuAJO_M2pxb1Q9zNjWeS6o"
  }
}
```

响应：
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "orderNo": "ORD202603110001",
    "status": "PENDING",
    "wechat": {
      "prepay_id": "wx201410272009395522657a690389285100",
      "appId": "wxd678efh567hg6787",
      "timeStamp": "1710000000",
      "nonceStr": "5K8264ILTKCH16CQ2502SI8ZNMTM67VS",
      "package": "prepay_id=wx201410272009395522657a690389285100",
      "signType": "RSA",
      "paySign": "MOCK_BASE64_SIGN"
    }
  }
}
```

### 6.3 订单状态查询

#### `GET /api/payments/:orderNo/status`

响应：
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "orderNo": "ORD202603110001",
    "status": "PAID",
    "paidAt": "2026-03-11T10:10:10.000Z"
  }
}
```

### 6.4 微信支付通知（Mock 回调）

#### `POST /api/wechat/pay/notify`
回调报文结构尽量贴近微信支付 v3。

请求（Mock 示例）：
```json
{
  "id": "EV-20260311-0001",
  "create_time": "2026-03-11T10:10:10+08:00",
  "resource_type": "encrypt-resource",
  "event_type": "TRANSACTION.SUCCESS",
  "summary": "支付成功",
  "resource": {
    "algorithm": "AEAD_AES_256_GCM",
    "ciphertext": "MOCK_CIPHERTEXT",
    "associated_data": "transaction",
    "nonce": "MOCKNONCE"
  }
}
```

响应：
```json
{
  "code": "SUCCESS",
  "message": "成功"
}
```

说明：
- 面试版可不做真实解密，直接在 Mock service 内部维护 `resource` 对应明文并交由 controller 获取。
- 验签流程要保留函数与日志，体现真实接入思路。

---

## 7. 微信支付（服务商 JSAPI）Mock 规范

### 7.1 对齐官方的关键字段
后端内部应模拟以下官方接口语义：
- `POST /v3/pay/partner/transactions/jsapi`（服务商下单）
- 返回 `prepay_id`

下单请求体关键字段（Mock 时也要保留）：
- `sp_appid`
- `sp_mchid`
- `sub_mchid`
- `description`
- `out_trade_no`
- `notify_url`
- `amount.total`（单位：分）
- `payer.sub_openid`

下单响应关键字段：
- `prepay_id`

### 7.2 Mock 策略
- 原则：哪里真实不通就 Mock 哪里，但接口字段不乱改
- 建议：
  - `wechat-mock.service.createPartnerJsapiTransaction()` 返回与官方一致结构
  - `wechat-mock.service.schedulePaySuccessNotify(orderNo)` 延迟 2-5 秒触发模拟回调
  - 可加 10% 概率失败分支用于错误演示（可开关）

---

## 8. 前端模块实现要求

### 8.1 页面
- `MerchantPage.vue`
  - 输入店铺、金额、商品描述
  - 点击生成二维码，展示 QR 图
  - 展示最近订单状态列表（轮询后端）

- `CustomerPayPage.vue`
  - 从 URL 读取 `storeId/amount/subject`
  - 用户确认金额并发起支付
  - 展示支付中状态（倒计时 + loading）
  - 轮询订单状态直至 `PAID` 或超时

- `PayResultPage.vue`
  - 展示支付成功/失败
  - 展示订单号、金额、支付时间

### 8.2 前端 API 封装
- `createMerchantQrCode(payload)`
- `createJsapiPayment(payload)`
- `queryOrderStatus(orderNo)`

### 8.3 关键交互细节
- 支付发起后禁止重复点击
- 轮询间隔 2 秒，总超时 60 秒
- 失败重试按钮：重新发起支付
- 路由参数校验，非法参数给出错误页

---

## 9. 后端模块实现要求

### 9.1 `order.service.ts`
- 创建订单：金额转分、生成 `orderNo`
- 状态流转：`PENDING -> PAID/FAILED/CLOSED`
- 幂等更新：重复通知不重复改状态

### 9.2 `payment.service.ts`
- 组织服务商 JSAPI 请求参数
- 调用 `wechat-mock.service`
- 生成前端支付参数并签名

### 9.3 `wechat-mock.service.ts`
- 模拟微信下单接口
- 保存 `prepay_id <-> orderNo` 映射
- 定时触发异步支付通知

### 9.4 `sign.service.ts`
- 提供 `sign(data)` 和 `verify(signature, data)`
- 面试版可用本地密钥/假签名，但函数设计贴近正式版

### 9.5 错误处理
- 参数错误：`400`
- 订单不存在：`404`
- 业务错误：`409`
- 系统错误：`500`
- 统一错误返回结构：

```json
{
  "code": 10001,
  "message": "invalid amount",
  "requestId": "req-xxx"
}
```

---

## 10. 数据结构定义（建议）

```ts
export type OrderStatus = 'PENDING' | 'PAID' | 'FAILED' | 'CLOSED';

export interface OrderEntity {
  orderNo: string;
  storeId: string;
  description: string;
  amountFen: number;
  status: OrderStatus;
  openid: string;
  prepayId?: string;
  createdAt: string;
  paidAt?: string;
}
```

---

## 11. 配置项（`.env`）

```bash
PORT=3000
FRONTEND_BASE_URL=http://localhost:5173
WECHAT_SP_APPID=wxd678efh567hg6787
WECHAT_SP_MCHID=1900000109
WECHAT_SUB_MCHID=1900000100
WECHAT_NOTIFY_URL=http://localhost:3000/api/wechat/pay/notify
MOCK_PAY_DELAY_MS=3000
MOCK_FAIL_RATE=0
```

---

## 12. 验收标准（面试可打分）

### 12.1 功能验收
- 可生成二维码并扫码打开支付页
- 支付下单走后端，返回 `prepay_id` 与签名参数
- 支付结果通过“异步通知 + 前端轮询”达成成功闭环
- 前后端有完整日志链路可追踪

### 12.2 讲解验收
候选人可清晰说明：
- 为什么需要异步通知与前端轮询并存
- 为什么要做幂等处理
- 签名验签在真实支付中的作用
- Mock 与真实接入替换边界在哪里

### 12.3 代码质量验收
- TypeScript 类型完整
- 接口字段命名规范、与微信文档一致
- 有基础异常处理与可观测日志

---

## 13. 交付清单
- 前端工程 `frontend-web`
- 后端工程 `backend-api`
- 本文档 `require.md`
- `README.md`（启动步骤、演示步骤、接口说明）

---

## 14. Agent 执行指令模板（可直接复用）
将以下内容发给实现 Agent：

```txt
请基于 require.md 在当前仓库完成从 0 到 1 的实现：
1) 初始化 frontend-web (Vue3+TS+Vite) 与 backend-api (Koa+TS)
2) 严格按 require.md 的目录结构创建文件
3) 实现文档中所有 API、页面和 Mock 支付链路
4) 保证可本地启动并演示“生成二维码->扫码->支付成功”
5) 输出 README.md，包含启动命令、接口列表、演示脚本
6) 使用 Mock 数据时保持字段与微信 JSAPI(服务商)官方结构一致
7) 实现轮询、异步通知、幂等更新、基础签名逻辑与错误处理
8) 完成后给出关键代码位置与测试步骤
```

---

## 15. 实施优先级（建议）
1. 后端订单与 Mock 支付主链路
2. 前端顾客支付页打通
3. 商家二维码页与订单状态展示
4. 错误处理、日志、README 与演示脚本
