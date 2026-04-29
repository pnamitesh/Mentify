import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY as string);
// Replaced the dead 'gemini-1.0-pro-vision' with the new multimodal 'gemini-1.5-flash'
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash"});

export async function POST(req: NextRequest) {
    const reqBody = await req.json();
    const { prompt, imageParts } = reqBody;

    try {
        const result = await model.generateContent([prompt, ...imageParts]);
        const response = await result.response;
        const text = response.text();

        return NextResponse.json({ text });
    } catch (error) {
        console.error("Image Rekog Error:", error);
        return NextResponse.json({ text: "Error processing image." }, { status: 500 });
    }
}



// import { GoogleGenerativeAI } from "@google/generative-ai";

// const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY as string);

// const model = genAI.getGenerativeModel({ model: "gemini-1.0-pro-vision"});

// import { NextRequest, NextResponse } from "next/server";

// export async function POST(req: NextRequest) {

//     const reqBody = await req.json();
//     const { prompt, imageParts } = reqBody;

//     const result = await model.generateContent([prompt, ...imageParts]);
//     const response = await result.response;
//     const text = response.text();

//     return NextResponse.json({ text });

// }