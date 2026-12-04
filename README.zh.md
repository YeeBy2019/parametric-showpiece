# Parametric Showpiece

**参数化建模 Agent Skill：所有顶点在浏览器运行时由代码生成 —— 没有模型文件、没有图片贴图、没有 HDR 环境图。**

[English](README.md) · [SKILL.md](SKILL.md) · [来源与署名](SOURCES.md)

![一只完全由代码生成的黄铜陀螺仪，在转台上缓慢旋转](assets/gimbal-turntable.gif)

这个 Skill 把"做一个惊艳的 3D 作品"变成一条可重复的工程流水线。它提炼自 GitHub 上一批最受好评的纯代码 3D 项目真正的做法，而不是泛泛的建模建议。

产物不是一个网格，而是一个可运行的项目：**设计契约**、少量**几何生成器**、**语义化零件树**、描述**物质**的材质、**生成出来的光环境**，以及证明有人真的看过渲染结果的**验证证据**。

## 为什么是纯代码

下载来的 `.glb` 是一个已经结束的答案。参数化模型是一个可以不断追问的问题：

- 改一个尺寸，整个物体重建，接缝、木纹和 UV 依然正确；
- 种子决定可复现的个体，`createSubject(id, { seed })` 给你的是一个家族，不是一个资产；
- 零件有名字，场景可以拆解、检查、挂接和动画化；
- 整个模型是文本——可以 diff、可以 review、可以进版本管理。

代价也很坦诚：纯代码达不到 3D 扫描的写实度。换来的是零资产依赖、无限变化，以及每一个几何决定都能追溯到某个参数。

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

同样八个动作，换一个题材——一座哥特塔楼，所有窗都出自同一个两心尖拱生成器：

![一座完全由代码生成的哥特塔楼](assets/gothic-tower.png)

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
npm run verify
```

脚手架会创建最小的 Vite + Three.js 项目：设计契约、生成器工具箱、语义化模型、摄影棚布光渲染器，以及 `window.__showpiece` 检查钩子。它拒绝覆盖已有目录，也不会替你安装依赖或启动服务。

## 看图验证，而不是看构建通过

```bash
npm run dev                                             # 一个终端
node <skill-dir>/scripts/capture.mjs http://localhost:5173 --out captures
```

截图脚本把时钟冻结在 `u = 0`，依次拍下五个标准视角，写出 `report.json`（声明零件数、网格数、三角面数、控制台错误）。只要有一个声明过的零件不在场景里，它就返回非零。

## 适合做什么

程序化建筑与逐层搭建动效 · 生成式生物与动物 · 产品级物件研究 · 纯代码雕塑与装置 · 任何"亮点就是全是代码写的"的作品集项目。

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
  motion-and-scale.md          单一时钟、诚实的运动、质量分层与烘焙
  verification.md              看渲染结果；超越 build-pass 的检查
scripts/
  scaffold.mjs                 创建起步项目
  capture.mjs                  冻结时钟、拍标准视角、核对零件树
SOURCES.md                     每手技法的来源与署名
```

## 署名

本 Skill 综合了七个开源项目的技法，完整清单及许可见 [SOURCES.md](SOURCES.md)。不包含它们的代码，本文为原创。

MIT 许可。
