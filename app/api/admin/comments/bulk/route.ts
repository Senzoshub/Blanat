import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const bulkActionSchema = z.object({
  commentIds: z.array(z.string()),
  status: z.enum(["OK", "REMOVED"]),
});

export async function POST(request: Request) {
  try {
    // Check authentication
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    // Check user role (MOD or ADMIN)
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { role: true },
    });

    if (
      !dbUser ||
      (dbUser.role !== "MODERATOR" && dbUser.role !== "ADMIN")
    ) {
      return NextResponse.json(
        { error: "Accès refusé. Modérateur ou Admin requis." },
        { status: 403 }
      );
    }

    // Parse and validate body
    const body = await request.json();
    const { commentIds, status } = bulkActionSchema.parse(body);

    // Update comments
    const result = await prisma.comment.updateMany({
      where: {
        id: { in: commentIds },
      },
      data: {
        status,
      },
    });

    return NextResponse.json({
      success: true,
      message: `${result.count} commentaire(s) mis à jour`,
      count: result.count,
    });
  } catch (error: any) {
    console.error("Bulk comment action error:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Données invalides", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Erreur lors de l'action", details: error.message },
      { status: 500 }
    );
  }
}
