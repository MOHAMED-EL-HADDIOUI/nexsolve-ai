import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { canUserAccessProblem } from "@/lib/permissions";

const PRESENCE_PREFIX = "presence-problem-";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.PUSHER_APP_ID) {
    return NextResponse.json({ error: "Pusher not configured" }, { status: 503 });
  }

  try {
    const body = await req.text();
    const params = new URLSearchParams(body);
    const socketId = params.get("socket_id");
    const channelName = params.get("channel_name");

    if (!socketId || !channelName) {
      return NextResponse.json({ error: "Missing socket_id or channel_name" }, { status: 400 });
    }

    if (!channelName.startsWith(PRESENCE_PREFIX)) {
      return NextResponse.json({ error: "Channel not allowed" }, { status: 403 });
    }

    // Authorize per problem: extract the problemId from the channel name and
    // confirm the requester owns the problem or belongs to the owning team.
    // Without this, any signed-in user could eavesdrop on any presence channel.
    const problemId = channelName.slice(PRESENCE_PREFIX.length);
    if (!problemId) {
      return NextResponse.json({ error: "Invalid channel" }, { status: 400 });
    }
    const allowed = await canUserAccessProblem(session.user.id, problemId);
    if (!allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // @ts-expect-error optional dependency (install `pusher` to enable)
    const Pusher = (await import("pusher")).default;
    const pusher = new Pusher({
      appId: process.env.PUSHER_APP_ID!,
      key: process.env.PUSHER_KEY!,
      secret: process.env.PUSHER_SECRET!,
      cluster: process.env.PUSHER_CLUSTER ?? "mt1",
      useTLS: true,
    });

    const presenceData = {
      user_id: session.user.id,
      user_info: {
        name: session.user.name ?? "Anonymous",
        image: session.user.image ?? null,
      },
    };

    const authResponse = pusher.authorizeChannel(socketId, channelName, presenceData);
    return NextResponse.json(authResponse);
  } catch (err) {
    console.error("Pusher auth error:", err);
    return NextResponse.json({ error: "Auth failed" }, { status: 500 });
  }
}
