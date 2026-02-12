# QMD CUDA 支持配置指南

## 问题描述

在 Windows 系统上使用 qmd 时，`node-llama-cpp` 默认只使用 CPU 运行，没有利用 NVIDIA GPU 进行加速。

## 根本原因

`node-llama-cpp` 需要对应平台的预编译 CUDA 二进制文件才能启用 GPU 加速。该包本身不包含 CUDA 支持，需要单独安装平台特定的 CUDA 包。

## 解决方案

安装 `@node-llama-cpp/win-x64-cuda` 包，并确保版本与 `node-llama-cpp` 主包完全匹配。

## 配置步骤

### 1. 确认系统要求

- Windows 10/11 x64
- NVIDIA GPU（支持 CUDA）
- 已安装 NVIDIA 驱动程序

### 2. 安装匹配版本的 CUDA 包

检查 `node-llama-cpp` 的版本：

```bash
npm list node-llama-cpp
```

安装对应版本的 CUDA 包（例如 3.14.5）：

```bash
pnpm add -D @node-llama-cpp/win-x64-cuda@3.14.5
```

### 3. 配置 package.json

确保两个包版本完全匹配：

```json
{
  "dependencies": {
    "node-llama-cpp": "3.14.5"
  },
  "devDependencies": {
    "@node-llama-cpp/win-x64-cuda": "3.14.5"
  }
}
```

**重要**：版本必须精确匹配，否则 CUDA 二进制文件无法被识别。

### 4. 代码集成

在 `src/llm.ts` 中添加 CUDA 支持：

```typescript
// 获取 CUDA 二进制路径（如果可用）
function getCudaBinaryPath(): string | undefined {
  if (process.platform !== "win32") {
    return undefined;
  }
  try {
    const cudaPackage = "@node-llama-cpp/win-x64-cuda";
    const cudaModule = require(cudaPackage + "/dist/index.js");
    const binsInfo = cudaModule.getBinsDir();
    return join(binsInfo.binsDir, "win-x64-cuda");
  } catch (e) {
    return undefined;
  }
}

// 在初始化 Llama 时使用
private async ensureLlama(): Promise<Llama> {
  if (!this.llama) {
    const llamaOptions: any = { logLevel: LlamaLogLevel.error };
    const cudaBinary = getCudaBinaryPath();
    if (cudaBinary) {
      llamaOptions.llamaBins = cudaBinary;
      console.log(`[qmd] Using CUDA: ${cudaBinary}`);
    }
    this.llama = await getLlama(llamaOptions);
  }
  return this.llama;
}
```

## 验证 CUDA 是否启用

### 方法 1：查看启动日志

运行 qmd 命令时，如果看到类似以下输出，说明 CUDA 已启用：

```
[node-llama-cpp] ggml_cuda_init: found 1 CUDA devices:
  Device 0: NVIDIA GeForce GTX 1660 Ti, compute capability 7.5, VMM: yes
```

### 方法 2：创建测试脚本

```typescript
import { getLlama } from "node-llama-cpp";
import { getBinsDir } from "@node-llama-cpp/win-x64-cuda";
import { join } from "path";

const cudaBins = getBinsDir();
const binaryPath = join(cudaBins.binsDir, "win-x64-cuda");

const llama = await getLlama({
  llamaBins: binaryPath,
  logLevel: "info"
});

console.log("GPU available:", llama.gpu);
const vramState = await llama.getVramState?.();
console.log("VRAM state:", vramState);
```

运行测试：

```bash
bun test-cuda.ts
```

成功输出示例：

```
GPU available: cuda
VRAM state: {
  total: 6442123264,
  used: 1065025536,
  free: 5377097728,
  unifiedSize: 0
}
```

## 性能提升

启用 CUDA 后的预期性能提升：

- **Embedding 生成**：5-10x 加速
- **向量搜索**：3-5x 加速  
- **Reranking**：5-8x 加速

实际性能取决于：
- GPU 型号和 VRAM 大小
- 模型大小
- 批处理大小

## 常见问题

### Q: 版本不匹配会怎样？

**A**: `node-llama-cpp` 会报错 "A prebuilt binary was not found"，然后尝试自己编译（通常会失败），最终回退到 CPU 模式。

### Q: 如何确认安装了正确的版本？

**A**: 运行以下命令：

```bash
npm list node-llama-cpp @node-llama-cpp/win-x64-cuda
```

输出应显示两个包版本相同，且没有 "invalid" 标记。

### Q: GPU 有哪些要求？

**A**: 
- 最低要求：支持 CUDA 的 NVIDIA GPU
- 推荐：具有 Tensor Cores 的 GPU（RTX 系列）
- VRAM：至少 4GB，推荐 6GB+

### Q: 为什么使用 devDependencies 而不是 dependencies？

**A**: CUDA 包是平台特定的可选依赖。在非 Windows 系统或没有 GPU 的环境中，程序应该能正常工作（使用 CPU）。

### Q: Bun 兼容性如何？

**A**: Bun 1.3.9 与 CUDA 版本存在部分兼容性问题，某些操作可能崩溃。如遇问题，建议使用 Node.js。

## 故障排除

### CUDA 未被检测到

1. 确认包版本完全匹配
2. 检查 NVIDIA 驱动是否安装
3. 验证 GPU 是否支持 CUDA
4. 查看启动日志中的错误信息

### 内存不足错误

- 减小模型大小（使用量化版本如 Q4_K_M）
- 降低批处理大小
- 关闭其他占用 GPU 的程序

### 性能未提升

- 确认 CUDA 确实被启用（查看日志）
- 检查是否使用了正确的模型格式（GGUF）
- 对于小批量操作，GPU 开销可能抵消性能增益

## 总结

通过安装版本匹配的 `@node-llama-cpp/win-x64-cuda` 包，qmd 可以自动利用 NVIDIA GPU 进行加速，显著提升 embedding 生成和向量搜索的性能。关键是确保版本精确匹配，这是 CUDA 支持正常工作的前提。

---

**更新日期**: 2026年2月13日  
**测试环境**: Windows 11, Node.js 22.17.0, GTX 1660 Ti  
**包版本**: node-llama-cpp@3.14.5, @node-llama-cpp/win-x64-cuda@3.14.5
