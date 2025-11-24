import './App.css';
import SignUp from './pages/SignUp';
import Login from './pages/Login';
import Feed from './pages/Feed'
import Profile from './pages/Profile';
import SearchResults from './pages/SearchResults';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <div className="App">
        <Routes>
          <Route path='/signUp' element={<SignUp/>} />
          <Route path='/' element={<Login/>} />
          <Route path='/feed' element={<Feed/>} /> 
          <Route path="/profile/:username" element={<Profile />} />
          <Route path="/search" element={<SearchResults />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
