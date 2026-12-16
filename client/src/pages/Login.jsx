
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../services/authService.js";
import { useAuth } from "../context/AuthContext.jsx";

function Login() {
  // Store the user's login input.
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });

  // Store error or success messages.
  const [message, setMessage] = useState("");

  // Access authentication context.
  const { login } = useAuth();

  // Navigate after successful login.
  const navigate = useNavigate();

  // Update the input values.
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Submit login details to the backend.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const result = await loginUser(formData);

      // Save user and JWT token in AuthContext.
      login(result.user, result.token);

      // Redirect to the home page.
      navigate("/");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Login failed. Please try again."
      );
    }
  };

  return (
    <div>
      <h1>Welcome Back!</h1>
      <p>Login to your BookMyShow account</p>

      <form onSubmit={handleSubmit}>
        {/* Email or phone input */}
        <div>
          <label>Email or Phone Number</label>
          <input
            type="text"
            name="identifier"
            placeholder="Enter email or phone"
            value={formData.identifier}
            onChange={handleChange}
            required
          />
        </div>

        {/* Password input */}
        <div>
          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit">Login</button>
      </form>

      {/* Display backend errors */}
      {message && <p>{message}</p>}

      {/* Link to registration */}
      <p>
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}

export default Login;
