import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Profile from "./pages/Profile";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Feed from "./components/Feed";
import EventsSidebar from "./components/EventsSidebar";
import RightSidebar from "./components/RightSidebar";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

const col = "min-h-0 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#c4c4c9_transparent]";

const isLoggedIn = () => !!localStorage.getItem("token");


function RequireAuth({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
}


function GuestOnly({ children }) {
  return isLoggedIn() ? <Navigate to="/" replace /> : children;
}

function Home() {
  return (
    <div className="h-screen w-full bg-white font-['Red_Hat_Display',system-ui,sans-serif] text-[#1f1f24]">
      <div className="flex h-full w-full flex-col overflow-hidden bg-white">
        <Navbar />

        <div className="grid min-h-0 flex-1 grid-cols-[195px_minmax(0,1fr)_233px_193px] min-[1500px]:grid-cols-[220px_minmax(0,1fr)_280px_220px] max-[1100px]:grid-cols-[195px_minmax(0,1fr)_233px] max-[820px]:grid-cols-[minmax(0,1fr)]">
          <div className={`${col} bg-white max-[820px]:hidden`}><Sidebar /></div>

          <main className={`${col} flex flex-col gap-4 border-l border-[#e9e9ec] bg-[#f5f5f6] p-4`}>
            <Feed />
          </main>

          <div className={`${col} bg-[#f5f5f6] py-4 pl-2 pr-[14px] max-[820px]:hidden`}><EventsSidebar /></div>
          <div className={`${col} border-l border-[#e9e9ec] max-[1100px]:hidden`}><RightSidebar /></div>
        </div>
      </div>
    </div>
  );
}


const Messages = () => <div className="p-10">Messages Page</div>;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />

        <Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="/messages" element={<RequireAuth><Messages /></RequireAuth>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}