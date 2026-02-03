import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './BlogsList.css';

const BlogsList = () => {
    const [posts, setPosts] = useState([]);

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            const result = await axios.get('http://localhost:3001/getposts');
            setPosts(result.data);
        } catch (err) {
            console.log(err);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="blogslist-container">
            <h2 className="blogslist-title">Latest Blogs</h2>
            <div className="blogslist-grid">
                {posts.map(post => (
                    <div key={post._id} className="blogslist-card">
                        <img src={`http://localhost:3001/Images/${post.file}`} alt={post.title} className="blogslist-image" />
                        <div className="blogslist-text">
                            <h3 className="blogslist-title-text">{post.title}</h3>

                            <div className="blogslist-meta">
                                <p className="blogslist-author">By {post.username || 'Unknown'}</p>
                                <p className="blogslist-date">{formatDate(post.createdAt)}</p>
                            </div>

                            {/* <p className="blogslist-description">{post.description}</p> */}
                            <Link to={`/post/${post._id}`}>
                                <button className="blogslist-more-button">Read More</button>
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BlogsList;
