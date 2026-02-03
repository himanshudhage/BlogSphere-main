import React, { useState, useContext } from 'react';
import axios from 'axios';
import './CreatePostAI.css';
import { userContext } from '../App';
import { useNavigate } from 'react-router-dom';

const CreatePostAI = () => {
    const user = useContext(userContext);
    const navigate = useNavigate();
    const [topic, setTopic] = useState('');
    const [category, setCategory] = useState('technology');
    const [tone, setTone] = useState('professional');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [step, setStep] = useState(1); 

    axios.defaults.withCredentials = true;

    const handleGenerate = async (e) => {
        e.preventDefault();
        setError('');

        if (!topic.trim()) {
            setError('Please enter a topic for your blog post.');
            return;
        }

        if (!user || !user.email) {
            setError("Please login to create a post.");
            return;
        }

        setGenerating(true);
        setError('');

        try {
            const response = await axios.post('http://localhost:3001/generate-blog', {
                topic: topic.trim(),
                category: category,
                tone: tone
            });

            if (response.data && response.data.success && response.data.data) {
                setTitle(response.data.data.title);
                setDescription(response.data.data.description);
                setStep(2); // Move to review step
            } else {
                setError('Failed to generate content. Please try again.');
            }
        } catch (err) {
            console.error('AI generation error:', err);
            if (err.response && err.response.data) {
                const errorData = err.response.data;
                if (errorData.message) {
                    setError(errorData.message);
                } else if (errorData.error) {
                    setError(errorData.error);
                } else {
                    setError('Failed to generate blog content. Please try again.');
                }
            } else if (err.request) {
                setError('Network error. Please check your connection and try again.');
            } else {
                setError('Failed to generate blog content. Please check your connection and try again.');
            }
        } finally {
            setGenerating(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!user || !user.email) {
            setError("Please login to create a post.");
            return;
        }

        if (!title || !description || !file || !category) {
            setError("Please fill all fields and select an image.");
            return;
        }

        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('file', file);
        formData.append('email', user.email);
        formData.append('category', category.toLowerCase());

        try {
            const response = await axios.post('http://localhost:3001/create', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data === "Success" || 
                (response.data && response.data.message && response.data.message.includes("success"))) {
                navigate("/blogs");
            } else if (response.data && response.data.message) {
                setError(response.data.message);
            } else {
                setError("Something went wrong. Try again.");
            }
        } catch (err) {
            console.error('Create post error:', err);
            if (err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError('Failed to create post. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleRegenerate = () => {
        setStep(1);
        setTitle('');
        setDescription('');
        setFile(null);
    };

    return (
        <div className="ai-post-container">
            <div className="ai-post-form">
                {step === 1 ? (
                    <form onSubmit={handleGenerate} className="ai-generate-form">
                        <div className="ai-header">
                            <h2>✨ Create Blog with AI</h2>
                            <p>Let AI help you create engaging blog content</p>
                        </div>

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="topic">Blog Topic *</label>
                            <input
                                type="text"
                                id="topic"
                                placeholder="e.g., The Future of Artificial Intelligence"
                                value={topic}
                                onChange={e => setTopic(e.target.value)}
                                required
                                disabled={generating}
                            />
                            <small>Describe what you want to write about</small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="category">Category *</label>
                            <select
                                id="category"
                                value={category}
                                onChange={e => setCategory(e.target.value)}
                                required
                                disabled={generating}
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
                        </div>

                        <div className="form-group">
                            <label htmlFor="tone">Writing Tone</label>
                            <select
                                id="tone"
                                value={tone}
                                onChange={e => setTone(e.target.value)}
                                disabled={generating}
                            >
                                <option value="professional">Professional</option>
                                <option value="casual">Casual</option>
                                <option value="friendly">Friendly</option>
                                <option value="informative">Informative</option>
                                <option value="conversational">Conversational</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="generate-btn"
                            disabled={generating}
                        >
                            {generating ? (
                                <>
                                    <span className="spinner"></span>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <span>🤖</span>
                                    Generate Blog Content
                                </>
                            )}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleSubmit} className="ai-review-form">
                        <div className="ai-header">
                            <h2>Review & Edit Your Blog</h2>
                            <p>Review the AI-generated content and make any edits before publishing</p>
                            <button
                                type="button"
                                onClick={handleRegenerate}
                                className="regenerate-btn"
                                disabled={loading}
                            >
                                ↻ Regenerate
                            </button>
                        </div>

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="title">Title *</label>
                            <input
                                type="text"
                                id="title"
                                placeholder="Enter Title"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="description">Content *</label>
                            <textarea
                                id="description"
                                placeholder="Enter Description"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                rows="12"
                                required
                                disabled={loading}
                            ></textarea>
                        </div>

                        <div className="form-group">
                            <label htmlFor="category-final">Category *</label>
                            <select
                                id="category-final"
                                value={category}
                                onChange={e => setCategory(e.target.value)}
                                required
                                disabled={loading}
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
                        </div>

                        <div className="form-group">
                            <label htmlFor="file">Blog Image *</label>
                            <input
                                type="file"
                                id="file"
                                accept="image/*"
                                onChange={e => setFile(e.target.files[0])}
                                required
                                disabled={loading}
                            />
                            <small>Select an image to accompany your blog post</small>
                        </div>

                        <div className="form-actions">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="back-btn"
                                disabled={loading}
                            >
                                ← Back
                            </button>
                            <button
                                type="submit"
                                className="submit-btn"
                                disabled={loading}
                            >
                                {loading ? "Publishing..." : "📝 Publish Blog"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default CreatePostAI;

