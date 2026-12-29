![workflow](https://github.com/ZJRobocon-SSL/ssl-status-board/actions/workflows/config.yml/badge.svg)
[![Release](https://img.shields.io/github/release/ZJRobocon-SSL/ssl-status-board.svg?style=flat-square)](https://github.com/ZJRobocon-SSL/ssl-status-board/releases/latest)

# SSL Status Board

本项目基于 [RoboCup-SSL/ssl-status-board](https://github.com/RoboCup-SSL/ssl-status-board) 开发，用于在大屏幕上展示 RoboCup 小型组（Small Size League，SSL）的比分、比赛阶段和裁判指令。

## 界面汉化

比赛阶段和比赛事件的中文用词参考了 RoboCup 世界杯中国公开赛小型组和浙江省大学生机器人竞赛小型足球机器人比赛的规则。

## 添加队徽

将 PNG 格式的队徽放入 [队徽目录](frontend/src/assets/logos)，再将不含扩展名的文件名添加到 [teamLogo.ts](frontend/src/helpers/teamLogo.ts) 的 `knownLogos` 中。匹配队徽时会忽略队名中的空白和英文字母大小写。

## 下载与运行

1. 从 [最新版本](https://github.com/ZJRobocon-SSL/ssl-status-board/releases/latest) 下载适用于当前操作系统和处理器架构的可执行文件。如需旧版本，请查看 [全部版本](https://github.com/ZJRobocon-SSL/ssl-status-board/releases)。
2. 在终端中运行下载的文件。Linux 和 macOS 用户如遇权限不足，可先执行 `chmod +x <文件名>`。
3. 在浏览器中打开 [http://localhost:8082](http://localhost:8082)。

如需在裁判指令长时间未变化时显示其他网页，可在看板地址中指定等待秒数和目标网址。例如，以下地址会在 420 秒后显示视频：
`http://localhost:8082?showVideoAfter=420&url=https://www.youtube.com/watch?v=-ELTaLJFBbo&list=PLQrim-8rpc7xWquV845w3ipiVfNB2Hsx4`

### 命令行参数

- `-address string`

	网页和 API 的监听地址，默认为 `:8082`。
- `-refereeAddress string`

	裁判盒（ssl-game-controller）的组播地址，默认为 `224.5.23.1:10003`。
- `-skipInterfaces string`

	接收组播时忽略的网卡名称，多个名称用逗号分隔。

### 运行要求
 * 无运行时软件依赖（仅开发时需要安装依赖）
 * 64 位的 Linux、Windows 或 macOS（如需 32 位可自行编译）
 * 支持现代 Web 的浏览器（主要在 Chrome 上测试）
 
## 开发

### 依赖
在开始开发前请先安装以下依赖：

 * Go（Ubuntu 用户可使用 GVM 安装）
 * Node.js（Ubuntu 用户可使用 nvm 安装）

可在 [GitHub Actions 工作流](.github/workflows/config.yml) 中查看兼容的版本。

### 前端

参考 [frontend/README.md](frontend/README.md)

### 构建
如需将程序安装到 Go 的可执行文件目录，请运行：

```shell
make install
```

构建并生成二进制文件：

```shell
make build
```

### 运行
构建并运行主程序：

```shell
make run
```
