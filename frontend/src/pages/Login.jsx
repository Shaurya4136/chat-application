import { useState, useContext } from "react";
import { loginUser } from "../api/authApi";
import AuthContext from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function Login(){

  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [showPassword,setShowPassword] = useState(false);

  const [form,setForm]=useState({
    email:"",
    password:""
  });

  const handleChange=(e)=>{
    setForm({...form,[e.target.name]:e.target.value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = await loginUser(form);
      login(data);
      navigate("/chat");
    } catch (err) {
      alert(err.response?.data?.message || "Login Failed");
    }
  };

  return(
    <div className="min-h-screen flex items-center justify-center
    bg-gradient-to-br from-indigo-950 via-zinc-950 to-black">

      <motion.form
        initial={{ opacity:0, scale:0.9 }}
        animate={{ opacity:1, scale:1 }}
        transition={{ duration:0.4 }}
        onSubmit={handleSubmit}
        className="w-[420px]
        bg-white/5 backdrop-blur-xl
        border border-white/10
        rounded-3xl p-10
        shadow-2xl"
      >

        <h2 className="text-3xl font-bold text-center mb-8">
          Welcome Back 👋
        </h2>

        {/* Email */}
        <div className="relative mb-5">
          <Mail className="absolute left-3 top-3 text-zinc-400"/>
          <input
            name="email"
            placeholder="Email"
            onChange={handleChange}
            className="w-full pl-10 p-3 rounded-xl
            bg-zinc-900 border border-zinc-700
            focus:border-indigo-500 outline-none"
          />
        </div>

        {/* Password */}
        <div className="relative mb-6">
          <Lock className="absolute left-3 top-3 text-zinc-400"/>

          <input
            type={showPassword ? "text":"password"}
            name="password"
            placeholder="Password"
            onChange={handleChange}
            className="w-full pl-10 pr-10 p-3 rounded-xl
            bg-zinc-900 border border-zinc-700
            focus:border-indigo-500 outline-none"
          />

          <button
            type="button"
            onClick={()=>setShowPassword(!showPassword)}
            className="absolute right-3 top-3 text-zinc-400"
          >
            {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
          </button>
        </div>

        {/* Button */}
        <button
          className="w-full bg-indigo-600 hover:bg-indigo-700
          transition-all duration-300
          p-3 rounded-xl font-semibold"
        >
          Login
        </button>

        <p
          onClick={()=>navigate("/register")}
          className="text-center mt-6 text-sm text-zinc-400
          cursor-pointer hover:text-white"
        >
          Create Account
        </p>

      </motion.form>
    </div>
  );
}