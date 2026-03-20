import { useState } from "react";
import { registerUser } from "../api/authApi";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff
} from "lucide-react";

export default function Register() {

  const navigate = useNavigate();

  /* ================= STATES ================= */

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  /* ================= HANDLE INPUT ================= */

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  /* ================= VALIDATION ================= */

  const validate = () => {

    if (!form.name.trim())
      return "Name is required";

    if (!form.email.includes("@"))
      return "Enter valid email";

    if (form.password.length < 6)
      return "Password must be 6+ characters";

    return null;
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      setError("");

      await registerUser(form);

      navigate("/login");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration Failed"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <div className="
    min-h-screen flex items-center justify-center
    bg-gradient-to-br
    from-indigo-950 via-zinc-950 to-black">

      <motion.form
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        onSubmit={handleSubmit}
        className="
        w-[420px]
        bg-white/5 backdrop-blur-xl
        border border-white/10
        rounded-3xl p-10 shadow-2xl">

        {/* TITLE */}
        <h2 className="text-3xl font-bold text-center mb-6 text-white">
          Create Account 🚀
        </h2>

        {/* ERROR */}
        {error && (
          <p className="text-red-400 text-sm text-center mb-4">
            {error}
          </p>
        )}

        {/* ================= NAME ================= */}
        <div className="relative mb-5">

          <User className="
          absolute left-3 top-1/2
          -translate-y-1/2 text-zinc-400"/>

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Full Name"
            className="
            w-full pl-10 pr-3 py-3
            rounded-xl
            bg-zinc-900
            border border-zinc-700
            text-white
            placeholder-zinc-400
            outline-none
            focus:border-indigo-500
            transition-all"
          />
        </div>

        {/* ================= EMAIL ================= */}
        <div className="relative mb-5">

          <Mail className="
          absolute left-3 top-1/2
          -translate-y-1/2 text-zinc-400"/>

          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
            className="
            w-full pl-10 pr-3 py-3
            rounded-xl
            bg-zinc-900
            border border-zinc-700
            text-white
            placeholder-zinc-400
            outline-none
            focus:border-indigo-500"
          />
        </div>

        {/* ================= PASSWORD ================= */}
        <div className="relative mb-6">

          <Lock className="
          absolute left-3 top-1/2
          -translate-y-1/2 text-zinc-400"/>

          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Password"
            className="
            w-full pl-10 pr-10 py-3
            rounded-xl
            bg-zinc-900
            border border-zinc-700
            text-white
            placeholder-zinc-400
            outline-none
            focus:border-indigo-500"
          />

          <button
            type="button"
            onClick={() =>
              setShowPassword(!showPassword)
            }
            className="
            absolute right-3 top-1/2
            -translate-y-1/2 text-zinc-400"
          >
            {showPassword
              ? <EyeOff size={18}/>
              : <Eye size={18}/>
            }
          </button>
        </div>

        {/* ================= BUTTON ================= */}
        <button
          disabled={loading}
          className="
          w-full bg-indigo-600
          hover:bg-indigo-700
          transition-all
          p-3 rounded-xl
          font-semibold text-white
          disabled:opacity-50">

          {loading
            ? "Creating Account..."
            : "Register"}
        </button>

        {/* LOGIN LINK */}
        <p
          onClick={() => navigate("/login")}
          className="
          text-center mt-6
          text-sm text-zinc-400
          cursor-pointer hover:text-white">

          Already have an account?
        </p>

      </motion.form>
    </div>
  );
}