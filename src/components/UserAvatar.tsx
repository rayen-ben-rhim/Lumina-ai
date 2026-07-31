import { useAuth } from "@/contexts/AuthContext";

interface UserAvatarProps {
  size?: "sm" | "md";
  showName?: boolean;
}

export default function UserAvatar({ size = "sm", showName = false }: UserAvatarProps) {
  const { user } = useAuth();

  const fullName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
  const initials = fullName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const avatarUrl = user?.user_metadata?.avatar_url as string | undefined;

  const dim = size === "md" ? "w-10 h-10" : "w-8 h-8";
  const textSize = size === "md" ? "text-sm" : "text-xs";

  return (
    <div className="flex items-center gap-2.5">
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={fullName}
          loading="lazy"
          decoding="async"
          width={40}
          height={40}
          className={`${dim} rounded-full object-cover`}
        />
      ) : (
        <div
          className={`${dim} rounded-full bg-primary/10 flex items-center justify-center`}
        >
          <span className={`${textSize} font-bold text-primary`}>{initials}</span>
        </div>
      )}
      {showName && (
        <span className="text-sm font-medium text-foreground truncate max-w-[140px]">
          {fullName}
        </span>
      )}
    </div>
  );
}
