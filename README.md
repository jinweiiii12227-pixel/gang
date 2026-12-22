# 缸

Escape From Park 的写实怪诞养殖游戏。把一颗卵捂热，放进缸里，看它们活、互相吃、死。没有结局。手机电脑都能玩。

纯静态网页，没有 build 步骤，Vercel 直接部署。本机试玩：在这个文件夹跑 `python3 -m http.server`，再打开显示的网址。

- `js/species.js` 每一种生物的形状、习性和名字（现在 12 科，每科 3 个变种，共 36 种）
- `js/story.js` 全部文字：开场、见闻、委托、前一个房客的信、饲主类型
- `js/main.js` 流程、界面、商店、教学、存档
- `js/life.js` 生物在缸里的行为：找吃的、打架、求偶、蜕皮、产卵、死
- `js/hand.js` 拿在手里：转、摸、喂、刺、电、捏，还有捂卵
- `js/book.js` 观察笔记和分享图
- `js/tank.js` 缸、灯光、布景

改之前先看 `HANDOFF.md`。素材授权在 `LICENSES.txt`。
