import { useNavigate } from "react-router-dom";
import { Search, MessageCircle, Bell } from "lucide-react";
import SafeImg from "./SafeImg";
import { useMe, resetMe } from "../hooks/useFetch";
import { Link } from "react-router-dom";

const iconBtn =
  "grid h-[34px] w-[34px] place-items-center rounded-full bg-white text-[#333] shadow-[0_1px_4px_rgba(0,0,0,0.15)] hover:text-[#5062bd]";

function Navbar() {
  const me = useMe();
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    resetMe();
    navigate("/login", { replace: true });
  };

  return (
    <header className="flex h-[56px] w-full shrink-0 items-center justify-between border-b border-[#e9e9ec] bg-white px-5">
      <div className="w-[170px] shrink-0">
        <h1 className="text-[21px] font-bold tracking-tight text-[#3f51d3]">Connected</h1>
      </div>

      <div className="mx-4 max-w-[520px] flex-1">
        <label className="flex h-[32px] items-center rounded-full bg-[#efeff0] px-3">
          <Search size={15} className="text-[#a5a5a5]" />
          <input type="text" placeholder="Type in search" aria-label="Search" className="w-full border-none bg-transparent px-2 text-[12px] text-[#333] outline-none placeholder:text-[#8a8a90]" />
        </label>
      </div>

      <div className="flex items-center gap-3">
        <button className={iconBtn} aria-label="Messages"><MessageCircle size={15} /></button>
        <button className={iconBtn} aria-label="Notifications"><Bell size={15} /></button>

        <Link to="/profile" className="flex items-center gap-3" aria-label="My profile">
  <span className="whitespace-nowrap pl-2 text-[13px] font-medium text-[#222]">{me?.name ?? ""}</span>
  <SafeImg src={me?.avatar} alt={me?.name ?? "Profile"} fallback="bg-[#1f1f24]" className="h-[33px] w-[33px] rounded-full object-cover" />
</Link>

        <button onClick={logout} className="text-[12px] text-[#6f7075] underline hover:text-[#3f51d3]">Log out</button>
      </div>
    </header>
  );
}

export default Navbar;