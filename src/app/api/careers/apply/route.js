import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const formData = await request.formData();

    // Forward the form data to PHP backend
    const phpBackendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost/pl/job-apply.php";
    
    const response = await fetch(phpBackendUrl, {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (result.success) {
      return NextResponse.json({ success: true, message: result.message });
    } else {
      return NextResponse.json(
        { success: false, message: result.message || "Failed to submit application" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { success: false, message: "Server error. Please try again later." },
      { status: 500 }
    );
  }
}
