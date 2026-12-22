const https = require('https');

https.get('https://brainobrain.com/franchising.html', (resp) => {
  let data = '';
  resp.on('data', (chunk) => { data += chunk; });
  resp.on('end', () => {
    // Extract image sources
    const imgRegex = /<img[^>]+src="([^">]+)"/g;
    const images = [];
    let match;
    while ((match = imgRegex.exec(data)) !== null) {
      if (!match[1].includes('logo') && !match[1].includes('icon') && !match[1].includes('data:image')) {
        images.push(match[1]);
      }
    }
    
    // Extract some key text by looking for paragraphs
    const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/g;
    const paragraphs = [];
    while ((match = pRegex.exec(data)) !== null) {
      paragraphs.push(match[1].replace(/<[^>]*>?/gm, '').trim());
    }
      
    // Extract h2/h3
    const hRegex = /<h[23][^>]*>([\s\S]*?)<\/h[23]>/g;
    const headings = [];
    while ((match = hRegex.exec(data)) !== null) {
      headings.push(match[1].replace(/<[^>]*>?/gm, '').trim());
    }

    console.log("--- IMAGES ---");
    console.log(Array.from(new Set(images)).join('\n'));
    console.log("--- HEADINGS ---");
    console.log(headings.join('\n'));
    console.log("--- PARAGRAPHS ---");
    console.log(paragraphs.filter(p => p.length > 20).join('\n\n'));
  });
}).on("error", (err) => {
  console.log("Error: " + err.message);
});
