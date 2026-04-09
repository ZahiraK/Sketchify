const fs = require('fs');
const file = 'C:/Users/DevMachine/Downloads/Sketchify/frontend/src/components/ArtistStudio/CreateSketchbookWizard/FlipbookPreview.jsx';
const lines = fs.readFileSync(file, 'utf8').split('\n');
const newLines = lines.slice(0, 4).concat([
  'import RealBook from "../../Shared/RealBook";',
  '',
  '// ── Format ratios ─────────────────────────────────────────────────────────────',
  'const FORMAT_RATIO = { A4: 3 / 4, A5: 3 / 4, A3: 3 / 4, square: 1, landscape: 4 / 3 };',
  ''
]).concat(lines.slice(336));
fs.writeFileSync(file, newLines.join('\n'));
console.log('Done');
