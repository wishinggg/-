# Studio95 v1.7 · 资本时代（开发预览）

以 v1.6「技术革命」为基础开发。组合仓库里已校验的三个 ZIP 分卷（见下方），解压后打开 `studio/index.html`。在首页或发行中心点「资本中心」。

- **股票交易**：可买卖六家同行的少数股权，跟踪相对估值和周行情、成交手续费、持仓成本及已实现／未实现盈亏。被并购或整合的公司停止新交易，原持仓仍可按最后报价退出。少数持股和现有并购是两条不同路径。
- **银行贷款**：13、26、52 周固定利率。额度依据发行作品、粉丝和办公场地。每周自动还款保留一周开销，支持补缴和提前结清。
- **股权融资与分红**：融资进公司账户并稀释持股；创始人失去过半控制权后，董事会限制增发、派息和收购预算。分红基于已发行作品的累计利润及现金储备，不把贷款或融资算作利润。
- **存档**：v1.5/v1.6 存档没有新增字段也可以读取。建议先导出备份；不要用旧版本来保存已经升级到 v1.7 的档案。

## 组合已上传的预览 ZIP

完整预览包因上传接口单次大小限制，以三个分卷存于 `release-v17/`。在仓库根目录运行：

```sh
python release-v17/assemble.py
```

脚本会核对分卷及完整 ZIP 的 SHA-256，输出 `Studio95-H5-v1.7-Capital-Era-Preview.zip`。不需要重新压缩游戏。

## 从仓库原包离线构建

需要 Python 3.10+，不需要安装依赖。仓库根目录的 v1.5 RC1 ZIP 保留不变，构建会先重建 v1.6，再叠加 v1.7。

```sh
python v17/build.py
```

输出为 `Studio95-H5-v1.7-Capital-Era-Preview.zip`。也可传入 v1.6 预览 ZIP 作为输入。

## 回归检查

在 `v17` 下运行（需要 Node.js 18+）：

```sh
python build.py -o qa/check.html
python qa/scripts_check.py qa/check.html
node qa/smoke.js qa/check-0.js qa/check-1.js --tests qa/v17-combined.js
node qa/smoke.js qa/check-0.js qa/check-1.js --tests qa/v17-bank-test.js
node qa/smoke.js qa/check-0.js qa/check-1.js --tests qa/stocks-test17.js
node qa/equity-v17.cjs
node qa/smoke.js qa/check-0.js qa/check-1.js --tests qa/engine-test16.js
node qa/smoke.js qa/check-0.js qa/check-1.js --tests qa/studio_combined.js
```

上述为脚本、启动与核心行为检查，不代替完整浏览器试玩及经济平衡调试。本版本中的金融行为均为游戏模拟。
