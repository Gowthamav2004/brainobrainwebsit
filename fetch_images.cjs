const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const targetUrl = 'http://www.brainobrain.com/gallery.html';
const outputDir = path.join(__dirname, 'public', 'images', 'gallery');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

http.get(targetUrl, (res) => {
  let data = '';
  res.on('data', chunk => {
    data += chunk;
  });
  
  res.on('end', () => {
    const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
    let match;
    let count = 0;
    const urls = [];
    
    while ((match = imgRegex.exec(data)) !== null) {
      let src = match[1];
      if (src.startsWith('data:')) continue;
      
      let absUrl = new url.URL(src, targetUrl).href;
      if (absUrl.toLowerCase().match(/\.(jpg|jpeg|png)$/)) {
        urls.push(absUrl);
      }
    }
    
    // Unique URLs only
    const uniqueUrls = [...new Set(urls)];
    const toDownload = uniqueUrls.slice(0, 15);
    console.log(`Found ${toDownload.length} unique images to download...`);
    
    toDownload.forEach(imgUrl => {
      const filename = path.basename(new url.URL(imgUrl).pathname);
      if (!filename) return;
      const dest = path.join(outputDir, filename);
      
      const file = fs.createWriteStream(dest);
      const client = imgUrl.startsWith('https') ? https : http;
      
      client.get(imgUrl, (response) => {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`Downloaded ${filename}`);
        });
      }).on('error', (err) => {
        fs.unlink(dest, () => {});
        console.error(`Error downloading ${imgUrl}: ${err.message}`);
      });
    });
  });
}).on('error', (err) => {
  console.error("Error fetching page:", err.message);
});
