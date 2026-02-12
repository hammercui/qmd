import { getLlama, LlamaLogLevel } from "node-llama-cpp";
import { getBinsDir } from "@node-llama-cpp/win-x64-cuda";
import { join } from "path";

async function testCuda() {
  console.log("Testing CUDA support...");
  
  // Use prebuilt CUDA binary
  const cudaBins = getBinsDir();
  const binaryPath = join(cudaBins.binsDir, "win-x64-cuda");
  console.log("Binary path:", binaryPath);
  
  const llama = await getLlama({
    llamaBins: binaryPath,
    logLevel: LlamaLogLevel.info
  });
  
  console.log("GPU available:", llama.gpu);
  console.log("GPU device names:", llama.gpuDeviceNames);
  console.log("GPU type:", llama.gpuType);
  
  const vramState = await llama.getVramState?.();
  console.log("VRAM state:", vramState);
}

testCuda().catch(console.error);
