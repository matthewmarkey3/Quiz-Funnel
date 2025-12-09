import { AppProvider } from './context/AppContext';
import { Dashboard } from './components/Dashboard';
import './index.css';

function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}

export default App;
