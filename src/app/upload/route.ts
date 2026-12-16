// import { NextResponse } from "next/server";

// type ImgBBResponse = {
//     success: boolean;
//     data?: {
//         url?: string;
//     };
//     error?: {
//         message?: string;
//     };
// };

// export async function POST(request: Request) {
//     try {
//         // Get ImgBB API Key from environment variable
//         const apiKey = process.env.IMGBB_API_KEY;

//         if (!apiKey) {
//             return NextResponse.json(
//                 { message: "ImgBB API key is missing." },
//                 { status: 500 }
//             );
//         }

//         // Get image from request
//         const formData = await request.formData();
//         const image = formData.get("image");

//         if (!(image instanceof File) || image.size === 0) {
//             return NextResponse.json(
//                 { message: "Please select an image." },
//                 { status: 400 }
//             );
//         }

//         // Maximum image size: 5 MB
//         if (image.size > 5 * 1024 * 1024) {
//             return NextResponse.json(
//                 { message: "Image size must be less than 5 MB." },
//                 { status: 400 }
//             );
//         }

//         // Allowed image formats
//         const allowedTypes = [
//             "image/jpeg",
//             "image/png",
//             "image/webp",
//         ];

//         if (!allowedTypes.includes(image.type)) {
//             return NextResponse.json(
//                 { message: "Only JPG, PNG and WEBP images are allowed." },
//                 { status: 400 }
//             );
//         }

//         // Prepare ImgBB upload data
//         const uploadData = new FormData();
//         uploadData.append("image", image);

//         // Send image to ImgBB
//         const apiUrl = new URL("https://api.imgbb.com/1/upload");
//         apiUrl.searchParams.set("key", apiKey);

//         const response = await fetch(apiUrl, {
//             method: "POST",
//             body: uploadData,
//         });

//         const result = (await response.json()) as ImgBBResponse;

//         if (!response.ok || !result.success || !result.data?.url) {
//             return NextResponse.json(
//                 {
//                     message:
//                         result.error?.message || "Image upload failed.",
//                 },
//                 { status: 502 }
//             );
//         }

//         // Return uploaded image URL
//         return NextResponse.json({
//             success: true,
//             url: result.data.url,
//         });

//     } catch (error) {
//         console.error("ImgBB Upload Error:", error);

//         return NextResponse.json(
//             { message: "Something went wrong during image upload." },
//             { status: 500 }
//         );
//     }
// }


// import { NextResponse } from "next/server";

// export const runtime = "nodejs";

// type ImgBBResponse = {
//     success?: boolean;
//     data?: {
//         url?: string;
//     };
//     error?: {
//         message?: string;
//     };
// };

// export async function POST(request: Request) {
//     try {
//         // Get ImgBB API Key
//         const apiKey = process.env.IMGBB_API_KEY;

//         if (!apiKey) {
//             console.error("ImgBB API Key is missing.");

//             return NextResponse.json(
//                 {
//                     success: false,
//                     message: "ImgBB API key is missing.",
//                 },
//                 { status: 500 }
//             );
//         }

//         // Get image from request
//         const formData = await request.formData();
//         const image = formData.get("image");

//         if (!(image instanceof File) || image.size === 0) {
//             return NextResponse.json(
//                 {
//                     success: false,
//                     message: "Please select an image.",
//                 },
//                 { status: 400 }
//             );
//         }

//         // Check image size (5 MB)
//         if (image.size > 5 * 1024 * 1024) {
//             return NextResponse.json(
//                 {
//                     success: false,
//                     message: "Image size must be less than 5 MB.",
//                 },
//                 { status: 400 }
//             );
//         }

//         // Allowed image formats
//         const allowedTypes = [
//             "image/jpeg",
//             "image/png",
//             "image/webp",
//         ];

//         if (!allowedTypes.includes(image.type)) {
//             return NextResponse.json(
//                 {
//                     success: false,
//                     message: "Only JPG, PNG and WEBP images are allowed.",
//                 },
//                 { status: 400 }
//             );
//         }

//         // Prepare upload data
//         const uploadData = new FormData();
//         uploadData.append("image", image, image.name);

//         // ImgBB API URL
//         const apiUrl = new URL("https://api.imgbb.com/1/upload");
//         apiUrl.searchParams.set("key", apiKey);

//         // Upload image to ImgBB
//         const response = await fetch(apiUrl, {
//             method: "POST",
//             body: uploadData,
//             cache: "no-store",
//         });

//         const result = (await response.json()) as ImgBBResponse;

//         // Check upload response
//         if (
//             !response.ok ||
//             !result.success ||
//             !result.data?.url
//         ) {
//             console.error("ImgBB Response Error:", result);

//             return NextResponse.json(
//                 {
//                     success: false,
//                     message:
//                         result.error?.message ||
//                         "Image upload failed.",
//                 },
//                 { status: 502 }
//             );
//         }

//         // Return image URL
//         return NextResponse.json({
//             success: true,
//             url: result.data.url,
//         });

//     } catch (error) {
//         console.error("ImgBB Upload Error:", error);

//         return NextResponse.json(
//             {
//                 success: false,
//                 message:
//                     error instanceof Error
//                         ? error.message
//                         : "Something went wrong during image upload.",
//             },
//             { status: 500 }
//         );
//     }
// }




import { NextResponse } from "next/server";

export const runtime = "nodejs";

type ImgBBResponse = {
    success?: boolean;
    data?: {
        url?: string;
    };
    error?: {
        message?: string;
    };
};

export async function POST(request: Request) {
    try {
        // Get ImgBB API Key
        const apiKey = process.env.IMGBB_API_KEY;

        if (!apiKey) {
            console.error("ImgBB API Key is missing.");

            return NextResponse.json(
                {
                    success: false,
                    message: "ImgBB API key is missing.",
                },
                { status: 500 }
            );
        }

        // Get image from request
        const formData = await request.formData();
        const image = formData.get("image");

        if (!(image instanceof File) || image.size === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please select an image.",
                },
                { status: 400 }
            );
        }

        // Validate image size (5 MB)
        if (image.size > 5 * 1024 * 1024) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Image size must be less than 5 MB.",
                },
                { status: 400 }
            );
        }

        // Allowed image formats
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(image.type)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Only JPG, PNG and WEBP images are allowed.",
                },
                { status: 400 }
            );
        }

        // Prepare ImgBB upload data
        const uploadData = new FormData();

        uploadData.append("image", image, image.name);

        // ImgBB API URL
        const apiUrl = new URL("https://api.imgbb.com/1/upload");

        apiUrl.searchParams.set("key", apiKey);

        // Upload image to ImgBB
        const response = await fetch(apiUrl, {
            method: "POST",
            body: uploadData,
            cache: "no-store",
        });

        // Read ImgBB response safely
        const responseText = await response.text();

        let result: ImgBBResponse;

        try {
            result = JSON.parse(responseText) as ImgBBResponse;
        } catch {
            console.error("Invalid ImgBB Response:", {
                status: response.status,
                response: responseText.slice(0, 1000),
            });

            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid response received from ImgBB.",
                },
                { status: 502 }
            );
        }

        // Check ImgBB upload result
        if (
            !response.ok ||
            !result.success ||
            !result.data?.url
        ) {
            console.error("ImgBB Upload Failed:", result);

            return NextResponse.json(
                {
                    success: false,
                    message:
                        result.error?.message ||
                        "Image upload failed.",
                },
                { status: 502 }
            );
        }

        // Return uploaded image URL
        return NextResponse.json({
            success: true,
            url: result.data.url,
        });

    } catch (error) {
        console.error("ImgBB Upload Error:", error);

        return NextResponse.json(
            {
                success: false,
                message:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong during image upload.",
            },
            { status: 500 }
        );
    }
}
