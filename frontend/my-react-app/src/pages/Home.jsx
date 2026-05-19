import MainDash from "../components/MainDash/MainDash";
import RightSide from "../components/RigtSide/RightSide";
import Sidebar from "../components/Sidebar";
// import { useAuth } from "../context/AuthContext";
// import { useNavigate } from "react-router-dom";

function Home() {
  // const { user, logout } = useAuth();
  // const navigate = useNavigate();

  // const handleLogout = async () => {
  //   await logout();
  //   navigate("/accounts/login/");
  // };

  return (
    <>
      <div className="App">
        <div className="AppGlass">
          {/* <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px 20px",
              borderBottom: "1px solid #ccc",
            }}
          >
            <h3>
              Welcome, {user?.username}! ({user?.role})
            </h3>
            <button
              onClick={handleLogout}
              style={{ padding: "5px 15px", cursor: "pointer" }}
            >
              Logout
            </button>
          </div> */}
          <Sidebar />
          <MainDash />
          <RightSide />
        </div>
      </div>
    </>
  );
}

export default Home;
