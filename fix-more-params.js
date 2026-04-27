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
        } else if (fullPath.endsWith('.ts')) {
            results.push(fullPath);
        }
    });
    return results;
}
const tsFiles = walk(path.join(process.cwd(), 'src'));
tsFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;
    
    // Some variable names we expect to be strings in function signatures
    const replacements = [
        /id:\s*string/g,
        /houseId:\s*string/g,
        /userId:\s*string/g,
        /ownerId:\s*string/g,
        /tenantId:\s*string/g,
        /bookingId:\s*string/g,
        /agreementId:\s*string/g,
        /paymentId:\s*string/g,
        /listingId:\s*string/g,
        /serviceBookingId:\s*string/g,
        /senderId:\s*string/g,
        /cursor:\s*string/g,
    ];

    replacements.forEach(regex => {
        if (regex.test(content)) {
            content = content.replace(regex, match => match.replace('string', 'number'));
            changed = true;
        }
    });

    if (changed) {
        fs.writeFileSync(file, content);
    }
});
console.log('Fixed more params');
