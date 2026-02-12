# QMD Windows 安装与清理指南

由于本项目已针对 Windows 进行了 **原生适配优化**（解决了 Bash 脚本不兼容和 `/tmp` 路径报错问题），请按照以下步骤重新配置环境。

---

## 1. 清理旧版本 (卸载错误的安装)

如果之前通过 `bun install -g` 远程链接安装过，且出现了 `/bin/bash` 找不到的报错，请先执行清理：

### 自动清理
打开 PowerShell，运行：
```powershell
bun remove -g qmd
```

### 手动强力清理 (如果自动清理失败)
如果仍然提示命令冲突或残留，请执行：
```powershell
# 1. 删除全局缓存目录下的源码
Remove-Item -Recurse -Force "$HOME\.bun\install\global\node_modules\qmd" -ErrorAction SilentlyContinue

# 2. 删除全局命令垫片 (Shim)
Get-ChildItem -Path "$HOME\.bun\bin\qmd*" | Remove-Item -Force
```

---

## 2. 安装当前优化版 (本地源码安装)

现在代码已经完成了 Windows 适配，建议直接从你当前的开发目录进行全局安装。

### 步骤：
1. **进入项目目录**：
   ```powershell
   cd d:\mcpServer\qmd
   ```
2. **执行本地全局链接**：
   ```powershell
   bun link
   ```
   *或者使用：* `bun install -g ./`

### 为什么这样做？
*   **自动生成适配脚本**：Bun 会识别新的 `package.json` 配置，为 Windows 自动生成 `qmd.cmd`。
*   **即时同步**：使用 `bun link` 后，你对源码的任何修改都会立即应用到全局 `qmd` 命令中。

---

## 3. 验证与使用

安装完成后，在**任意新开的终端**中验证：

### 检查状态
```powershell
qmd status
```
*   **预期结果**：Index 路径应指向 `C:/Users/用户名/.cache/qmd/index.sqlite`。

### 常用指令测试
```powershell
# 添加你的知识库目录
qmd collection add "E:\你的文档目录" --name mydocs

# 生成语义搜索向量 (需要一点时间)
qmd embed

# 进行语义搜索 (结合向量搜索和重排序)
qmd query "我想找关于XX的内容"
```

---

## 💡 维护小贴士
*   **数据库清理**：如果想重置索引，运行 `qmd cleanup` 或手动删除 `.cache/qmd` 文件夹。
*   **模型文件**：模型会自动下载到 `.cache/qmd/models`，无需手动干预。
