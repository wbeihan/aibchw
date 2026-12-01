# AGENTS.md

本仓库的协作约定，供在此目录工作的智能体遵循。

## 本地环境

本地终端为 Windows PowerShell 5.1，不是 Bash。写命令时按 PowerShell 5.1 语法处理：变量以 `$` 开头，调用带路径的可执行文件要用调用操作符 `&`，管道、引号与重定向行为都和 Bash 不同。

## 如何调用 git

系统 PATH 中没有可直接使用的 git，请使用已备好的 MinGit：

```powershell
$git = 'E:\bengewu\konoha\git\cmd\git.exe'
& $git -C 'D:\deepseek\canaria' status
```

要点：

- 优先用 `cmd\git.exe`，它是 MinGit 的入口，会正确设置运行环境；`mingw64\bin\git.exe` 不作为日常调用入口。
- PowerShell 5.1 中调用含路径的程序必须加 `&`，直接写路径只会输出字符串而不执行。
- 用 `-C <仓库路径>` 显式指定仓库，不依赖当前工作目录，避免路径歧义。

## 提交与身份

- 提交身份：`shouko <canaria+2026.12.01.12@shuiwei.bengewu.cn>`。已写入本仓库的 local 配置，不写全局，不影响其他项目。
- 提交风格：linux kernel like。标题短小、命令式语气、结尾不加句号；标题与正文之间空一行；正文每行不超过 72 字符；末尾保留 `Signed-off-by: shouko <canaria+2026.12.01.12@shuiwei.bengewu.cn>` 签名行。
- 语言：zh-CN only。提交信息与文档正文一律简体中文，专有名词、路径、命令和签名行保留原文。
- 换行：LF only。仓库与工作区统一 LF，不启用 CRLF 转换，`core.autocrlf` 设为 `false`；写入文件后确认没有 `CRLF`。
- 多个文件可以合并为一个提交，不必一文件一提交。

## 任务流程

- 每次进行新任务前使用工具提问，明确需求边界；任务中途不得再次提问，遇到问题先按已有信息自行判断。
- 除非另有要求，否则推荐在本项目中使用第一性原理：从基本事实出发推导，不直接照搬惯例。
- 欢迎头脑风暴，可以提出多种方案供选择。
- 所有任务完成后停止，不主动追加额外工作。
