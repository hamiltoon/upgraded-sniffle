import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { auth } from './lib/auth';
import './App.css';

// TODO: Import your custom components here
// import { YourComponent } from './components/YourComponent';

import { api } from './lib/api';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retros, setRetros] = useState([]);
  const [creatingRetro, setCreatingRetro] = useState(false);

  useEffect(() => {
    initializeAuth();
    handleOAuthCallback();
  }, []);

  useEffect(() => {
    if (user) {
      fetchRetros();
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

  async function fetchRetros() {
    try {
      setError(null);
      const query = `
        query {
          retrospectives {
            id
            title
            status
            createdAt
            prUrl
            creator {
              username
            }
          }
        }
      `;
      const data = await api.query(query);
      setRetros(data.retrospectives || []);
    } catch (err) {
      console.error('Error fetching retros:', err);
      setError(err.message);
    }
  }

  async function handleStartRetro() {
    try {
      setCreatingRetro(true);
      setError(null);

      const mutation = `
        mutation {
          createRetrospective(input: { title: "Team Retrospective" }) {
            success
            retro {
              id
              title
              branch
              prUrl
              status
            }
            error
          }
        }
      `;

      const data = await api.mutate(mutation);

      if (data.createRetrospective.success) {
        const newRetro = data.createRetrospective.retro;
        setRetros([newRetro, ...retros]);

        // Open PR in new tab
        if (newRetro.prUrl) {
          window.open(newRetro.prUrl, '_blank');
        }

        alert(`Retrospective created successfully!\nBranch: ${newRetro.branch}\nPR: ${newRetro.prUrl}`);
      } else {
        setError(data.createRetrospective.error || 'Failed to create retrospective');
      }
    } catch (err) {
      console.error('Error creating retro:', err);
      setError(err.message);
    } finally {
      setCreatingRetro(false);
    }
  }

  function handleSignOut() {
    auth.logout();
    setUser(null);
    setRetros([]);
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
            <div className="retro-dashboard">
              <div className="dashboard-header">
                <h2>Retrospectives</h2>
                <button
                  onClick={handleStartRetro}
                  disabled={creatingRetro}
                  className="btn btn-primary"
                >
                  {creatingRetro ? 'Creating...' : '+ Start Retrospective'}
                </button>
              </div>

              {retros.length === 0 ? (
                <div className="empty-state">
                  <p>No retrospectives yet. Click the button above to start your first retro!</p>
                </div>
              ) : (
                <div className="retro-list">
                  {retros.map(retro => (
                    <div key={retro.id} className="retro-card">
                      <h3>{retro.title}</h3>
                      <p className="retro-meta">
                        <span className="retro-status">{retro.status}</span>
                        <span className="retro-creator">by {retro.creator.username}</span>
                        <span className="retro-date">
                          {new Date(retro.createdAt).toLocaleDateString()}
                        </span>
                      </p>
                      {retro.prUrl && (
                        <a href={retro.prUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                          View PR
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <h2>Welcome to Retro Tool</h2>
            <p>Please sign in with GitHub to start a retrospective</p>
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
