import { useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import GoogleAuthButton from "../components/GoogleAuthButton";
import login from "../assets/images/login.png";
import { InputField } from "../components/ui/InputField";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const dobRef = useRef<HTMLInputElement | null>(null);

  const handleSignup = async () => {
    if (!email) {
      setError("Please enter an email address");
      return;
    }
    if (!name || name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters)");
      return;
    }
    if (!dob) {
      setError("Please select your date of birth");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await axios.post("/api/auth/send-otp", { email });
      setSuccess("OTP sent! Redirecting to login...");
      setTimeout(() => {
        navigate("/login", { state: { email, name, dateOfBirth: dob } });
      }, 1500);
    } catch (error: any) {
      console.error("Signup error:", error);
      setError(error.response?.data?.message || "Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (result: any) => {
    try {
      setLoading(true);
      setError("");
      
      // Send Google user data to backend for registration/login
      const response = await axios.post("/api/auth/google", {
        idToken: result._tokenResponse?.idToken,
        user: {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName,
          photoURL: result.user.photoURL,
        }
      });

      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        navigate('/dashboard');
      }
    } catch (error: any) {
      console.error("Google signup error:", error);
      setError(error.response?.data?.message || "Google signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = (error: string) => {
    setError(`Google signup failed: ${error}`);
  };

  return (
    <div className="h-screen flex container max-w-[1440px] mx-auto">
      {/* Left Sidebar */}
      <div className="w-full lg:w-1/2 lg:max-w-[591px] bg-white flex flex-col justify-between p-6 lg:p-8">
        {/* Logo */}
        <div className="flex items-center gap-2">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M20.1424 0.843087L16.9853 0L14.3248 9.89565L11.9228 0.961791L8.76555 1.80488L11.3608 11.4573L4.8967 5.01518L2.58549 7.31854L9.67576 14.3848L0.845959 12.0269L0 15.1733L9.64767 17.7496C9.53721 17.2748 9.47877 16.7801 9.47877 16.2717C9.47877 12.6737 12.4055 9.75685 16.0159 9.75685C19.6262 9.75685 22.5529 12.6737 22.5529 16.2717C22.5529 16.7768 22.4952 17.2685 22.3861 17.7405L31.1541 20.0818L32 16.9354L22.314 14.3489L31.1444 11.9908L30.2984 8.84437L20.6128 11.4308L27.0768 4.98873L24.7656 2.68538L17.7737 9.65357L20.1424 0.843087Z" fill="#367AFF"/>
<path d="M22.3776 17.7771C22.1069 18.9176 21.5354 19.9421 20.7513 20.763L27.1033 27.0935L29.4145 24.7901L22.3776 17.7771Z" fill="#367AFF"/>
<path d="M20.6871 20.8292C19.8936 21.637 18.8907 22.2398 17.7661 22.5504L20.0775 31.1472L23.2346 30.3041L20.6871 20.8292Z" fill="#367AFF"/>
<path d="M17.6481 22.5819C17.1264 22.7156 16.5795 22.7866 16.0159 22.7866C15.4121 22.7866 14.8273 22.705 14.2723 22.5523L11.9588 31.1569L15.1159 32L17.6481 22.5819Z" fill="#367AFF"/>
<path d="M14.1607 22.5205C13.0533 22.1945 12.0683 21.584 11.2909 20.7739L4.92328 27.1199L7.23448 29.4233L14.1607 22.5205Z" fill="#367AFF"/>
<path d="M11.2378 20.7178C10.4737 19.9026 9.91721 18.8917 9.65231 17.7688L0.855743 20.1179L1.7017 23.2643L11.2378 20.7178Z" fill="#367AFF"/>
</svg>

          <span className="text-lg font-semibold text-gray-900">HD</span>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col justify-center">
          <h1 className="text-xl lg:text-[40px] font-bold text-[#232323] mb-3">Sign up</h1>
          <p className="text-lg text-[#969696] mb-6">Enter your email to receive an OTP.</p>

          <div className="space-y-5">
            <InputField
              label="Your Name"
              type="text"
              value={name}
              onChange={(e: any) => setName(e.target.value)}
              placeholder=" "
              disabled={loading}
            />

            {/* Date of Birth */}
            <div className="relative">
              <input
                ref={dobRef}
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                disabled={loading}
                placeholder=" "
                className="custom-date peer w-full px-3 pl-10 py-4 border-[1.5px] border-[#D9D9D9] rounded-[10px] focus:ring-2 focus:ring-[#367AFF] focus:border-[#367AFF]
                   text-lg outline-none transition-all disabled:bg-gray-100"
              />
              <label className="absolute left-3 -top-2.5 text-gray-500 text-sm transition-all 
                   peer-placeholder-shown:top-3 peer-placeholder-shown:text-gray-400 peer-placeholder-shown:text-lg
                   peer-focus:-top-2.5 px-1 bg-white peer-focus:text-sm peer-focus:text-blue-600">
                Date of Birth
              </label>
              <button
                type="button"
                aria-label="Open date picker"
                onClick={() => {
                  const el = dobRef.current as any;
                  if (!el) return;
                  if (typeof el.showPicker === 'function') el.showPicker();
                  else el.focus();
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2  text-gray-500 hover:text-[#367AFF]"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M7 2a1 1 0 011 1v1h8V3a1 1 0 112 0v1h1a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2h1V3a1 1 0 112 0v1zm13 7H4v9a1 1 0 001 1h14a1 1 0 001-1V9zM5 8h14V6H5v2z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            <InputField
              label="Email"
              type="email"
              value={email}
              onChange={(e: any) => setEmail(e.target.value)}
              placeholder=" "
              disabled={loading}
            />

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded-md text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded-md text-sm">
                {success}
              </div>
            )}

            <button
              onClick={handleSignup}
              disabled={loading}
              className={`w-full py-4 text-lg rounded-[10px] font-medium text-white transition ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[#367AFF] hover:bg-blue-600"
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending OTP...
                </div>
              ) : (
                "Get OTP"
              )}
            </button>

            {/* Google Auth Button */}
            <GoogleAuthButton
              variant="signup"
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              disabled={loading}
            />
          </div>

          <div className="text-center mt-6 text-lg">
            <span className="text-gray-600">Already have an account? </span>
            <button
              onClick={() => navigate("/login")}
              className="text-[#367AFF] hover:underline font-medium"
            >
              Sign in
            </button>
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div className="hidden lg:flex lg:flex-1 p-3 overflow-hidden">
        <img src={login} alt="" className="w-full h-full object-cover rounded-md" />
      </div>
    </div>
  );
}
