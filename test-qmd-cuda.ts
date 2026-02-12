import { LlamaCpp } from "./src/llm.ts";

async function testQmdCuda() {
  console.log("=== Testing QMD with CUDA ===\n");
  
  const llm = new LlamaCpp({
    embedModelUri: "hf:mradermacher/embeddinggemma-GGUF/embeddinggemma.Q4_K_M.gguf",
  });

  console.log("Loading embedding model...");
  const result = await llm.embed("Hello, world!");
  
  console.log("\nEmbedding generated:");
  console.log("- Dimensions:", result.embedding.length);
  console.log("- Model:", result.model);
  console.log("- First 5 values:", result.embedding.slice(0, 5));
  
  console.log("\n✅ CUDA is working if you saw GPU initialization messages above!");
}

testQmdCuda().catch(console.error);
