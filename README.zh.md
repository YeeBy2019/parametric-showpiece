# Parametric Showpiece

**参数化建模 Agent Skill：所有顶点都在浏览器里现算，没有模型文件、没有贴图、没有 HDR 环境图。**

[English](README.md) · [SKILL.md](SKILL.md) · [来源与署名](SOURCES.md)

![一只完全由代码生成的黄铜陀螺仪，在转台上缓慢旋转](assets/gimbal-turntable.gif)

这个 Skill 把"做一个惊艳的 3D 作品"拆成几个能重复执行的步骤。做法来自 GitHub 上几个 star 最高的纯代码 3D 项目，不是通用建模建议。

交付的不是一个网格，而是一个能跑的项目：设计契约、几个几何生成器、带名字的零件树、按物质描述的材质、生成出来的光照环境，还有一份验证记录，说明确实有人看过渲染结果。

## 为什么是纯代码

下载来的 `.glb` 是成品，改不动；参数化模型可以一直改：

- 改一个尺寸，整个物体重新生成，接缝、木纹和 UV 跟着走；
- 同一个种子给出同一个个体，`createSubject(id, { seed })` 得到的是一族，不是一个资产；
- 零件有名字，场景可以拆开看、可以挂接、可以做动画；
- 整个模型都是文本，能 diff、能 review、能进版本管理。

代价是达不到 3D 扫描的写实度。好处是不依赖外部资产，而且每个几何决定都能追到某个参数。

## 八个动作

| # | 动作 | 产出 |
| --- | --- | --- |
| 1 | 契约 | 一个文件写清单位、尺寸、物质、种子、零件名 |
| 2 | 形态 | 先找结构语法，再写实例表 |
| 3 | 生成器 | grid / lathe / sweep / loft / SDF，法线与 UV 正确 |
| 4 | 装配 | 零件命名，承重结构先于装饰，锚点真实存在 |
| 5 | 物质 | PBR 参数对同一种材质自洽，贴图运行时生成 |
| 6 | 光 | 生成式摄影棚环境，让反射有东西可反射 |
| 7 | 行为 | 一个可逆时钟，只动画物理上连续的东西 |
| 8 | 验证 | 转台、特写、轮廓、锚点、回放检查 |

完整规则见 [SKILL.md](SKILL.md) 和 [references/](references/)。

同样八个动作，做到建筑尺度——332 个网格、三座开真洞的退进门廊、十二辐彩窗、飞扶壁、雕像廊、56 米中殿与半圆后殿，全部由同一个两心尖拱生成器和十条契约约束推导：

![一座完全由代码生成的哥特教堂正立面](assets/cathedral-west-front.png)

## 安装

适用于 Claude Code、Codex、Cursor 或任何读取 `SKILL.md` 的环境：

```bash
git clone https://github.com/YeeBy2019/parametric-showpiece.git
cp -r parametric-showpiece ~/.claude/skills/parametric-showpiece
```

然后开新会话，直接要求做一个纯代码 3D 模型。

## 生成项目

```bash
node scripts/scaffold.mjs ./my-showpiece
cd my-showpiece && npm install && npm run dev
npm run check      # 契约约束，不用开浏览器
npm run verify     # 纯代码审计
```

脚手架会创建最小的 Vite + Three.js 项目：设计契约、生成器工具箱、语义化模型、摄影棚布光渲染器，以及 `window.__showpiece` 检查钩子。它拒绝覆盖已有目录，也不会替你安装依赖或启动服务。

## 看图验证，而不是看构建通过

```bash
npm run dev                                             # 一个终端
node <skill-dir>/scripts/capture.mjs http://localhost:5173 --out captures
```

截图脚本把时钟冻结在 `u = 0`，依次拍下五个标准视角，写出 `report.json`（声明零件数、网格数、三角面数、控制台错误）。只要有一个声明过的零件不在场景里，它就返回非零。

## 适合做什么

程序化建筑与逐层搭建动画 · 生成式生物与动物 · 产品级物件 · 纯代码雕塑与装置 · 以及任何以"全是代码写的"为卖点的作品集项目。

不适合 CAD / STEP 零件，不适合 glTF 资产组装，也不适合平面 2D 生成艺术。

## 目录结构

```
SKILL.md                       常驻加载的路由与硬规则
references/
  design-contract.md           单位、尺寸、种子、零件注册表
  morphology.md                结构语法与体型/建筑原型
  geometry-generators.md       grid / lathe / sweep / loft / SDF 与失败模式
  semantic-assembly.md         命名、锚点、承重先于装饰
  materials-and-light.md       物质化 PBR、程序贴图、摄影棚布光
  motion-and-scale.md          单一时钟、可信的运动、质量分层与烘焙
  verification.md              看渲染结果；超越 build-pass 的检查
scripts/
  scaffold.mjs                 创建起步项目
  check-contract.mjs           不开浏览器，直接跑契约约束
  capture.mjs                  冻结时钟、拍标准视角、核对零件树
SOURCES.md                     每手技法的来源与署名
```

## 署名

本 Skill 综合了七个开源项目的技法，完整清单及许可见 [SOURCES.md](SOURCES.md)。不包含它们的代码，本文为原创。

MIT 许可。
