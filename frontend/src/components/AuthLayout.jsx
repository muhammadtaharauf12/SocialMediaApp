export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen place-items-center bg-[#f5f5f6] px-4 py-10 font-['Red_Hat_Display',system-ui,sans-serif] text-[#1f1f24]">
      <div className="w-full max-w-[380px]">
        <h1 className="mb-6 text-center text-[28px] font-bold tracking-tight text-[#3f51d3]">Connected</h1>

        <div className="rounded-xl bg-white p-6">
          <h2 className="text-[20px] font-bold">{title}</h2>
          <p className="mb-5 mt-1 text-[13px] text-[#6f7075]">{subtitle}</p>
          {children}
        </div>

        <p className="mt-4 text-center text-[13px] text-[#6f7075]">{footer}</p>
      </div>
    </div>
  );
}

export const inputClass =
  "h-[42px] w-full rounded-full bg-[#efeff0] px-4 text-[13px] outline-none placeholder:text-[#8a8a90] focus:ring-2 focus:ring-[#3f51d3]";

export const buttonClass =
  "h-[42px] w-full rounded-full bg-[#3f51d3] text-[13px] font-bold text-white hover:bg-[#3544b5] disabled:opacity-60";