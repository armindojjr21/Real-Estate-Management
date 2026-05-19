import "./App.css";
import Home from "./pages/Home";
import SignIn from "./pages/SignIn/SignInPage";
import SignUp from "./pages/SignUpPage";
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route path="/accounts/login/" element={<SignIn />} />
          <Route path="/accounts/signup/" element={<SignUp />} />
        </Routes>
      </main>
    </AuthProvider>
  );
}

export default App;
