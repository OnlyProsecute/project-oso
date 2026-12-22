import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useNavigation } from './contexts/NavigationContext';
import ContainerTemplate from './components/ContainerTemplate';
import Nav from './components/Nav';

export default function Login() {
  const { login } = useAuth();
  const { navigate } = useNavigation();

  const [code, setCode] = useState('');

  /**
   * Handles the login functionality.
   * If the code is valid, it calls the login function and navigates to the '/admin' page.
   * If the code is invalid, it displays an alert with the message 'Invalid admin code'.
   */
  const handleLogin = () => {
    if (code === "YOUR_ADMIN_CODE") {
      login();
      navigate('/admin');
    } else {
      alert('Invalid admin code');
    }
  };

  return (
    <>
      <Nav />
      <ContainerTemplate title="ADMIN LOGIN" additionalContainerClass='login-container'>
        <div>
          <p className="form-label">Admin Code</p>
          <input
            type="text"
            placeholder=" Please enter the admin code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </div>
        <button className="button login-button" onClick={handleLogin}>LOGIN</button>
      </ContainerTemplate>
    </>
  );
}
