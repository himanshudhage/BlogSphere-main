import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import './BlogsList.css';

const Category = () => {
    const { category } = useParams();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (category) {
            fetchPostsByCategory(category);
        }
    }, [category]);

    const fetchPostsByCategory = async (categoryName) => {
        setLoading(true);
        try {
            const result = await axios.get(`http://localhost:3001/getpostsbycategory/${categoryName}`);
            setPosts(result.data);
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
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

    const capitalizeFirst = (str) => {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1);
    };

    if (loading) {
        return (
            <div className="blogslist-container">
                <h2 className="blogslist-title">Loading...</h2>
            </div>
        );
    }

    return (
        <div className="blogslist-container">
            <h2 className="blogslist-title">
                {category ? `${capitalizeFirst(category)} Blogs` : 'Category Blogs'}
            </h2>
            {posts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                    <p style={{ fontSize: '1.2rem', color: '#666' }}>
                        No blogs found in this category yet.
                    </p>
                    <Link to="/create" style={{ 
                        display: 'inline-block', 
                        marginTop: '1rem',
                        padding: '0.75rem 1.5rem',
                        backgroundColor: '#00c6ff',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '8px',
                        fontWeight: '600'
                    }}>
                        Create First Blog
                    </Link>
                </div>
            ) : (
                <div className="blogslist-grid">
                    {posts.map(post => (
                        <div key={post._id} className="blogslist-card">
                            <img 
                                src={`http://localhost:3001/Images/${post.file}`} 
                                alt={post.title} 
                                className="blogslist-image" 
                            />
                            <div className="blogslist-text">
                                <h3 className="blogslist-title-text">{post.title}</h3>
                                <div className="blogslist-meta">
                                    <p className="blogslist-author">By {post.username || 'Unknown'}</p>
                                    <p className="blogslist-date">{formatDate(post.createdAt)}</p>
                                </div>
                                <Link to={`/post/${post._id}`}>
                                    <button className="blogslist-more-button">Read More</button>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Category;

