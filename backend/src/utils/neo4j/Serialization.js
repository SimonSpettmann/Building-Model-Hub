const cbor = require('cbor');

// Helper function to encode CBOR data safely for JSON storage
module.exports.encode = (data) => {
    return Buffer.from(cbor.encode(data)).toString('base64');
}

// Helper function to decode Base64 back to CBOR
module.exports.decode = (base64String) => {
    return cbor.decode(Buffer.from(base64String, 'base64'));
}
