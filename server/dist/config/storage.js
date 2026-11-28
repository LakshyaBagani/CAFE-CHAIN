"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MENU_IMAGES_BUCKET = void 0;
exports.uploadPublicFile = uploadPublicFile;
const client_s3_1 = require("@aws-sdk/client-s3");
// Neon Object Storage speaks the S3 API. Credentials, endpoint and region come from the standard
// AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3 and AWS_REGION env vars.
const s3 = new client_s3_1.S3Client({ forcePathStyle: true }); // Neon requires path-style addressing
/** public_read bucket that holds menu photos */
exports.MENU_IMAGES_BUCKET = process.env.MENU_IMAGES_BUCKET || "menu-images";
/** Uploads a file and returns the public URL to store in the database. */
function uploadPublicFile(key, body, contentType) {
    return __awaiter(this, void 0, void 0, function* () {
        yield s3.send(new client_s3_1.PutObjectCommand({
            Bucket: exports.MENU_IMAGES_BUCKET,
            Key: key,
            Body: body,
            ContentType: contentType,
            CacheControl: "public, max-age=31536000, immutable", // every upload gets a new key, so it never changes
        }));
        const endpoint = (process.env.AWS_ENDPOINT_URL_S3 || "").replace(/\/+$/, "");
        return `${endpoint}/${exports.MENU_IMAGES_BUCKET}/${key.split("/").map(encodeURIComponent).join("/")}`;
    });
}
