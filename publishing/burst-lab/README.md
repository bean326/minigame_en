# Pop Lab 商店素材

含 14 张 PNG 和 3 条无声 MP4。实机素材录自英文版 `0e83546`，此后适配了小窗口布局。商店名为 Pop Lab，项目目录为 `games/burst-lab`。上传游戏时使用最新独立构建 `dist/burst-lab.zip`，在两站的表单中分别填写文案并上传对应素材。

## 文件对应关系

| 文件 | 用途 | 尺寸 |
| --- | --- | --- |
| [brand/logo.png](brand/logo.png) | 透明底无字 LOGO，各语言版本共用 | 1254×1254 |
| [yandex/icon.png](yandex/icon.png) | Yandex 游戏图标，有背景 | 512×512 |
| [yandex/cover.png](yandex/cover.png) | Yandex 横版封面 | 800×470 |
| [yandex/hero.png](yandex/hero.png) | Yandex 专题推荐图，无字，选填 | 1560×520 |
| [yandex/vertical.mp4](yandex/vertical.mp4) | Yandex 竖片，无片头，578 帧，约 19.27 秒，选填 | 1080×1920 |
| yandex/mobile-01.png 至 mobile-05.png | 桃子糖、彩虹爆浆、泡泡纸、破冰、芝士拉丝 | 1080×1920 |
| yandex/desktop-01.png 与 desktop-02.png | 彩糖实验、三种互动玩具，供申报桌面端时使用 | 1920×1080 |
| [crazygames/landscape.png](crazygames/landscape.png) | CrazyGames 横版封面 | 1920×1080 |
| [crazygames/portrait.png](crazygames/portrait.png) | CrazyGames 竖版封面 | 800×1200 |
| [crazygames/square.png](crazygames/square.png) | CrazyGames 方形封面 | 800×800 |
| [shared/landscape.mp4](shared/landscape.mp4) | Yandex 与 CrazyGames 共用横片 | 1920×1080 |
| [crazygames/portrait.mp4](crazygames/portrait.mp4) | CrazyGames 竖片 | 1080×1620 |

[英文上架文案](listing-en.md)含名称、短介绍、操作方式、详细介绍、玩法、搜索描述和关键词。

## 制作说明

- LOGO、图标和四张封面以桃子糖、彩珠、冰里的企鹅和泡泡纸为原型，均无文字。透明 LOGO 与有底色的商店图标已分开存放。
- 七张实机图和预告中的操作均来自英文版游戏的实际 Canvas 画面，通过脚本模拟鼠标操作。手机图按竖屏比例裁切。桌面图并排展示三段游戏画面，横片把同一帧的操作特写和状态栏并排展示。游戏本身采用单个竖屏画面。
- 三条预告均为 H.264、30 fps，无音轨。两站共用横片和 CrazyGames 竖片各 590 帧、约 19.67 秒，前 0.4 秒显示对应封面。Yandex 竖片直接进入游戏。六个片段依次为桃子糖爆浆、连划泡泡、彩虹糖、芝士拉丝、混合实验和破冰救企鹅。
- 无字美术可跨语言使用。实机图与预告带有游戏内的英文界面，其他语言版需重新截录。上传前在平台后台预览裁切和压缩效果，再进行测试和送审。

[Yandex 官方上架字段](https://yandex.com/dev/games/doc/en/console/add-new-game/draft) · [CrazyGames 素材要求](https://docs.crazygames.com/requirements/game-covers/)
