import React, { useEffect, useState } from 'react'
import './Login.css'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

function Login() {
    const [email, setEmail] = useState()
    const [password, setPassword] = useState()
    const navigate = useNavigate()

    axios.defaults.withCredentials = true;
    const handleSubmit = async (e) => {
        e.preventDefault()
        if(!email || !password) {
            alert('Please enter both email and password');
            return;
        }
        try {
            const res = await axios.post('http://localhost:3001/login', {email, password});
            console.log('Login response:', res.data);
            if(res.data === "Success") {
                //login kelyavar logout option yetil
                window.location.href = "/blogs"
                //move to main page or front page
            } else {
                const errorMsg = res.data?.errors || res.data || 'Login failed';
                alert(Array.isArray(errorMsg) ? errorMsg.join(', ') : errorMsg);
            }
        } catch (err) {
            console.error('Login error:', err);
            const errorMsg = err.response?.data?.errors || err.response?.data?.error || err.response?.data || 'Login failed. Please try again.';
            alert(Array.isArray(errorMsg) ? errorMsg.join(', ') : errorMsg);
        }
    }
  return (
    <div className='signup_container'>
        <div className='signup_form'>
            <h2>Login </h2>
            <br />
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="email">Email:</label><br />
                    <input type="email" placeholder='Enter Email'
                    onChange={e => setEmail(e.target.value)}/>
                </div>
                <br />
                <div>
                    <label htmlFor="password">Password:</label><br />
                    <input type="password" placeholder='********'
                    onChange={e => setPassword(e.target.value)}/>
                </div>
                <button className='signup_btn'>Login</button>
            </form>
            <br></br>
            <p>Not Registered?</p>
            <Link to="/register"><button>Signup</button></Link>
        </div>
    </div>
  )
}

export default Login