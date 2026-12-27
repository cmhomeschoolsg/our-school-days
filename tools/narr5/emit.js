// writes data/books-y5.js from /home/claude/build/narr5.json
const fs = require('fs');
const b = JSON.parse(fs.readFileSync(process.argv[2] || '/home/claude/build/narr5.json', 'utf8'));
fs.writeFileSync(__dirname + '/../../data/books-y5.js', '// The older girl’s narration books, Year 5 Term 3 (built by tools/narr5/narr5.py)\nwindow.BOOKS = window.BOOKS || {};\nObject.assign(window.BOOKS, ' + JSON.stringify(b) + ');\n');
