# 游戏事件上报

游戏把事件交给一个函数 `reportEvent(event)`。函数只接收这次操作的快照，可以同步返回，也可以返回 Promise。游戏逻辑不读平台名，不加载 SDK，不写网络队列。每次启动只绑定一个接收方，接收方故障不阻断操作。未接收的事件不会补发。

## 新平台怎么接

1. 在发行入口初始化平台 SDK，创建接收函数，选择该平台支持的事件和字段。不要把整个事件对象透传给外部服务。
2. 创建游戏时传入 `createGame({ctx, sfx, reportEvent})`。英文网页包可直接调用 `MiniGame.start(bridge, false, reportEvent)`，指定的函数优先于发行配置。封面预览不发送。
3. 用模拟函数检查实际事件，再在平台测试环境核对收数。菜单绘制、暂停恢复和回放不能重复计入关。游戏本身的启动、暂停、广告和支付接口由各平台运行层单独处理。

例如，以下代码在本地收集一个关卡漏斗，换成新平台时只改函数里的字段映射和发送方法。

```js
const samples = []
function reportEvent({ game, type, mode, id }) {
  if (mode !== 'normal' || !type.startsWith('level.')) return
  samples.push({ game, type, id })
}
```

其它游戏可以复用 `shared/game-events.js` 的 `gameEvents(gameId, reportEvent)` 创建发送函数，在实际交互点发送自己的事件。`games/fair-cut/tracker.js` 只处理《不要偏心》的玩法。中英文工程各自可以独立构建。改通用接口或玩法统计时同步两份文件，在英文项目执行 `node scripts/check-event-contract.mjs` 检查一致性。

## 《不要偏心》的事件

| 事件 | 何时触发 |
| --- | --- |
| home.view / start / leave | 开始或继续按钮出现、被点击、离开首页去别处 |
| guide.view / play / skip / timeout / leave | 引导开始、提示期间有效落刀、主动跳过、自动收起、离开 |
| mode.enter / firstCut | 进入某玩法、本次首次有效切分 |
| level.enter / success / fail / retry / exit | 每次实际开局、完成、失败、重试或未结算时离开 |
| result.next | 通关后继续下一关、补关或查看章节战绩 |
| game.hide | 游戏切到后台时的场景。恢复同一局不重复入关 |
| level.reward / revive / item | 启用广告后，验证奖励成功及实际使用复活或辅助线 |

每条事件含 `game` 和完整 `type`，例如 `level.enter`。`mode` 可取 normal、daily、duel、streak、orders、night 或 practice。普通关的 `id` 为 1–14，名称只用于展示。关卡时间按前台有效秒数计算。玩家题号、账号和存档不进入事件。关卡尝试次数包含重试，不能当作玩家人数。已切后台不代表从此流失，判断连续七天未回访需要平台支持按后续访问情况分组。

## 已接入的发行方式

- 微信版由 `platforms/wechat/games/fair-cut/entry.js` 注入适配器。事件 ID、计数、动作编码和可选场景分支仅在微信目录内处理。参见本版的「微信统计配置与验收.txt」。
- 英文网页发行包由 `shared/events/portal.js` 管理默认适配器，当前提供 Poki 事件映射。独立项目也可直接注入接收函数，无需登记平台名。平台未配置时不向其他服务转发。独立的申请试玩版没有接入发行 SDK。
