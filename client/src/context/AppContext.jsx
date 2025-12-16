import axios from "axios";
import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export const AppContext = createContext();

const AppContextProvider = (props) => {
  
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [token, setToken] = useState(localStorage.getItem("tokken") || "");
  const [credit, setCredit] = useState(0);

  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  

  const navigate = useNavigate()

  const loadCreditsData = async() => {
    try {
      if(!token) return;

      const { data } = await axios.get(
        backendUrl + "/api/user/credits",
        {
          headers:{ token: token },
        }
      );

      if(data.success){
        setCredit(data.credits);
        setUser(data.user);
      }else{
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Credits Error:", error);
      toast.error("Failed to load credits");
    }
  };

  const generateVideoSummary = async (videoUrl) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/video/generate-video-summary",
        { videoUrl },
        { headers: { token }}
      );

      if(data.success){
        loadCreditsData();
        return data.summary;
      }else{
        toast.error(data.message)
        loadCreditsData();

        if(data.creditBalance === 0){
          navigate("/buy");
        }
      }
    } catch (error) {
      console.log("Summary Error: ", error.message);
      toast.error("Failed to generate summary");
      
    }
  }

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
    setCredit(0);
  };

  useEffect(() => {
    if(token){
      loadCreditsData();
    }
  }, [token]);

  const value = {
    user,
    setUser,
    showLogin,
    setShowLogin,
    backendUrl,
    token,
    setToken,
    credit,
    setCredit,
    loadCreditsData,
    logout,
    generateVideoSummary
  };

  return (
    <AppContext.Provider value={value}>
      {props.children}
    </AppContext.Provider>
  );
};

export default AppContextProvider;