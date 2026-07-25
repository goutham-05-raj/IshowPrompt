module.exports = {
  apps: [
    {
      name: "prompt-pro-server",
      script: "npm",
      args: "start",
      cwd: "./server",
      env: {
        NODE_ENV: "production",
      }
    }
  ]
};
