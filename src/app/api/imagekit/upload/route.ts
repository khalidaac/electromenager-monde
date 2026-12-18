import { NextResponse } from "next/server";
import { requireAdminSession, unauthorizedAdminResponse } from "@/lib/admin/serverAuth";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  const session = await requireAdminSession(request);
  if (!session) return unauthorizedAdminResponse();

  try {
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
    if (!privateKey) {
      return NextResponse.json(
        { error: "Clé privée ImageKit manquante dans .env.local (IMAGEKIT_PRIVATE_KEY)." },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = formData.get("folder");
    const folder =
      typeof folderRaw === "string" &&
      folderRaw.trim().startsWith("/") &&
      !folderRaw.includes("..")
        ? folderRaw.trim()
        : "/images/uploads";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Aucun fichier image reçu." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Veuillez sélectionner un fichier image valide (PNG, JPG, WebP...)." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "L'image dépasse la taille maximale autorisée (10 Mo)." },
        { status: 400 }
      );
    }

    const uploadBody = new FormData();
    uploadBody.append("file", file, file.name);
    uploadBody.append("fileName", file.name);
    uploadBody.append("folder", folder);
    uploadBody.append("useUniqueFileName", "true");

    const authHeader = `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;

    const ikResponse = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
      method: "POST",
      headers: {
        Authorization: authHeader,
      },
      body: uploadBody,
    });

    const data = await ikResponse.json();
    if (!ikResponse.ok) {
      return NextResponse.json(
        { error: data?.message || "Erreur lors de l'envoi vers ImageKit." },
        { status: ikResponse.status || 502 }
      );
    }

    return NextResponse.json({
      url: data.url,
      fileId: data.fileId,
      name: data.name,
      filePath: data.filePath,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Impossible de téléverser l'image sur ImageKit.",
      },
      { status: 500 }
    );
  }
}
