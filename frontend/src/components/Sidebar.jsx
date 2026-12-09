import { Link } from "react-router-dom";
import {
  Home,
  UserRound,
  MessageCircle,
  Users,
  Menu,
  GalleryVerticalEnd,
  CalendarDays,
  Lightbulb,
} from "lucide-react";
import SafeImg from "./SafeImg";
import Status from "./Status";
import { useFetch } from "../hooks/useFetch";
import { mapGroup } from "../api/mappers";
import { DEMO } from "../api/demo";

const mainLinks = [
  { name: "Home", icon: Home, path: "/" },
  { name: "Profile", icon: UserRound, path: "/profile" },
];

const favoriteLinks = [
  { name: "Messages", icon: MessageCircle, path: "/messages" },
  { name: "Friends", icon: Users, path: "/friends" },
  { name: "Feed", icon: Menu, path: "/feed" },
  { name: "Stories", icon: GalleryVerticalEnd, path: "/stories" },
  { name: "Events", icon: CalendarDays, path: "/events" },
  { name: "Memories", icon: Lightbulb, path: "/memories" },
];

function SidebarLink({ item }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.path}
      className="flex h-[35px] items-center gap-3 rounded-md px-1 text-[13px] text-[#292929] transition hover:bg-[#f5f5f5]"
    >
      <Icon size={17} strokeWidth={2.2} />
      <span>{item.name}</span>
    </Link>
  );
}

function Sidebar() {
 
  const { data: groups, loading, error, reload } = useFetch(
    "/groups",
    (l) => l.map(mapGroup),
    DEMO.groups
  );

  return (
    <aside className="h-full w-full bg-white px-5 py-[18px]">

      <div className="space-y-1">
        {mainLinks.map((item) => (
          <SidebarLink key={item.name} item={item} />
        ))}
      </div>

      <div className="mt-4 border-t border-[#e9e9ec] pt-4">
        <h3 className="mb-2 text-[13px] font-bold text-[#222]">Favorites</h3>
        <div className="space-y-1">
          {favoriteLinks.map((item) => (
            <SidebarLink key={item.name} item={item} />
          ))}
        </div>
      </div>

      <div className="mt-4 border-t border-[#e9e9ec] pt-4">
        <h3 className="mb-3 text-[13px] font-bold text-[#222]">Groups</h3>

        <Status loading={loading} error={error} onRetry={reload}>
          <div className="space-y-3">
            {groups?.map((g) => (
              <div key={g.id} className="flex cursor-pointer items-center gap-3 px-1">
                <SafeImg
                  src={g.avatar}
                  alt={g.name}
                  fallback="bg-[#c9c9cd]"
                  className="h-[21px] w-[21px] rounded-full object-cover"
                />
                <span className="text-[13px] text-[#292929]">{g.name}</span>
              </div>
            ))}
          </div>
        </Status>
      </div>

    </aside>
  );
}

export default Sidebar;