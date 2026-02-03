import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './style.css';

const EditPost = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('technology');
    const { id } = useParams();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const res = await axios.put(`http://localhost:3001/editpost/${id}`, { title, description, category });
            if (res.data === "Success") {
                navigate('/');
            }
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const result = await axios.get(`http://localhost:3001/getpostbyid/${id}`);
                setTitle(result.data.title);
                setDescription(result.data.description);
                setCategory(result.data.category || 'technology');
            } catch (err) {
                console.log(err);
            }
        };
        fetchPost();
    }, [id]);

    return (
        <div className="post_container">
            <div className="post_form">
                <form onSubmit={handleSubmit}>
                    <h2>Update Post</h2>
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
                    <button type="submit">Update</button>
                </form>
            </div>
        </div>
    );
};

export default EditPost;
