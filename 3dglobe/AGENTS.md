# AGENTS.md

本文件是本仓库的协作约定。任何在本仓库工作的 AI 代理或自动化脚本，动手之前都必须先读完本文件。

## 一、本地环境

- 本地终端是 **Windows PowerShell 5.1**（实测 `$PSVersionTable.PSVersion` 为 `5.1.26100.9444`，`PSEdition` 为 `Desktop`，.NET 为 `4.0.30319.42000`）。不是 PowerShell 7，也不是 bash。
- 写命令和脚本必须按 PowerShell 5.1 的语法来：
  - 不支持 `&&`、`||`、`??` 和三元运算符 `条件 ? a : b`；需要串联逻辑时用 `if`、`-and`、`-or`、`;`。
  - `Get-ChildItem -File`、`-Directory` 这类 5.1 已支持的参数可以正常用；拿不准的新语法先实测再用，不要凭 PowerShell 7 的经验硬写。
  - 把外部程序的输出当对象用容易踩坑；需要解析外部命令输出时先转成字符串，例如 `& $git status 2>&1 | ForEach-Object { "$_" }`。
  - PowerShell 5.1 读取**无 BOM 的 .ps1 脚本**时按系统 ANSI（本机为 GBK/936）解码，脚本里含中文就会乱码或解析失败。因此：含中文的 PowerShell 脚本请存成 **UTF-8 with BOM**；纯 ASCII 脚本可以无 BOM。文档、配置、提交信息仍按仓库统一要求使用 UTF-8 无 BOM + LF。
- 控制台代码页是 936，外部程序输出中文可能乱码；需要干净中文输出时先切到 UTF-8：

  ```powershell
  chcp 65001 > $null
  [Console]::OutputEncoding = [Text.Encoding]::UTF8
  ```

## 二、如何调用 git

本机**没有安装系统级 Git**，`git` 不在 `PATH` 上，也没有 `~/.gitconfig`。所有 Git 操作一律使用 MinGit：

| 项 | 值 |
| --- | --- |
| 根目录 | `E:\bengewu\konoha\git` |
| 版本 | `git version 2.55.0.windows.5` |
| 可执行文件 | `E:\bengewu\konoha\git\cmd\git.exe` |

**统一使用 `cmd\git.exe`**，不要换用 `mingw64\bin\git.exe` 等其它副本，避免各自推断出的运行环境不一致。

### 推荐方式：每个新会话先把 MinGit 加进当前进程的 PATH

只影响当前 PowerShell 会话，不改系统环境变量，之后可以直接写 `git xxx`：

```powershell
$env:Path = 'E:\bengewu\konoha\git\cmd;' + $env:Path
git --version
```

### 另一方式：用绝对路径调用

`&` 是 PowerShell 的调用运算符，路径含空格时也必须用 `&` 加引号：

```powershell
& 'E:\bengewu\konoha\git\cmd\git.exe' status
```

### 常用命令与写代理脚本时的注意点

```powershell
$git = 'E:\bengewu\konoha\git\cmd\git.exe'
& $git status
& $git add <路径>
& $git --no-pager log --oneline
& $git --no-pager diff
& $git commit -F <提交信息文件>
```

- 非交互场景一律加 `--no-pager`（或 `-c core.pager=cat`），否则分页器会挂住。
- 提交信息不要用 `-m` 直接塞长中文：PowerShell 5.1 传参给外部程序时容易走 ANSI 编码导致乱码。正确做法是把提交信息写成 **UTF-8 无 BOM** 的临时文件，再用 `git commit -F <文件>`；用 .NET 写无 BOM 文件：

  ```powershell
  [IO.File]::WriteAllText($path, $text, (New-Object Text.UTF8Encoding $false))
  ```

- 中文文件名需要 `core.quotepath=false`（本仓库已配置），否则 `git status` 里会显示成八进制转义。
- 提交前用 `git status` 和 `git --no-pager diff --cached` 自查，确认没有把临时文件、换行噪声一起提交。

## 三、提交约定

### 提交身份

| 项 | 值 |
| --- | --- |
| `user.name` | `3gsurfing` |
| `user.email` | `3gsurfing+2026.10.31.18@shuiwei.bengewu.cn` |

以上已写入本仓库的 `.git/config`（`--local`），提交时直接使用，不要用 `--author` 覆盖，也不要改成其它身份。

### 换行与编码

- 仓库内文件一律 **LF**。本仓库已设置 `core.autocrlf=false`、`core.eol=lf`，并新增 `.gitattributes`（`* text=auto eol=lf`）同时约束检出和提交两个方向。
- 注意 MinGit 的**系统级**配置里是 `core.autocrlf=true`，本仓库靠本地配置 + `.gitattributes` 覆盖它。用其它 Git 客户端打开本仓库时，先确认它同样按 LF 工作。
- 提交信息使用 UTF-8 编码（`i18n.commitEncoding=utf-8`、`i18n.logOutputEncoding=utf-8`）。
- 新增二进制文件（图片、字体、压缩包等）时，在 `.gitattributes` 里标注 `binary`，避免被当作文本处理。

### 提交信息风格：仿 Linux kernel

- 第一行是主题行：祈使语气、一句话说清"做了什么"，**不超过 50 个字符**（中文按 2 列计，约 25 个汉字），**结尾不加句号**。
- 主题行可以带 `子系统:` 前缀，例如 `文档: 补充 git 调用方式`。
- 主题行与正文之间**空一行**；正文每行**不超过 72 列**（中文约 36 字/行），分段之间同样空行。
- 正文写**为什么**这样改、改了什么、有什么影响或副作用；不要写"新增了 xxx 文件"这类复述 `git status` 的废话。
- 只使用**中文（zh-CN）**，不要中英混杂，不写英文句子；命令名、路径、标识符等技术名词可保留原文。
- **多个文件的改动可以合并为一个提交**：一个提交解决一件事，而不是一个文件一个提交；互不相关的改动才拆开。
- 不要提交与本次改动无关的格式化、空白、换行噪声。

## 四、工作方式

- **每次开始新任务前，必须先用提问工具向用户提问**，把目标、范围、验收标准中不清楚的地方问明白；**任务一旦开始，中途不得再次提问**，遇到分叉自己查证、自己决策，并在最终结果里说明所做的假设。
- 除非另有要求，本项目一律推荐**第一性原理**：先把问题拆到最基本的事实、约束和事实来源，再从这些事实往上推导方案；不要因为"惯例如此"或"模板是这样"就直接照搬。
- **欢迎头脑风暴**：可以给出多个备选方案、对比取舍、说明各自代价，不要过早收敛到第一个想法。
- **所有任务完成后停止**：交付即止。不要自行扩展任务、不要顺手做没被要求的改动、也不要接着开工下一个任务。

## 五、仓库现状

- 2026-10-31 用 MinGit 2.55.0 在 `D:\deepseek\3dglobe` 执行 `git init` 初始化，默认分支为 `master`。
- 首个提交包含本文件与 `.gitattributes`。
