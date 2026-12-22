const fs = require('fs');
const path = require('path');

const pages = [
  'Home', 'About', 'Programs', 'NlpCamp', 'Franchising', 
  'Awards', 'Blogs', 'Events', 'Gallery', 'Contact', 'Faq'
];

const dir = path.join(__dirname, 'src', 'pages');
if (!fs.existsSync(dir)){
    fs.mkdirSync(dir, { recursive: true });
}

pages.forEach(page => {
  const content = `import React from 'react';
import './${page}.css';

const ${page} = () => {
  return (
    <div className="page-container ${page.toLowerCase()}-page animate-fade-in">
      <div className="container section-padding">
        <h1 className="section-title">${page.replace(/([A-Z])/g, ' $1').trim()}</h1>
        <div className="glass p-8 rounded-xl mt-10">
          <p className="text-center text-lg">Welcome to the ${page.replace(/([A-Z])/g, ' $1').trim()} page. Content is currently being updated.</p>
        </div>
      </div>
    </div>
  );
};

export default ${page};
`;

  const cssContent = `.page-container {
  min-height: 80vh;
}
.p-8 { padding: 2rem; }
.rounded-xl { border-radius: 1rem; }
.mt-10 { margin-top: 2.5rem; }
.text-center { text-align: center; }
.text-lg { font-size: 1.125rem; color: var(--text-light); }
`;

  fs.writeFileSync(path.join(dir, `${page}.jsx`), content);
  fs.writeFileSync(path.join(dir, `${page}.css`), cssContent);
});

console.log('Pages generated successfully!');
