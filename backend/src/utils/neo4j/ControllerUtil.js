module.exports.parseRequestProperties = (properties) => {
    // Convert numerical values to numbers
    for (const key in properties) {
        if (!isNaN(properties[key])) {
            properties[key] = Number(properties[key]);
        }
    }

    return properties;
}

module.exports.getQueryLabels = (req) => {
    // Extract labels from comma-separated string
    return (req.query.labels ? req.query.labels.split(',').map(l => l.trim()) : []);
}

module.exports.getQueryProperties = (req) => {
    // Extract properties with "properties." prefix
    const properties = {};

    for (const key in req.query) {
        if (key.startsWith("properties.")) {
            const propKey = key.replace("properties.", "");
            properties[propKey] = req.query[key];
        }
    }

    return properties;
}
