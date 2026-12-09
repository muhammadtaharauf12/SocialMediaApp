import SafeImg from "./SafeImg";
import Status from "./Status";
import { useFetch } from "../hooks/useFetch";
import { mapChats } from "../api/mappers";
import { DEMO } from "../api/demo";

function ChatSection({ title, people }) {
  if (!people?.length) return null;
  return (
    <section className="mb-4 border-b border-[#e9e9ec] pb-4 last:mb-0 last:border-0">
      <h2 className="mb-3 text-[13px] font-bold text-[#222]">{title}</h2>
      <div className="space-y-3">
        {people.map((p) => (
          <div key={p.id ?? p.name} className="flex cursor-pointer items-center gap-2">
            <SafeImg
              src={p.avatar}
              alt={p.name}
              fallback="bg-[#c9c9cd]"
              className="h-[27px] w-[27px] shrink-0 rounded-full object-cover"
            />
            <span className="whitespace-nowrap text-[12px] text-[#292929]">{p.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function RightSidebar() {
  const { data, loading, error, reload } = useFetch("/chats", mapChats, DEMO.chats);

  return (
    <aside className="h-full bg-white px-4 py-4">
      <Status loading={loading} error={error} onRetry={reload}>
        <ChatSection title="Community chats" people={data?.community} />
        <ChatSection title="Group chats" people={data?.groups} />
        <ChatSection title="Online contacts" people={data?.online} />
      </Status>
    </aside>
  );
}

export default RightSidebar;