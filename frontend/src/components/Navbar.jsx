import { useNavigate } from "react-router-dom";
import BrandIcon from "./BrandIcon";

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="brand">
        <BrandIcon />
        <span className="brand-name">FotoKloud</span>
      </div>
      <div className="navbar-actions">
        <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
          Sign out
        </button>
      </div>
    </nav>
  );
}
