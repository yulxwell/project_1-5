const fs = require('fs');
const path = require('path');
const dir = 'src/data/etfs';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts') && f !== 'index.ts');
files.forEach(file => {
    const c = fs.readFileSync(path.join(dir, file), 'utf8');
    const vals = c.match(/direction:\s*["'][^"']*["']/g) || [];
    const invalid = vals.filter(v => !v.includes('Long') && !v.includes('Inverse'));
    if (invalid.length > 0) {
        console.log('BAD in ' + file + ': ' + invalid.join(', '));
    } else {
        const longs = (c.match(/direction.*Long/g) || []).length;
        const invs = (c.match(/direction.*Inverse/g) || []).length;
        console.log(file + ': Long=' + longs + ', Inverse=' + invs);
    }
});
