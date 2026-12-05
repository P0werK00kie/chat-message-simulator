import { Camera, Ghost, Music2 } from "lucide-react"
import type { SocialPlatform } from "@/types/conversation"
import { cn } from "@/utils/cn"

export const socialPlatforms: { key: SocialPlatform; label: string }[] = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "snapchat", label: "Snapchat" },
]

const socialPlatformStyle: Record<SocialPlatform, { background: string; color: string }> = {
  facebook: { background: "#1877f2", color: "#ffffff" },
  instagram: { background: "linear-gradient(135deg, #f58529, #dd2a7b, #8134af, #515bd4)", color: "#ffffff" },
  tiktok: { background: "#000000", color: "#ffffff" },
  snapchat: { background: "#fffc00", color: "#000000" },
}

interface SocialIconProps {
  platform: SocialPlatform
  className?: string
}

export const SocialIcon = ({ platform, className }: SocialIconProps) => {
  const { background, color } = socialPlatformStyle[platform]
  return (
    <span
      className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full", className)}
      style={{ background, color }}
    >
      {platform === "facebook" ? (
        <span className="font-serif text-sm font-bold italic">f</span>
      ) : platform === "instagram" ? (
        <Camera className="h-4 w-4" />
      ) : platform === "tiktok" ? (
        <Music2 className="h-4 w-4" />
      ) : (
        <Ghost className="h-4 w-4" />
      )}
    </span>
  )
}
