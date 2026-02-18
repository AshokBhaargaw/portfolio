import { dbConnect } from "@/lib/dbConnect";
import Resume from "@/models/Resume.model";
import { NextResponse } from "next/server";

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) return error.message;
  return "Unknown server error";
};

const mapResume = (resume: any) => ({
  id: resume._id.toString(),
  title: resume.title,
  url: resume.url,
  size: resume.size,
  pages: resume.pages,
  isActive: resume.isActive,
  uploadedAt: resume.uploadedAt,
  createdAt: resume.createdAt,
  updatedAt: resume.updatedAt,
});

export async function GET() {
  try {
    await dbConnect();
    const resumes = await Resume.find({}).sort({ isActive: -1, createdAt: -1 });
    return NextResponse.json(resumes.map(mapResume), { status: 200 });
  } catch (error) {
    const message = getErrorMessage(error);
    console.error("GET /api/resume error:", message);
    return NextResponse.json(
      { error: "Failed to fetch resumes", detail: message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const { title, url, size, pages } = body;

    if (!title || !url) {
      return NextResponse.json(
        { error: "Title and URL are required" },
        { status: 400 }
      );
    }

    const shouldBeActive =
      body.isActive !== undefined ? Boolean(body.isActive) : true;

    if (shouldBeActive) {
      await Resume.updateMany({}, { $set: { isActive: false } });
    }

    const resume = await Resume.create({
      title,
      url,
      size,
      pages,
      isActive: shouldBeActive,
      uploadedAt: new Date(),
    });

    return NextResponse.json(mapResume(resume), { status: 201 });
  } catch (error) {
    const message = getErrorMessage(error);
    console.error("POST /api/resume error:", message);
    return NextResponse.json(
      { error: "Failed to create resume", detail: message },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Resume ID is required" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { isActive, ...updateBody } = body;

    if (isActive) {
      await Resume.updateMany({ _id: { $ne: id } }, { $set: { isActive: false } });
    }

    const updatedResume = await Resume.findByIdAndUpdate(
      id,
      {
        ...updateBody,
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
        uploadedAt: new Date(),
      },
      { new: true }
    );

    if (!updatedResume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    return NextResponse.json(mapResume(updatedResume), { status: 200 });
  } catch (error) {
    const message = getErrorMessage(error);
    console.error("PUT /api/resume error:", message);
    return NextResponse.json(
      { error: "Failed to update resume", detail: message },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Resume ID is required" },
        { status: 400 }
      );
    }

    const resume = await Resume.findById(id);
    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    await Resume.updateMany({}, { $set: { isActive: false } });
    resume.isActive = true;
    await resume.save();

    return NextResponse.json(mapResume(resume), { status: 200 });
  } catch (error) {
    const message = getErrorMessage(error);
    console.error("PATCH /api/resume error:", message);
    return NextResponse.json(
      { error: "Failed to set active resume", detail: message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Resume ID is required" },
        { status: 400 }
      );
    }

    const deletedResume = await Resume.findByIdAndDelete(id);
    if (!deletedResume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    if (deletedResume.isActive) {
      const nextResume = await Resume.findOne({}).sort({ createdAt: -1 });
      if (nextResume) {
        nextResume.isActive = true;
        await nextResume.save();
      }
    }

    return NextResponse.json({ message: "Resume deleted successfully" }, { status: 200 });
  } catch (error) {
    const message = getErrorMessage(error);
    console.error("DELETE /api/resume error:", message);
    return NextResponse.json(
      { error: "Failed to delete resume", detail: message },
      { status: 500 }
    );
  }
}
