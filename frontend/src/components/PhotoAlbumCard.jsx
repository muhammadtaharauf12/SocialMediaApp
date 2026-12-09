import { MoreHorizontal } from "lucide-react";
import SafeImg from "./SafeImg";

/* Apni photos yahan lagao (public/images/c1.jpg ...). Abhi placeholder photos hain. */
const clothes = [
  "https://picsum.photos/seed/cloth-1/300/300",
  "https://picsum.photos/seed/cloth-2/300/300",
  "https://picsum.photos/seed/cloth-3/300/300",
  "https://picsum.photos/seed/cloth-4/300/300",
  "https://picsum.photos/seed/cloth-5/300/300",
];
const fallbacks = ["bg-[#ddd0bd]", "bg-[#9db8d6]", "bg-[#f1f1f1]", "bg-[#e8eaf0]", "bg-[#b8603f]"];

function PhotoAlbumCard() {
  return (
    <div className="rounded-xl bg-white p-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SafeImg
            src="https://i.pravatar.cc/100?img=47"
            alt="Amelie Shiba"
            fallback="bg-[#7d6a5c]"
            className="h-[34px] w-[34px] rounded-full object-cover"
          />
          <div>
            <h3 className="text-[13px] text-[#252525]">
              Amelie Shiba <span className="font-bold">created a photo album</span>
            </h3>
            <p className="mt-0.5 text-[10px] text-[#6f7075]">Thursday, 17 August 10:40 AM</p>
          </div>
        </div>
        <button aria-label="More" className="text-[#999]">
          <MoreHorizontal size={19} />
        </button>
      </div>

      {/* Text */}
      <p className="my-3 text-[13px] leading-[19px] text-[#292929]">
        I’m selling these clothes. Anyone interested?
        <br />
        Or shall we do a swap evening at mine? 😜
      </p>

      {/* Gallery */}
      <div className="grid grid-cols-5 gap-2">
        {clothes.map((src, i) => (
          <SafeImg
            key={src}
            src={src}
            alt={`Clothing item ${i + 1}`}
            fallback={fallbacks[i]}
            className="aspect-square w-full rounded-sm object-cover"
          />
        ))}
      </div>
    </div>
  );
}

export default PhotoAlbumCard;