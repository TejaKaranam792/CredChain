const hre = require("hardhat");

async function main() {
  console.log("Deploying TrustRegistry to", hre.network.name, "...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer:", deployer.address);
  console.log("Balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH");

  const TrustRegistry = await hre.ethers.getContractFactory("TrustRegistry");
  const trustRegistry = await TrustRegistry.deploy();
  await trustRegistry.waitForDeployment();

  const address = await trustRegistry.getAddress();
  console.log("✅ TrustRegistry deployed at:", address);

  // Export ABI
  const fs = require("fs");
  const path = require("path");
  const artifactDir = path.join(__dirname, "../artifacts");
  if (!fs.existsSync(artifactDir)) fs.mkdirSync(artifactDir, { recursive: true });
  const artifactPath = path.join(artifactDir, "TrustRegistryABI.json");
  const contractArtifact = await hre.artifacts.readArtifact("TrustRegistry");
  fs.writeFileSync(artifactPath, JSON.stringify(contractArtifact.abi, null, 2));
  console.log("✅ TrustRegistry ABI exported to:", artifactPath);

  // Auto-verify on Etherscan if on a live network
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\nWaiting for 5 block confirmations before verification...");
    
    // Wait for exactly 5 block confirmations on the network
    const deployTx = trustRegistry.deploymentTransaction();
    if (deployTx) {
      await deployTx.wait(5);
    } else {
      await new Promise((r) => setTimeout(r, 70000)); // Fallback 70s wait
    }

    try {
      await hre.run("verify:verify", {
        address,
        constructorArguments: [],
      });
      console.log("✅ Contract verified on Etherscan");
    } catch (err) {
      console.error("Verification failed:", err.message);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
