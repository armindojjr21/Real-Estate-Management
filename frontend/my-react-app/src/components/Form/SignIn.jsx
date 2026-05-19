import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./SignIn.css";

function SignInForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    const result = await login(data.username, data.password);
    if (result.success) {
      navigate("/");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="login-form">
      <h2>Log Into Your Account</h2>

      {error && <p className="error-message">{error}</p>}

      <div className="field username-field">
        <label htmlFor="username">Username:</label>
        <input
          id="username"
          {...register("username", { required: "Username is required" })}
          disabled={loading}
        />
        {errors.username && <p>{errors.username.message}</p>}
      </div>

      <div className="field password-field">
        <label htmlFor="password">Password:</label>
        <input
          id="password"
          type="password"
          {...register("password", { required: "Password is required" })}
          disabled={loading}
        />
        {errors.password && <p>{errors.password.message}</p>}
      </div>

      <button type="submit" disabled={loading}>
        {loading ? "Signing In..." : "Sign In"}
      </button>
    </form>
  );
}

export default SignInForm;
