import SignInForm from "../../components/Form/SignIn";
import "./SignInPage.css"
import {useNavigate} from "react-router-dom";

function SignIn() {
  const navigate = useNavigate();

  return (
    <>
      <div className="signin-page">
        <div className="hero"><h1>Mmmjhbh</h1></div>
        <div className="vertical-line"></div>
        <div className="form-container"><SignInForm /></div>
      </div>
    </>
  );
}

export default SignIn;
