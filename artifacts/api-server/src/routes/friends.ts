import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { getAuth } from "@clerk/express";
import { eq, or, and } from "drizzle-orm";
import { db, userProfilesTable, friendshipsTable } from "@workspace/db";
import {
  UpsertMyProfileBody,
  SendFriendRequestBody,
  AcceptFriendRequestParams,
  DeclineFriendRequestParams,
  RemoveFriendParams,
  SearchUsersQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

interface AuthedRequest extends Request {
  userId?: string;
}

const requireAuth = (req: AuthedRequest, res: Response, next: NextFunction) => {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.userId = auth.userId;
  next();
};

router.use(requireAuth);

function toProfileDto(profile: typeof userProfilesTable.$inferSelect) {
  return {
    userId: profile.userId,
    username: profile.username,
    displayName: profile.displayName,
    currentStreak: profile.currentStreak,
    totalAyahsRead: profile.totalAyahsRead,
    khatmaProgressPercent: profile.khatmaProgressPercent,
    updatedAt: profile.updatedAt,
  };
}

router.get("/friends/profile/me", async (req: AuthedRequest, res): Promise<void> => {
  const [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.userId, req.userId!));

  if (!profile) {
    res.status(404).json({ error: "No profile yet" });
    return;
  }

  res.json(toProfileDto(profile));
});

router.put("/friends/profile/me", async (req: AuthedRequest, res): Promise<void> => {
  const parsed = UpsertMyProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { username, displayName, currentStreak, totalAyahsRead, khatmaProgressPercent } =
    parsed.data;

  const [existingWithUsername] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.username, username));

  if (existingWithUsername && existingWithUsername.userId !== req.userId) {
    res.status(400).json({ error: "Username is already taken" });
    return;
  }

  const [saved] = await db
    .insert(userProfilesTable)
    .values({
      userId: req.userId!,
      username,
      displayName,
      currentStreak: currentStreak ?? 0,
      totalAyahsRead: totalAyahsRead ?? 0,
      khatmaProgressPercent: khatmaProgressPercent ?? 0,
    })
    .onConflictDoUpdate({
      target: userProfilesTable.userId,
      set: {
        username,
        displayName,
        ...(currentStreak !== undefined ? { currentStreak } : {}),
        ...(totalAyahsRead !== undefined ? { totalAyahsRead } : {}),
        ...(khatmaProgressPercent !== undefined ? { khatmaProgressPercent } : {}),
        updatedAt: new Date(),
      },
    })
    .returning();

  res.json(toProfileDto(saved));
});

router.get("/friends/search", async (req: AuthedRequest, res): Promise<void> => {
  const parsed = SearchUsersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.username, parsed.data.username));

  if (!profile) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(toProfileDto(profile));
});

router.get("/friends/requests", async (req: AuthedRequest, res): Promise<void> => {
  const rows = await db
    .select()
    .from(friendshipsTable)
    .where(
      and(
        eq(friendshipsTable.addresseeId, req.userId!),
        eq(friendshipsTable.status, "pending"),
      ),
    );

  const withProfiles = await Promise.all(
    rows.map(async (row) => {
      const [requesterProfile] = await db
        .select()
        .from(userProfilesTable)
        .where(eq(userProfilesTable.userId, row.requesterId));
      return {
        id: row.id,
        requesterId: row.requesterId,
        addresseeId: row.addresseeId,
        status: row.status,
        createdAt: row.createdAt,
        ...(requesterProfile ? { requesterProfile: toProfileDto(requesterProfile) } : {}),
      };
    }),
  );

  res.json(withProfiles);
});

router.post("/friends/requests", async (req: AuthedRequest, res): Promise<void> => {
  const parsed = SendFriendRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [target] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.username, parsed.data.username));

  if (!target) {
    res.status(400).json({ error: "User not found" });
    return;
  }

  if (target.userId === req.userId) {
    res.status(400).json({ error: "Cannot add yourself" });
    return;
  }

  const [existing] = await db
    .select()
    .from(friendshipsTable)
    .where(
      or(
        and(
          eq(friendshipsTable.requesterId, req.userId!),
          eq(friendshipsTable.addresseeId, target.userId),
        ),
        and(
          eq(friendshipsTable.requesterId, target.userId),
          eq(friendshipsTable.addresseeId, req.userId!),
        ),
      ),
    );

  if (existing) {
    res.status(400).json({ error: "Friend request already exists" });
    return;
  }

  const [created] = await db
    .insert(friendshipsTable)
    .values({ requesterId: req.userId!, addresseeId: target.userId, status: "pending" })
    .returning();

  res.status(201).json({
    id: created.id,
    requesterId: created.requesterId,
    addresseeId: created.addresseeId,
    status: created.status,
    createdAt: created.createdAt,
  });
});

router.post("/friends/requests/:id/accept", async (req: AuthedRequest, res): Promise<void> => {
  const params = AcceptFriendRequestParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [updated] = await db
    .update(friendshipsTable)
    .set({ status: "accepted" })
    .where(
      and(
        eq(friendshipsTable.id, params.data.id),
        eq(friendshipsTable.addresseeId, req.userId!),
      ),
    )
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json({
    id: updated.id,
    requesterId: updated.requesterId,
    addresseeId: updated.addresseeId,
    status: updated.status,
    createdAt: updated.createdAt,
  });
});

router.post("/friends/requests/:id/decline", async (req: AuthedRequest, res): Promise<void> => {
  const params = DeclineFriendRequestParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [updated] = await db
    .update(friendshipsTable)
    .set({ status: "declined" })
    .where(
      and(
        eq(friendshipsTable.id, params.data.id),
        eq(friendshipsTable.addresseeId, req.userId!),
      ),
    )
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.sendStatus(200);
});

router.get("/friends", async (req: AuthedRequest, res): Promise<void> => {
  const rows = await db
    .select()
    .from(friendshipsTable)
    .where(
      and(
        eq(friendshipsTable.status, "accepted"),
        or(
          eq(friendshipsTable.requesterId, req.userId!),
          eq(friendshipsTable.addresseeId, req.userId!),
        ),
      ),
    );

  const friendIds = rows.map((row) =>
    row.requesterId === req.userId ? row.addresseeId : row.requesterId,
  );

  const profiles = await Promise.all(
    friendIds.map(async (friendId) => {
      const [profile] = await db
        .select()
        .from(userProfilesTable)
        .where(eq(userProfilesTable.userId, friendId));
      return profile;
    }),
  );

  res.json(profiles.filter(Boolean).map(toProfileDto));
});

router.delete("/friends/:userId", async (req: AuthedRequest, res): Promise<void> => {
  const params = RemoveFriendParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db
    .delete(friendshipsTable)
    .where(
      or(
        and(
          eq(friendshipsTable.requesterId, req.userId!),
          eq(friendshipsTable.addresseeId, params.data.userId),
        ),
        and(
          eq(friendshipsTable.requesterId, params.data.userId),
          eq(friendshipsTable.addresseeId, req.userId!),
        ),
      ),
    );

  res.sendStatus(204);
});

export default router;
