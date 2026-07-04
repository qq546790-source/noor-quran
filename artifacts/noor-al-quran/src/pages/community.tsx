import { useState } from "react";
import { useUser } from "@clerk/react";
import { Link } from "wouter";
import { useSettings } from "@/hooks/use-settings";
import { khatmaStore, statsStore } from "@/lib/storage";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Users, UserPlus, Check, X, Trash2, Search, Flame, BookOpen } from "lucide-react";
import {
  useGetMyProfile,
  getGetMyProfileQueryKey,
  useUpsertMyProfile,
  useSearchUsers,
  getSearchUsersQueryKey,
  useListFriendRequests,
  getListFriendRequestsQueryKey,
  useSendFriendRequest,
  useAcceptFriendRequest,
  useDeclineFriendRequest,
  useListFriends,
  getListFriendsQueryKey,
  useRemoveFriend,
} from "@workspace/api-client-react";

export default function Community() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  const { isSignedIn, isLoaded } = useUser();

  const [usernameInput, setUsernameInput] = useState("");
  const [displayNameInput, setDisplayNameInput] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");

  const myProfileQuery = useGetMyProfile({
    query: { queryKey: getGetMyProfileQueryKey(), enabled: !!isSignedIn, retry: false },
  });
  const upsertProfile = useUpsertMyProfile();
  const friendRequestsQuery = useListFriendRequests({
    query: { queryKey: getListFriendRequestsQueryKey(), enabled: !!isSignedIn },
  });
  const friendsQuery = useListFriends({
    query: { queryKey: getListFriendsQueryKey(), enabled: !!isSignedIn },
  });
  const sendRequest = useSendFriendRequest();
  const acceptRequest = useAcceptFriendRequest();
  const declineRequest = useDeclineFriendRequest();
  const removeFriend = useRemoveFriend();

  const searchQuery = useSearchUsers(
    { username: submittedSearch },
    {
      query: {
        queryKey: getSearchUsersQueryKey({ username: submittedSearch }),
        enabled: !!isSignedIn && submittedSearch.length > 0,
        retry: false,
      },
    },
  );

  const hasProfile = !myProfileQuery.isError && !!myProfileQuery.data;

  const handleCreateProfile = () => {
    if (!usernameInput.trim() || !displayNameInput.trim()) {
      toast.error(isRtl ? "الرجاء إدخال اسم المستخدم والاسم المعروض" : "Please enter a username and display name");
      return;
    }
    const khatma = khatmaStore.get();
    const totals = statsStore.getTotals();
    upsertProfile.mutate(
      {
        data: {
          username: usernameInput.trim(),
          displayName: displayNameInput.trim(),
          currentStreak: statsStore.getCurrentStreak(),
          totalAyahsRead: totals.totalAyahs,
          khatmaProgressPercent: khatma ? khatmaStore.getProgressPercent(khatma) : 0,
        },
      },
      {
        onSuccess: () => {
          toast.success(isRtl ? "تم إنشاء ملفك الشخصي" : "Profile created");
          myProfileQuery.refetch();
        },
        onError: (err) => {
          toast.error(err instanceof Error ? err.message : "Error");
        },
      },
    );
  };

  const handleSyncProgress = () => {
    if (!myProfileQuery.data) return;
    const khatma = khatmaStore.get();
    const totals = statsStore.getTotals();
    upsertProfile.mutate(
      {
        data: {
          username: myProfileQuery.data.username,
          displayName: myProfileQuery.data.displayName,
          currentStreak: statsStore.getCurrentStreak(),
          totalAyahsRead: totals.totalAyahs,
          khatmaProgressPercent: khatma ? khatmaStore.getProgressPercent(khatma) : 0,
        },
      },
      {
        onSuccess: () => {
          toast.success(isRtl ? "تم تحديث تقدمك" : "Progress synced");
          myProfileQuery.refetch();
        },
      },
    );
  };

  const handleSearch = () => {
    if (!searchInput.trim()) return;
    setSubmittedSearch(searchInput.trim());
  };

  const handleSendRequest = (username: string) => {
    sendRequest.mutate(
      { data: { username } },
      {
        onSuccess: () => toast.success(isRtl ? "تم إرسال طلب الصداقة" : "Friend request sent"),
        onError: (err) => toast.error(err instanceof Error ? err.message : "Error"),
      },
    );
  };

  if (!isLoaded) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (!isSignedIn) {
    return (
      <div className="max-w-xl mx-auto text-center space-y-6 py-16 animate-in fade-in duration-500">
        <div className="h-20 w-20 rounded-full bg-secondary flex items-center justify-center mx-auto">
          <Users className="h-10 w-10 text-muted-foreground/50" />
        </div>
        <h1 className={`text-2xl font-bold ${isRtl ? "font-arabic-ui" : ""}`}>
          {isRtl ? "المجتمع" : "Community"}
        </h1>
        <p className="text-muted-foreground">
          {isRtl
            ? "سجّل الدخول لإضافة أصدقاء ومشاركة تقدمك في القرآن معهم"
            : "Sign in to add friends and share your Quran progress with them"}
        </p>
        <Button asChild>
          <Link href="/sign-in">{isRtl ? "تسجيل الدخول" : "Sign In"}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8 animate-in fade-in duration-500 max-w-3xl mx-auto">
      <div>
        <h1 className={`text-3xl font-bold ${isRtl ? "font-arabic-ui" : ""}`}>
          {isRtl ? "المجتمع" : "Community"}
        </h1>
        <p className="text-muted-foreground mt-2">
          {isRtl ? "تواصل مع أصدقائك وشاركهم تقدمك" : "Connect with friends and share your progress"}
        </p>
      </div>

      {myProfileQuery.isLoading ? (
        <Skeleton className="h-32 w-full" />
      ) : !hasProfile ? (
        <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50 space-y-4">
          <h2 className="text-lg font-semibold">
            {isRtl ? "أنشئ ملفك الشخصي" : "Create your profile"}
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{isRtl ? "اسم المستخدم" : "Username"}</Label>
              <Input value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} placeholder="username" />
            </div>
            <div className="space-y-2">
              <Label>{isRtl ? "الاسم المعروض" : "Display name"}</Label>
              <Input value={displayNameInput} onChange={(e) => setDisplayNameInput(e.target.value)} />
            </div>
          </div>
          <Button onClick={handleCreateProfile} disabled={upsertProfile.isPending}>
            {isRtl ? "إنشاء" : "Create"}
          </Button>
        </Card>
      ) : (
        <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                {myProfileQuery.data!.displayName.slice(0, 1)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-lg">{myProfileQuery.data!.displayName}</p>
              <p className="text-sm text-muted-foreground">@{myProfileQuery.data!.username}</p>
            </div>
          </div>
          <div className="flex gap-6 text-center">
            <div>
              <div className="flex items-center gap-1 justify-center text-primary font-bold text-xl">
                <Flame className="w-4 h-4" />
                {myProfileQuery.data!.currentStreak}
              </div>
              <p className="text-xs text-muted-foreground">{isRtl ? "أيام متتالية" : "day streak"}</p>
            </div>
            <div>
              <div className="flex items-center gap-1 justify-center text-primary font-bold text-xl">
                <BookOpen className="w-4 h-4" />
                {myProfileQuery.data!.khatmaProgressPercent}%
              </div>
              <p className="text-xs text-muted-foreground">{isRtl ? "ختمة" : "khatma"}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleSyncProgress} disabled={upsertProfile.isPending}>
            {isRtl ? "مزامنة التقدم" : "Sync progress"}
          </Button>
        </Card>
      )}

      <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50 space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <UserPlus className="w-5 h-5" />
          {isRtl ? "إضافة صديق" : "Add a friend"}
        </h2>
        <div className="flex gap-2">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={isRtl ? "ابحث باسم المستخدم" : "Search by username"}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <Button onClick={handleSearch}>
            <Search className="w-4 h-4" />
          </Button>
        </div>
        {submittedSearch && (
          <div>
            {searchQuery.isLoading ? (
              <Skeleton className="h-16 w-full" />
            ) : searchQuery.isError || !searchQuery.data ? (
              <p className="text-sm text-muted-foreground">{isRtl ? "لم يتم العثور على مستخدم" : "No user found"}</p>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/40">
                <div>
                  <p className="font-medium">{searchQuery.data.displayName}</p>
                  <p className="text-xs text-muted-foreground">@{searchQuery.data.username}</p>
                </div>
                <Button size="sm" onClick={() => handleSendRequest(searchQuery.data!.username)}>
                  {isRtl ? "إرسال طلب" : "Send request"}
                </Button>
              </div>
            )}
          </div>
        )}
      </Card>

      {!!friendRequestsQuery.data?.length && (
        <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50 space-y-4">
          <h2 className="text-lg font-semibold">{isRtl ? "طلبات الصداقة" : "Friend requests"}</h2>
          <div className="space-y-3">
            {friendRequestsQuery.data.map((req) => (
              <div key={req.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/40">
                <div>
                  <p className="font-medium">{req.requesterProfile?.displayName ?? req.requesterId}</p>
                  {req.requesterProfile && (
                    <p className="text-xs text-muted-foreground">@{req.requesterProfile.username}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() =>
                      acceptRequest.mutate(
                        { id: req.id },
                        { onSuccess: () => { friendRequestsQuery.refetch(); friendsQuery.refetch(); } },
                      )
                    }
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() =>
                      declineRequest.mutate(
                        { id: req.id },
                        { onSuccess: () => friendRequestsQuery.refetch() },
                      )
                    }
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50 space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Users className="w-5 h-5" />
          {isRtl ? "الأصدقاء" : "Friends"}
        </h2>
        {friendsQuery.isLoading ? (
          <Skeleton className="h-16 w-full" />
        ) : !friendsQuery.data?.length ? (
          <p className="text-sm text-muted-foreground">
            {isRtl ? "لا يوجد أصدقاء بعد. ابحث عنهم وأرسل طلب صداقة." : "No friends yet. Search and send a request."}
          </p>
        ) : (
          <div className="space-y-3">
            {friendsQuery.data.map((friend) => (
              <div key={friend.userId} className="flex items-center justify-between p-3 rounded-lg bg-secondary/40">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{friend.displayName.slice(0, 1)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{friend.displayName}</p>
                    <p className="text-xs text-muted-foreground">
                      {isRtl ? `ختمة ${friend.khatmaProgressPercent}%` : `${friend.khatmaProgressPercent}% khatma`}
                      {" · "}
                      {isRtl ? `${friend.currentStreak} يوم` : `${friend.currentStreak}d streak`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 w-32">
                  <Progress value={friend.khatmaProgressPercent} className="flex-1" />
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() =>
                      removeFriend.mutate(
                        { userId: friend.userId },
                        { onSuccess: () => friendsQuery.refetch() },
                      )
                    }
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
