# Fair Cut 商店素材

共 14 张不同的 PNG 和 3 条不同的无声 MP4。实机素材录自英文版 `0e83546`，此后适配了小窗口布局。Yandex 和 CrazyGames 的游戏包使用 `dist/fair-cut.zip`，图片与视频在平台表单中分别上传。

## Poki 申请资料

[Poki 申请表](https://developers.poki.com/guide/share)的英文文案在 [Poki-form.txt](poki/Poki-form.txt)。三张实机截图按顺序选取 [草莓蛋糕](poki/01-strawberry-cake.png)、[蓝莓](poki/02-blueberries.png)、[夜市](poki/03-night-market.png)。

试玩和视频任选一种，链接栏填写无需登录即可打开的外部 HTTP 或 HTTPS 网址。

- **Playable browser build**　将 [Fair-Cut-Play](poki/Fair-Cut-Play/) 文件夹单独部署到静态网站，填写试玩网址。入口是 [index.html](poki/Fair-Cut-Play/index.html)，进度保存在本机浏览器中。[压缩包](poki/Fair-Cut-Play.zip)包含同一份试玩页。
- **Gameplay video**　上传 [Fair-Cut-gameplay.mp4](poki/Fair-Cut-gameplay.mp4) 到视频平台，填写观看链接。该视频与 Yandex 竖版视频相同。

## 更新英文游戏包

- 运行 `node scripts/build.mjs fair-cut` 生成 Yandex 和 CrazyGames 使用的 `dist/fair-cut.zip`。
- 运行 `node scripts/fair-cut-play.mjs` 生成 Poki 试玩目录与同名单页压缩包。两个命令都只更新本地文件。
- 英文版使用与中文微信版相同的猫狗动作、五档反应、彩蛋与短期情绪。音频位于 `games/fair-cut/audio/`，构建时仅内嵌到 Fair Cut。运行 `node --test tests/fair-cut-mood.test.mjs tests/fair-cut-audio.test.mjs` 检查重试、回放及静音。

## 文件对应关系

| 文件 | 用途 | 尺寸 |
| --- | --- | --- |
| [brand/logo.png](brand/logo.png) | 无字透明底 LOGO，供各语言版本共用 | 1254×1254 |
| [yandex/icon.png](yandex/icon.png) | Yandex 游戏图标，有背景 | 512×512 |
| [yandex/cover.png](yandex/cover.png) | Yandex 横版封面 | 800×470 |
| [yandex/hero.png](yandex/hero.png) | Yandex 专题推荐图，无字，选填 | 1560×520 |
| [yandex/vertical.mp4](yandex/vertical.mp4) | Yandex 竖片，无片头，578 帧，约 19.27 秒，选填 | 1080×1920 |
| yandex/mobile-01.png 至 mobile-05.png | 瞄准蛋糕、绕开蓝莓、平分西瓜、夜市果冻、三等分 | 1080×1920 |
| yandex/desktop-01.png 与 desktop-02.png | 各取三个真实关卡画面并排展示，供申报桌面端时使用 | 1920×1080 |
| [crazygames/landscape.png](crazygames/landscape.png) | CrazyGames 横版封面 | 1920×1080 |
| [crazygames/portrait.png](crazygames/portrait.png) | CrazyGames 竖版封面 | 800×1200 |
| [crazygames/square.png](crazygames/square.png) | CrazyGames 方形封面 | 800×800 |
| [shared/landscape.mp4](shared/landscape.mp4) | Yandex 与 CrazyGames 共用横片 | 1920×1080 |
| [crazygames/portrait.mp4](crazygames/portrait.mp4) | CrazyGames 竖片 | 1080×1620 |

[英文上架文案](listing-en.md)含名称、短介绍、操作方式、详细介绍、玩法、搜索描述和关键词。

## 制作说明

- LOGO、游戏图标和四种封面沿用草莓蛋糕、薄荷绿餐盘、橘猫和厨师狗等游戏元素，均无文字。需要透明底时用 brand 目录下的 LOGO。
- 七张实机图与预告中的操作均取自英文版游戏的实际 Canvas 渲染，通过脚本模拟鼠标操作，以原始速度录制。横版实机图是多局拼图。横片将同一帧的餐盘特写和角色、结算信息并排剪辑，实际游玩仍是单个竖屏画面。
- 三条预告均为 H.264、30 fps，无音轨。两站共用横片和 CrazyGames 竖片各 590 帧、约 19.67 秒，前 0.4 秒显示对应封面。Yandex 竖片直接进入游戏。六个片段依次为草莓蛋糕、旋转西瓜、蜂蜜松饼、披萨、夜市果冻、三等分。其他语言版本可直接复用无字美术，实机图和视频需按语言另录。
- 上传前请在两站后台核对裁切和压缩效果。素材已完成本地检查，尚未提交审核。

[查看 Yandex 官方上架字段](https://yandex.com/dev/games/doc/en/console/add-new-game/draft) · [查看 CrazyGames 素材要求](https://docs.crazygames.com/requirements/game-covers/)
