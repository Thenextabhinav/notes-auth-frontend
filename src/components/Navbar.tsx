import MobileMenu from "./MobileMenu";

interface NavbarProps {
  user?: any;
  onLogout: () => void;
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  return (
    <nav className="text-white relative overflow-hidden">
      <div className="container mx-auto px-4 py-4 relative z-10">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <h1 className="text-xl font-bold text-[#232323]">Dashboard</h1>
            </div>
          </div>

          {/* Desktop User Actions */}
          <div className="hidden md:flex items-center space-x-4">

            <button
              onClick={onLogout}
              className="text-[#367AFF] px-4 py-2 rounded-xl transition-all duration-200 font-medium underline underline-offset-4"
            >
              <div className="flex items-center space-x-2">
                <span> Sign Out</span>
              </div>
            </button>
          </div>

          {/* Mobile Menu */}
          <MobileMenu user={user} onLogout={onLogout} />
        </div>
      </div>
    </nav>
  );
}
