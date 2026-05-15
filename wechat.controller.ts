import * as process from 'process';

function envStr(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

function envInt(key: string, fallback: number): number {
  const v = process.env[key];
  return v ? parseInt(v, 10) : fallback;
}

function envFloat(key: string, fallback: number): number {
  const v = process.env[key];
  return v ? parseFloat(v) : fallback;
}

export const config = {
  port: envInt('PORT', 3000),
  frontendBaseUrl: envStr('FRONTEND_BASE_URL', 'http://localhost:5173'),
  wechat: {
    spAppId: envStr('WECHAT_SP_APPID', 'wxd678efh567hg6787'),
    spMchId: envStr('WECHAT_SP_MCHID', '1900000109'),
    subMchId: envStr('WECHAT_SUB_MCHID', '1900000100'),
    notifyUrl: envStr('WECHAT_NOTIFY_URL', 'http://localhost:3000/api/wechat/pay/notify'),
  },
  mock: {
    payDelayMs: envInt('MOCK_PAY_DELAY_MS', 3000),
    failRate: envFloat('MOCK_FAIL_RATE', 0),
  },
};
