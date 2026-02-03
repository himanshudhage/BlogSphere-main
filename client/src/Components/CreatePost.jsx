import React, { useState, useContext } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './style.css';
import { userContext } from '../App';

const Create = () => {
    const user = useContext(userContext);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState(null);
    const [category, setCategory] = useState('technology');

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('file', file);
        formData.append('email', user.email);
        formData.append('category', category);

        try {
            const res = await axios.post('http://localhost:3001/create', formData);
            if (res.data === "Success") {
                window.location.href = "/blogs";
            }
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div className="post_container">
            <div className="post_form">
                <div style={{textAlign: 'center', marginBottom: '1rem'}}>
                    <Link 
                        to="/create-ai" 
                        style={{
                            display: 'inline-block',
                            padding: '0.5rem 1rem',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            textDecoration: 'none',
                            borderRadius: '8px',
                            fontSize: '0.9rem',
                            fontWeight: '600',
                            marginBottom: '1rem'
                        }}
                    >
                        ✨ Create with AI Instead
                    </Link>
                </div>
                <form onSubmit={handleSubmit}>
                    <h2>Create Post</h2>
                    <input
                        type="text"
                        placeholder="Enter Title"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                    />
                    <textarea
                        name="desc"
                        id="desc"
                        cols="30"
                        rows="10"
                        value={description}
                        placeholder="Enter Description"
                        onChange={e => setDescription(e.target.value)}
                    ></textarea>
                    <select
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                        style={{
                            padding: '0.75rem',
                            borderRadius: '8px',
                            border: '1px solid #ddd',
                            fontSize: '1rem',
                            width: '100%',
                            marginBottom: '1rem'
                        }}
                    >
                        <option value="technology">Technology</option>
                        <option value="health">Health</option>
                        <option value="finance">Finance</option>
                        <option value="lifestyle">Lifestyle</option>
                        <option value="education">Education</option>
                        <option value="travel">Travel</option>
                        <option value="gaming">Gaming</option>
                        <option value="entertainment">Entertainment</option>
                    </select>
                    <input
                        type="file"
                        className="file"
                        placeholder="Select File"
                        onChange={e => setFile(e.target.files[0])}
                    />
                    <button style={{backgroundColor:" background-color: #00c6ff;",border:"none"}} type="submit">Post</button>
                </form>
            </div>
        </div>
    );
};

export default Create;
