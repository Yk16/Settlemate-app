const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        if (file === 'node_modules' || file === 'dist' || file === '.git' || file === 'client') return;
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(fullPath));
        } else if (fullPath.endsWith('.controller.ts') || fullPath.endsWith('.routes.ts')) {
            results.push(fullPath);
        }
    });
    return results;
}
const files = walk(path.join(process.cwd(), 'src'));

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;

    // This is naive but might fix most:
    // Any instance of  ` id ` going to a function as param.
    // Let's replace `(req.user!.userId, id)` with `(req.user!.userId, Number(id))`
    // and `(id, ` with `(Number(id), ` and `, id)` with `, Number(id))`
    // Better, we just convert params on extraction.
    // e.g. `const { id } = req.params;` -> `const id = Number(req.params.id);`
    // `const { houseId } = req.params;` -> `const houseId = Number(req.params.houseId);`

    if (content.includes('const { id } = req.params;')) {
        content = content.replace(/const \{ id \} = req\.params;/g, 'const id = Number(req.params.id);');
        changed = true;
    }
    if (content.includes('const { houseId } = req.params;')) {
        content = content.replace(/const \{ houseId \} = req\.params;/g, 'const houseId = Number(req.params.houseId);');
        changed = true;
    }
    if (content.includes('const { bookingId } = req.params;')) {
        content = content.replace(/const \{ bookingId \} = req\.params;/g, 'const bookingId = Number(req.params.bookingId);');
        changed = true;
    }
    if (content.includes('const { listingId } = req.params;')) {
        content = content.replace(/const \{ listingId \} = req\.params;/g, 'const listingId = Number(req.params.listingId);');
        changed = true;
    }
    if (content.includes('const { serviceId } = req.params;')) {
        content = content.replace(/const \{ serviceId \} = req\.params;/g, 'const serviceId = Number(req.params.serviceId);');
        changed = true;
    }
    // req.user might be an issue. But we changed userId: number in TS. 

    if (changed) {
        fs.writeFileSync(file, content);
    }
});

console.log('Fixed controllers');
