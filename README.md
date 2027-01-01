# 回家 · 门牌验证版

目前以此节为准。index.html 是门口，welcome.jpg 是本项目渲染的封面。GitHub Pages 入口转至主站，统一使用主站的屋主身份。node build.mjs 构建 dist，离线单机可打开 dist/game.html。本地多人测试请只在回环地址运行 wrangler dev --local --ip 127.0.0.1 --port 8792 --var PREVIEW:loopback，并从回环地址提供 game.html。不要将本机预览开关部署到线上。

线上先更新原有 Worker（含 door.mjs、yard-worker.mjs、garden-rules.mjs、garden-rules.mjs、garden-rules.mjs），再将 dist 的六个文件一起发布到原 Cloudflare Pages，保留原微信验证文件。_routes.json 和 _worker.js 必须随包发布，正常公开路径只有门口、封面、微信验证。门牌验证、设备批准、会话与 WebSocket 在 Durable Object 校验，验证失败不进入多人房间。每次重新打开，访客需重新输入。切回同一页面凭临时 Cookie 重连。改号令旧访客会话失效，当前连接不强制中断。

门牌与会话数据存于房间 SQLite。沿用服务器机密 OWNER_SHA、INITIAL_SHA 和 DOOR_SALT。切勿重建已有房间、覆盖这些值或上传私有凭据。屋主设备通过独立的管理设备批准，有效期一年，管理入口在人数面板。默认门牌不用于屋主授权。公开过的源码、历史静态站点和单机版仍有副本。

以下为早期版本记录，下载及部署方法以上述说明为准。

# 回家 · 夏日老院

这是公开互动版的完整网页工程。包括可步行的三维院落、9 个视点、树木与光影、两只狗和两只公鸡。手机轻点地面移动，拖动环顾，点狗或「唤狗」可打开互动菜单。桌面支持 WASD 和方向键。

## 部署交接

从 main 分支检出，项目根目录就是仓库根目录。使用 Node.js 18 及以上版本，构建只用 Node 内置模块，无需安装依赖、账户密钥或额外下载。命令从项目目录执行。

| Cloudflare Pages 构建项 | 填写值 |
| --- | --- |
| 生产分支 | main |
| 根目录 | 仓库根目录 |
| 框架预设 | 无 |
| 构建命令 | node build.mjs |
| 构建输出目录 | dist |

发布 dist 目录前，需从原项目保留或恢复微信验证文件（与 _worker.js 中 check 路径相同）。干净检出会生成其余五个文件。生产网页不可省略 Pages 服务端入口。GitHub Pages 发布 main 根目录用于跳转。

## 开发与检查

- `node build.mjs` 或 `npm run build` 校验并生成 dist 下的入口、封面、游戏和路由。
- `npm test` 检查 WebP 文件头、场景引用、代码语法，并检查门牌入口。
- `npm run extract` 把 textures.json 无损展开到 textures/。为防误覆盖，已有同名文件时会停止。
- 替换 textures/ 下的同名 WebP 后，执行 `node build.mjs --pack` 将目录中的整套贴图写回 textures.json，并重新生成 dist。确认效果再执行 `npm run sync` 和 `npm test`。发布构建始终使用已提交的 textures.json。
- 可选浏览器测试使用 `node smoke.cjs`。仅此测试需要本机有 Playwright 和 Chromium，可用 BROWSER_EXE 指定 Chrome 或 Edge 可执行文件。它不参与发布构建。

## 文件索引

| 文件 | 内容 |
| --- | --- |
| template.html、style.css | 中文界面、画布、手机布局和互动按钮 |
| engine.js、courtyard.js | Three.js 初始化、院落建模、地面、屋檐、家具和生活物件 |
| grove.js、light.js | 树木枝叶、门帘、材质与光照 |
| navigation.js、pathwalk.js、main.js | 视点、分享、交互、路径、碰撞和渲染循环 |
| ambience.js、sounds.json | 院子环境音调度、音量与方向、七段内嵌 MP3（由 Sound 生成并剪辑） |
| pets.js | 两只狗、两只公鸡的几何、动画、行为与交互 |
| scene.json | 建筑与地面几何、705 条表面记录、门、碰撞和晾衣数据。m 留空供构建时注入贴图 |
| textures.json | 完整的 99 张运行时 WebP，以素材名为键保存原始图片字节的 Base64 数据 |
| three.min.js、THREE-LICENSE.txt | 项目使用的 Three.js 0.160.0 和 MIT 许可 |
| build.mjs、package.json | 组装与校验工具、脚本快捷方式 |

游戏逻辑依照 build.mjs 的文件顺序共享同一个脚本作用域。树木、动物和部分阴影在网页内实时生成。公开版所需资源全部随仓库提供，没有外部模型、音频或贴图依赖。私人实拍对照相册、监控原片、旧版快照和单独导出的静态 GLB 均不参与本工程构建。

## 初次交接基线

基于 GitHub 提交 `4713cb1599b29f9c4beb655e1d6b3b8e9bf1e380` 的动物互动版。初始构建输出为 4,445,226 字节，SHA-256 为 `5c49d94c1a74ab38b300eba3b4c33035a050ba62cae9707549366e51705cc940`。修改游戏后哈希会随内容变化。



## 大门口的日产轿车

轻点车身或上车，拖动环顾。驾驶位、后排、车外轮换，点击当前座位名称可回正。左右键转向，前进和倒车松手即停。键盘 WASD 或方向键驾驶，E 上下车，V 切视角，R 停回大门，Esc 下车。
tiida.js 包含车身、内饰、驾驶操作与碰撞。panels.json 仅含前脸、尾部饰条和灯的 WebP 材质。内饰按浅色左舵车估建，前后车牌共用 tiida.js 中的 plate 字段，公开版会显示该号码。

## 同院与语音

guests.js 绘制人物，gathering.js 管理视角、座位与房间，voice.js 负责语音。网络版本使用门牌验证房间，最多同时 8 位，按连接自动分配临时昵称和衣服。点空地移动，拖动环顾，点坐下使用小板凳，可点身边的桌边凳。切换到第一视角可保留原本的漫游方式。房间同步人物、坐姿、车辆和四只动物。房间按实际经过的时间计算动物寻路与互动，连接中的一端定期发出更新请求，其他端超时可接替。坐标场取自现有场景，若挪动树木和建筑，需更新 yard-worker.mjs 的碰撞数据。狗按最新指令跟随一人，抚摸期间暂时锁定。车辆一次只允许一位驾驶员，下车或断线后原地保留，所有人退出后场景重置。叫声由房间统一触发，音量与声像依各人位置计算，需先轻触页面开启声音。直接打开 HTML 可单人游玩。

院内语音单独加入，默认关闭。加入后在同一房间收发音频，未加入者不接收。离开、切后台或掉线会关闭语音，重新加入需主动操作。语音由房间实时转发，不写入数据库或文件，不是端到端加密。支持 HTTPS 下的 Web Audio 和麦克风，部分内置浏览器需要改用系统浏览器。

联机后端为单独的 Cloudflare Worker。yard-worker.mjs 和 wrangler.jsonc 需要用 Wrangler 4 部署，配置一个 SQLite Durable Object 类，房间仅使用当前 WebSocket 附件。不要将令牌放在仓库或网页。仅更新静态页面不会更新后端。若更换地址，请同步修改 gathering.js 中的连接地址和后端的允许来源后重新构建。通过 wrangler dev --local --port 8792 启动房间，用本地 HTTP 服务打开 dist，前端在 localhost 或 127.0.0.1 自动连接本地端口。

线上客户端统一连接 wss://summer-courtyard.pages.dev/yard 。Cloudflare Pages 部署 dist 目录时应包含 _routes.json 和 _worker.js，由 /yard 转发握手给 summer-courtyard-live 房间。GitHub Pages 仅提供静态网页。

## 菜园和小花园

选「菜园」或点地块进入，箭头换地，空地可选番茄、小白菜、格桑花或向日葵。基于服务端时间自动成长。小白菜、格桑花、向日葵、番茄的游戏周期分别为 1、2、3、4 天。浇水加速 25% 持续 6 小时，期间不能重复浇水，成熟后等人采收。访客共同照料六块地。退出面板后可在地块间走动。

garden-rules.mjs 定义六块地、通行范围和种植规则，构建时也会装入 game.html。房间把种类、兼容阶段、版本号、播种及浇水时刻和已累计的加速时间保存在同一 Durable Object 的 garden 表，收到旧版本操作时返回最新状态。新版本请先部署 Worker 再更新 Pages。联网中断时暂时停用操作。直接以文件方式打开 dist/game.html 可玩独立的本地菜园，使用浏览器本地存储。

## 院里聊天

进院后点「聊天」即可发文字，不依赖语音或麦克风。所有当时在线的新版本玩家都能收到。每条最多 140 个 UTF-16 代码单元，每次发送至少间隔 700 毫秒。服务器从当前连接确定发送者，不持久化聊天内容，不提供历史回放。每个页面保留最近 60 条，刷新即清空。请先更新 Worker，再发布 Pages。
