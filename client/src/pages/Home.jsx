
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate, Link } from "react-router-dom";

function Home() {
  // Get authentication details.
  const { user, isAuthenticated, logout } = useAuth();

  const navigate = useNavigate();

  // Log out and return to login page.
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div>
      <h1>Welcome to BookMyShow</h1>

      {isAuthenticated ? (
        <div>
          {/* Display the logged-in user's name. */}
          <h2>Welcome, {user?.name}!</h2>

          <p>You are successfully logged in.</p>

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>
      ) : (
        <div>
          <p>You are not logged in.</p>

          <Link to="/login">Login</Link>
          {" | "}
          <Link to="/register">Register</Link>
        </div>
      )}
    </div>
  );
}

export default Home;
