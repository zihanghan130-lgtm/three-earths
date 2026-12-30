# 三颗地球的轨道动画

《复仇者联盟 5》里三颗地球互相靠近的三维轨道动画，有五种情形，可以播放、拖动时间、转动视角。直接打开 `index.html` 所在的网站就能看，没有后端。

- 轨道用 [REBOUND](https://github.com/hannorein/rebound) 计算，结果在 `tracks.json`
- 地球贴图来自 [Solar System Scope](https://www.solarsystemscope.com/textures/)，CC BY 4.0，有改动
- 星空数据来自 [d3-celestial](https://github.com/ofrohn/d3-celestial)
- 三维显示用 [three.js](https://threejs.org)，MIT，许可证在 `lib/LICENSE`

本地预览：`python3 -m http.server`，然后打开 http://localhost:8000
