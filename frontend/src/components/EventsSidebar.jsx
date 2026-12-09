import { CalendarDays, Vote, Music2, Utensils, Building2 } from "lucide-react";
import SafeImg from "./SafeImg";
import Status from "./Status";
import { useFetch } from "../hooks/useFetch";
import { mapEvent, mapBirthday, eventDate, dayLabel } from "../api/mappers";
import { DEMO } from "../api/demo";


const iconFor = (kind = "") => {
  const k = kind.toLowerCase();
  if (k.includes("food") || k.includes("bbq") || k.includes("party")) return Utensils;
  if (k.includes("music") || k.includes("festival")) return Music2;
  if (k.includes("vote") || k.includes("council")) return Vote;
  if (k.includes("tour") || k.includes("concert")) return Building2;
  return CalendarDays;
};


const groupByDay = (list) => {
  const sorted = [...list].sort((a, b) => new Date(a.date) - new Date(b.date));
  const map = new Map();
  sorted.forEach((p) => {
    const key = dayLabel(p.date);
    map.set(key, [...(map.get(key) ?? []), p]);
  });
  return [...map.entries()];
};

function EventsSidebar() {
  const ev = useFetch("/events", (l) => l.map(mapEvent), DEMO.events);
  const bd = useFetch("/birthdays", (l) => l.map(mapBirthday), DEMO.birthdays);

  return (
    <div className="flex flex-col gap-4">

      <section className="rounded-xl bg-white p-3">
        <h2 className="mb-2 text-[13px] font-bold text-[#222]">Your upcoming events</h2>

        <Status loading={ev.loading} error={ev.error} onRetry={ev.reload}>
          {ev.data?.length === 0 && (
            <p className="text-[11px] text-[#6f7075]">No upcoming events.</p>
          )}
          {ev.data?.map((e, i) => {
            const Icon = iconFor(e.kind);
            return (
              <div
                key={e.id}
                className={`flex items-center gap-3 py-3 ${
                  i !== ev.data.length - 1 ? "border-b border-[#e9e9ec]" : ""
                }`}
              >
                <div className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-white shadow-[0_1px_5px_rgba(0,0,0,0.15)]">
                  <Icon size={15} className="text-[#3f51d3]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[11.5px] font-bold text-[#292929]">{e.title}</h3>
                  <p className="mt-0.5 text-[9.5px] text-[#6f7075]">
                    {eventDate(e.date)}{e.place && `, ${e.place}`}
                  </p>
                </div>
              </div>
            );
          })}
        </Status>
      </section>

      <section className="rounded-xl bg-white p-3">
        <h2 className="mb-3 text-[13px] font-bold text-[#222]">Birthdays</h2>

        <Status loading={bd.loading} error={bd.error} onRetry={bd.reload}>
          {bd.data && groupByDay(bd.data).map(([day, people]) => (
            <div key={day} className="mb-3 last:mb-0">
              <h3 className="mb-2 text-[11px] font-medium text-[#292929]">{day}</h3>
              <div className="space-y-3">
                {people.map((p) => (
                  <div key={p.id} className="flex items-center gap-2">
                    <SafeImg
                      src={p.avatar}
                      alt={p.name}
                      fallback="bg-[#c9c9cd]"
                      className="h-[32px] w-[32px] rounded-full object-cover"
                    />
                    <div>
                      <h4 className="text-[11.5px] font-bold text-[#292929]">{p.name}</h4>
                      {p.age != null && (
                        <p className="mt-0.5 text-[9.5px] text-[#6f7075]">
                          Turning {p.age} years old
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </Status>
      </section>

    </div>
  );
}

export default EventsSidebar;