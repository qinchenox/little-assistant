const http = require('http');
const httpProxy = require('http-proxy');

// 创建代理服务器
const proxy = httpProxy.createProxyServer({});

// 创建HTTP服务器
const server = http.createServer((req, res) => {
  // 将所有请求转发到本地的3000端口
  proxy.web(req, res, { target: 'http://localhost:3000' });
});

// 监听8080端口
const PORT = 8080;
server.listen(PORT, () => {
  console.log(`代理服务器运行在 http://localhost:${PORT}`);
  console.log(`通过此代理可以访问本地的小小助手: http://localhost:${PORT}`);
});

// 处理代理错误
proxy.on('error', (err, req, res) => {
  console.error('代理错误:', err);
  res.writeHead(500, { 'Content-Type': 'text/plain' });
  res.end('代理服务器错误');
});
