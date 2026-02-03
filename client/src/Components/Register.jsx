import React, { useState } from 'react'
import './style.css'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

function Register() {
    const [username, setUsername] = useState()
    const [email, setEmail] = useState()
    const [password, setPassword] = useState()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        if(!username || !email || !password) {
            alert('Please fill all fields');
            return;
        }
        try {
            const res = await axios.post('http://localhost:3001/register', { username, email, password });
            if(res.status === 201) {
                navigate('/login')
            } else {
                alert(res.data?.errors || 'Registration failed');
            }
        } catch (err) {
            console.error('Registration error:', err);
            if(err.response?.data?.errors) {
                const errorMsg = Array.isArray(err.response.data.errors) 
                    ? err.response.data.errors.join(', ') 
                    : err.response.data.errors;
                alert(errorMsg);
            } else {
                alert('Registration failed. Please try again.');
            }
        }
    }
    return (
        <div className='signup_container'>
            <div className='signup_form'>
                <h2>Sign Up</h2>
                <br />
                <form onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="name">Username:</label> <br />
                        <input type="text" placeholder='Enter username'
                            onChange={e => setUsername(e.target.value)} />
                    </div>
                    <br />
                    <div>
                        <label htmlFor="email">Email:</label><br />
                        <input type="email" placeholder='Enter Email'
                            onChange={e => setEmail(e.target.value)} />
                    </div>
                    <br />
                    <div>
                        <label htmlFor="password">Password:</label><br />
                        <input type="password" placeholder='********'
                            onChange={e => setPassword(e.target.value)} />
                    </div>
                    <button className='signup_btn'>Sign up</button>
                </form>
                <br></br>
                <p>Already have account?</p>
                <Link to="/login"><button>Login</button></Link>
            </div>
        </div>
    )
}

export default Register