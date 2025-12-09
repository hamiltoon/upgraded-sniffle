import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { auth } from './lib/auth';
import './App.css';

// TODO: Import your custom components here
// import { YourComponent } from './components/YourComponent';

// TODO: Import your API functions
// import { fetchYourData } from './lib/api';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // TODO: Add your application state here
  // const [yourData, setYourData] = useState([]);

  useEffect(() => {
    initializeAuth();
    handleOAuthCallback();
  }, []);

  useEffect(() => {
    if (user) {
      // TODO: Fetch your data when user is authenticated
      // fetchYourData();
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, [user]);

  async function initializeAuth() {
    if (auth.isAuthenticated()) {
      try {
        const currentUser = await auth.getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error('Error loading user:', error);
      }
    }
  }

  async function handleOAuthCallback() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');

    if (code && state) {
      try {
        const user = await auth.handleCallback(code, state);
        setUser(user);
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (error) {
        setError(error.message);
      }
    }
  }

  // TODO: Add your data fetching functions here
  // async function fetchYourData() {
  //   try {
  //     setLoading(true);
  //     setError(null);
  //     const data = await loadYourData();
  //     setYourData(data);
  //   } catch (err) {
  //     setError(err.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // }

  function handleSignOut() {
    auth.logout();
    setUser(null);
    // TODO: Clear your application state
  }

  if (loading) {
    return (
      <div>
        <Header user={user} onSignOut={handleSignOut} />
        <main className="container">
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div>
      <Header user={user} onSignOut={handleSignOut} />

      <main className="container">
        {error && (
          <div className="error">
            Error: {error}
          </div>
        )}

        {user ? (
          <>
            {/* TODO: Add your authenticated content here */}
            <div className="welcome-state">
              <h2>Welcome, {user.name}!</h2>
              <p>Start building your application here.</p>
              <p className="hint">
                Replace this placeholder with your own components and data.
                Check out <code>TEMPLATE-GUIDE.md</code> for instructions.
              </p>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <h2>Welcome to Your App</h2>
            <p>Please sign in with GitHub to get started</p>
          </div>
        )}
      </main>

      <footer>
        <div className="container">
          <p>
            {/* TODO: Update with your app information */}
            Built with React + GraphQL
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
