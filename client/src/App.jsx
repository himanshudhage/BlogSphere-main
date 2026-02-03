import { useState ,useEffect } from 'react'
import './App.css'
import Login from './Components/Login'
import Navbar from './Components/Navbar'
import BlogsList from './Components/BlogsList'
import Post from './Components/Post'
import About from './Components/About'
import Explore from './Components/Explore'
import Contact from './Components/Contact'
import EditPost from './Components/EditPost'
import Register from './Components/Register'
import { createContext } from 'react'
import {BrowserRouter , Routes , Route} from 'react-router-dom' 
import axios from 'axios'
import CreatePost from './Components/CreatePost'
import CreatePostAI from './Components/CreatePostAI'
import Category from './Components/Category'
export const userContext = createContext();

function App() {
axios.defaults.withCredentials = true;

  const [user, setUser] = useState({})

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get('http://localhost:3001/');
        setUser(response.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchUser();
  }, [])
  
  return (
    <userContext.Provider value={user}>
      <BrowserRouter>  
      <Navbar/>
      <Routes>
        <Route path="/about" element={<About/>}></Route>
        <Route path="/contact" element={<Contact/>}></Route>
        <Route path="/" element={<Explore/>}></Route>
        <Route path="/register" element={<Register/>}></Route>
        <Route path="/Login" element={<Login/>}></Route>
        <Route path="/blogs" element={<BlogsList/>}></Route>
        <Route path="/create" element={<CreatePost/>}></Route>
        <Route path="/create-ai" element={<CreatePostAI/>}></Route>
        <Route path="/post/:id" element={<Post/>}></Route>
        <Route path="/editpost/:id" element={<EditPost/>}></Route>
        <Route path="/category/:category" element={<Category/>}></Route>

      </Routes>
      </BrowserRouter>
      </userContext.Provider>
  )
}

export default App
