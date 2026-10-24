# Mac Intel Windows Game Loader

这是一个适合 macOS Intel 用户的免费、开源的 Windows 游戏启动器原型，目标是将 Windows 可执行文件（.exe）拖放到桌面应用中，并通过 Wine 兼容层来运行。

它不是 Crossover 的完整克隆，也不承诺能在所有游戏上跑满 100% 兼容；但它提供了一个实际可用的工作流：

- 支持拖放 .exe 文件
- 自动检测 Wine / wine64 / winetricks
- 为每个游戏创建独立 Wine prefix
- 提供低延迟和图形优化选项
- 适合 macOS Intel 平台进行免费尝试

## 设计目标

- 免费：完全依赖开源兼容层（Wine）
- 简单：拖入 .exe 即可启动
- 低延迟：尽量关闭不必要的桌面层开销，预留 DXVK / VKD3D / 环境变量配置
- 兼容：支持常见 Windows 游戏启动流程

## 当前状态

这是一个可运行的桌面应用雏形，适合进行本地开发、实验和二次扩展。它通过 Electron + Node 封装了一个简单的界面，并调用 Wine 来运行 EXE 文件。

## 运行方式

1. 安装 Homebrew
2. 安装 Wine

```bash
brew install --cask wine-stable
```

如果你希望直接使用命令行检测环境：

```bash
npm install
npm run check-env
npm start
```

然后把下载好的 Windows 游戏 .exe 拖到窗口中即可启动。

## 关键限制

- macOS Intel 上并不存在“原生 Windows 运行时”，因此只能通过 Wine/兼容层运行。
- 不是所有游戏都能稳定运行，特别是带 D3D12、反作弊、防篡改检测、特定驱动调用的游戏。
- 画质与延迟能尽量接近，但最终受游戏本身、GPU 驱动栈、兼容层实现和 Apple Metal/Vulkan 兼容性影响。

## 目标适配方向

- Wine + DXVK / VKD3D 配置
- 独立 prefix 以减少相互干扰
- 游戏配置保存（分辨率、按键、兼容性模式）
- 更好的错误提示和日志记录

## 注意

这个项目适合作为免费兼容层启动器模板，不保证能代替 Crossover 或 Steam Proton 在所有游戏上的表现。它适合用于实验、学习和自定义 Windows 游戏启动流程。
