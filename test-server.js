const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(`
    <html>
      <body>
        <h1>🎉 Server is working!</h1>
        <p>If you can see this, localhost access is working.</p>
        <p>Time: ${new Date().toLocaleString()}</p>
      </body>
    </html>
  `);
});

const PORT = 8080;
server.listen(PORT, '127.0.0.1', () => {
  console.log(`✅ Test server running at http://127.0.0.1:${PORT}`);
  console.log(`✅ Also try: http://localhost:${PORT}`);
});