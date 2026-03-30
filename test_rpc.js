const { ethers } = require("ethers");

async function testStaticProvider() {
  const sepoliaRpc = "https://ethereum-sepolia-rpc.publicnode.com";
  console.log("Testing Sepolia RPC with STATIC NETWORK:", sepoliaRpc);

  try {
    // This replicates the fix: providing 11155111 (Sepolia)
    const provider = new ethers.JsonRpcProvider(sepoliaRpc, 11155111, {
      staticNetwork: true
    });
    
    console.log("1. Provider initialized.");
    
    // Test a real call
    const blockNumber = await provider.getBlockNumber();
    console.log("2. Success! Current Block Number:", blockNumber);
    
    const network = await provider.getNetwork();
    console.log("3. Internal chainId:", network.chainId);
    
    console.log("\nCONCLUSION: Static network config skips the failing detection probe.");
  } catch (e) {
    console.error("FAILED even with static config:", e);
  }
}

testStaticProvider();
