import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { toast } from "react-hot-toast";
import { TrendingUp, Mail, Lock, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { isAdminEmail } from "../lib/utils";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Create user profile in Firestore
      const adminUser = isAdminEmail(user.email);
      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        fullName: "",
        address: "",
        phoneNumber: "",
        verificationDoc: null,
        balance: 0,
        role: adminUser ? "admin" : "user",
        createdAt: serverTimestamp(),
        verificationStatus: "unsubmitted",
        isVerified: false,
        tradeAction: true
      });

      toast.success("Account created successfully!");
      navigate(adminUser ? "/admin" : "/dashboard");
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Registration failed";
      if (errMsg.includes("email-already-in-use") || errMsg.includes("already-in-use") || errMsg.includes("already exists")) {
        toast.error("Email already in use. Please log in as the administrator (habeshatilaye@gmail.com) first to trigger a deep database sweep and clear registration cache.", { duration: 8000 });
      } else {
        toast.error(errMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 flex justify-center min-h-[calc(100vh-10rem)] items-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#131B2E] border border-white/[0.08] rounded-[2rem] p-10 shadow-2xl"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="p-4 bg-[#0D2524] border border-[#22C58B]/30 rounded-2xl mb-6">
            <TrendingUp className="w-8 h-8 text-[#22C58B]" />
          </div>
          <h2 className="text-3xl font-display font-black text-white tracking-tight text-center leading-tight">
            Create <span className="text-[#22C58B]">Account</span>
          </h2>
          <p className="text-slate-400 mt-2 font-medium">Start your trading journey</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-[#22C58B] transition-colors" />
              <input 
                type="email"
                required
                className="w-full bg-[#0B101D] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white focus:border-[#22C58B] focus:ring-2 focus:ring-[#22C58B]/20 transition-all outline-none font-medium placeholder:text-slate-600"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Password</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-[#22C58B] transition-colors" />
              <input 
                type="password"
                required
                className="w-full bg-[#0B101D] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white focus:border-[#22C58B] focus:ring-2 focus:ring-[#22C58B]/20 transition-all outline-none font-medium placeholder:text-slate-600"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Confirm Password</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-[#22C58B] transition-colors" />
              <input 
                type="password"
                required
                className="w-full bg-[#0B101D] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white focus:border-[#22C58B] focus:ring-2 focus:ring-[#22C58B]/20 transition-all outline-none font-medium placeholder:text-slate-600"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] hover:brightness-110 disabled:opacity-50 text-[#0B101D] font-extrabold py-4 rounded-2xl transition-all flex items-center justify-center gap-3 group shadow-[0_6px_20px_rgba(245,158,11,0.28)] active:scale-95 text-sm uppercase tracking-wider mt-2"
          >
            {loading ? "Creating Account..." : "Create Account"}
            {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>

        <p className="mt-8 text-center text-slate-400 text-sm font-medium">
          Already registered?{" "}
          <Link to="/login" className="text-[#22C58B] hover:text-emerald-300 font-bold">Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
}
