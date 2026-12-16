
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService.js";

function Register() {
  // Store form values.
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  // Store success and error messages.
  const [message, setMessage] = useState("");

  // Navigate to another page after registration.
  const navigate = useNavigate();

  // Update the field that the user changes.
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Submit registration details to the backend.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const result = await registerUser(formData);

      // Show backend success message.
      setMessage(result.message);

      // Redirect to login after successful registration.
      navigate("/login");

    } catch (error) {
      // Display the error returned by Express.
      setMessage(
        error.response?.data?.message || "Registration failed"
      );
    }
  };



  return (
    <div>
      <h1>Create Account</h1>

      <form onSubmit={handleSubmit}>
        {/* Name field */}
        <input
          name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        {/* Email field */}
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        {/* Phone field */}
        <input
          name="phone"
          placeholder="10-digit phone number"
          value={formData.phone}
          onChange={handleChange}
          required
        />

        {/* Password field */}
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <button type="submit">Register</button>
      </form>

      {/* Display registration feedback */}
      {message && <p>{message}</p>}
    </div>
  );
}

export default Register;
