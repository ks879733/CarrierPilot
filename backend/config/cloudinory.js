import { v2 as cloudinary } from "cloudinary"

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  
});
console.log({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY ? "Loaded" : "Missing",
    apiSecret: process.env.CLOUDINARY_API_SECRET ? "Loaded" : "Missing"
});
cloudinary.api.ping()
    .then(result => {
        console.log("Cloudinary Connection:", result);
    })
    .catch(error => {
        console.log("Cloudinary Connection Error:", error);
    });


export default cloudinary