import { useAuth } from '../contexts/AuthContext';
import { useNavigation } from '../contexts/NavigationContext';

/**
 * Renders the navigation bar component.
 * 
 * @returns The JSX element representing the navigation bar.
 */
function Nav() {
    const { isLoggedIn, logout } = useAuth();
    const { currentPath, navigate } = useNavigation();

    const handleButtonPress = () => {
        if (currentPath === '/') {
            navigate(!isLoggedIn ? '/login' : '/admin');
        } else if (currentPath === '/login') {
            navigate('/');
        } else if (currentPath === '/admin') {
            logout();
            navigate('/');
        }
    };

    const buttonTitle = currentPath === '/' ? 'ADMIN' : 
                        (currentPath === '/admin' && isLoggedIn ? 'LOGOUT' : 'RETURN');

    const headerTitle = () => {
        switch (currentPath) {
            case '/':
                return 'PROJECT OSO - STUDENT OVERVIEW';
            case '/login':
                return 'PROJECT OSO - ADMIN LOGIN';
            case '/admin':
                return 'PROJECT OSO - ADMIN PANEL';
            default:
                return 'PROJECT OSO - NO TITLE SET'; 
        }
    };

    return (
        <div className="nav-bar">
            <div className="nav-title">
                <h1>{headerTitle()}</h1>
            </div>
            <div className="nav-spacer"></div>
            <button className="button nav-button" onClick={handleButtonPress}>{buttonTitle}</button>
        </div>
    );
}

export default Nav;
