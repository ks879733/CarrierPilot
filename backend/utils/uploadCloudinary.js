import cloudinary from "../config/cloudinory.js";

const uploadToCloudinary = (buffer, publicId) => {
    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "careerpilot/resumes",
                public_id: publicId,
                resource_type: "raw"
            },
            (error, result) => {

                if (error) {
                    console.log("ERROR OBJECT:", error);

                    console.log(
                        "ERROR PROPERTIES:",
                        Object.getOwnPropertyNames(error)
                    );

                    console.log("ERROR DETAILS:", {
                        message: error.message,
                        http_code: error.http_code,
                        name: error.name,
                        stack: error.stack
                    });

                    return reject(error);
                }

                console.log("Cloudinary Upload Success:", result);

                resolve({
                    url: result.secure_url,
                    publicId: result.public_id
                });
            }
        );

        stream.end(buffer);
    });
};

export default uploadToCloudinary;