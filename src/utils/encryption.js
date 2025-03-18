// import crypto from "crypto";

// const algorithm = "aes-256-cbc";
// const IV_LENGTH = 16;

// const ENCRYPTION_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_KEY;

// export const decrypt = (text) => {
//     const textParts = text.split(":");
//     const iv = Buffer.from(textParts.shift(), "hex");
//     const encryptedText = Buffer.from(textParts.join(":"), "hex");
//     const decipher = crypto.createDecipheriv(algorithm, Buffer.from(ENCRYPTION_KEY), iv);
//     let decrypted = decipher.update(encryptedText);

//     decrypted = Buffer.concat([decrypted, decipher.final()]);

//     return decrypted.toString();
// };

// //////////////////////////////////////////////////////////////////////////////
// //////////////////////////////////////////////////////////////////////////////
// //////////////////////////////////////////////////////////////////////////////
// //////////////////////////////////////////////////////////////////////////////

// import "react-native-get-random-values";
// import { Buffer } from "buffer";
// import crypto from "crypto-browserify";

// const algorithm = "aes-256-cbc";
// const IV_LENGTH = 16;
// const ENCRYPTION_KEY = Buffer.from(process.env.NEXT_PUBLIC_ENCRYPTION_KEY, "hex");

// export const decrypt = (text) => {
//     if (!text) {
//         throw new Error("Decrypt function received undefined text!");
//     }

//     const textParts = text.split(":");
//     const iv = Buffer.from(textParts.shift(), "hex");
//     const encryptedText = Buffer.from(textParts.join(":"), "hex");

//     const decipher = crypto.createDecipheriv(algorithm, ENCRYPTION_KEY, iv);
//     let decrypted = decipher.update(encryptedText);

//     decrypted = Buffer.concat([decrypted, decipher.final()]);
//     return decrypted.toString();
// };


// //////////////////////////////
// //////////////////////////////
// //////////////////////////////
// //////////////////////////////
// //////////////////////////////
// //////////////////////////////


// import crypto from 'react-native-quick-crypto';
// import { Buffer } from "buffer";


// const algorithm = "aes-256-cbc";
// const IV_LENGTH = 16;

// const ENCRYPTION_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_KEY;

// export const decrypt = (text) => {
//     const textParts = text.split(":");
//     const iv = Buffer.from(textParts.shift(), "hex");
//     const encryptedText = Buffer.from(textParts.join(":"), "hex");
//     const decipher = crypto.createDecipheriv(algorithm, Buffer.from(ENCRYPTION_KEY), iv);
//     let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
//     decrypted += decipher.final('utf8');

//     // decrypted = Buffer.concat([decrypted, decipher.final()]);

//     return decrypted.toString();
// };







// ///////////////////////////////////////////////////////////////////
// ///////////////////////////////////////////////////////////////////
// ///////////////////////////////////////////////////////////////////
// ///////////////////////////////////////////////////////////////////

import crypto from 'react-native-quick-crypto';
import { Buffer } from "buffer";

const algorithm = "aes-256-cbc";
const IV_LENGTH = 16;

// Ensure ENCRYPTION_KEY is 32 bytes
const ENCRYPTION_KEY_RAW = process.env.NEXT_PUBLIC_ENCRYPTION_KEY;
if (!ENCRYPTION_KEY_RAW) {
    throw new Error("ENCRYPTION_KEY is missing in env!");
}

// Convert key properly based on format
let ENCRYPTION_KEY;
if (ENCRYPTION_KEY_RAW.length === 32) {
    ENCRYPTION_KEY = Buffer.from(ENCRYPTION_KEY_RAW, "utf-8"); // Normal string
} else if (ENCRYPTION_KEY_RAW.length === 64) {
    ENCRYPTION_KEY = Buffer.from(ENCRYPTION_KEY_RAW, "hex"); // Hex string
} else {
    throw new Error(`Invalid key length: Expected 32 characters (UTF-8) or 64 characters (Hex), but got ${ENCRYPTION_KEY_RAW.length}.`);
}

export const decrypt = (text) => {
    try {
        if (!text) {
            throw new Error("decrypt function received undefined or empty text!");
        }

        // console.log("Decrypting text:", text);
        const textParts = text.split(":");

        if (textParts.length < 2) {
            throw new Error("Invalid encrypted text format");
        }

        const iv = Buffer.from(textParts.shift(), "hex");
        const encryptedText = Buffer.from(textParts.join(":"), "hex");

        const decipher = crypto.createDecipheriv(algorithm, ENCRYPTION_KEY, iv);
        decipher.setAutoPadding(true); 

        let decrypted = decipher.update(encryptedText, "hex", "utf8");
        decrypted += decipher.final("utf8");

        return decrypted;
    } catch (error) {
        console.error("Decryption Error:", error);
        throw error;
    }
};
