const crypto = require('crypto');

exports.computeHash = (buffer) => {
    return crypto.createHash('sha256').update(buffer).digest('hex');
}

exports.groupByType = (files) => {
    return files.reduce((groups, file) => {
        const type = file.type;

        if (!groups[type]) groups[type] = [];
        groups[type].push(file);

        return groups;
    }, {});
}
