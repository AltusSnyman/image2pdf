import { useState, useRef } from 'react';
import '../styles/components.css';
import { generatePDF } from '../utils/pdfGenerator';

const ImageUploader = ({ totalImages, onBack }) => {
    // Initialize array with nulls
    const [images, setImages] = useState(Array(totalImages).fill(null));
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState('');
    const fileInputRefs = useRef([]);

    const handleFileSelect = (index, e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.type !== 'image/png' && file.type !== 'image/jpeg') {
            setError(`File "${file.name}" is not a PNG or JPG image. Please upload PNG or JPG files only.`);
            return;
        }

        if (file.size > 10 * 1024 * 1024) { // 10MB
            setError(`File "${file.name}" is too large. Max size is 10MB.`);
            return;
        }

        setError('');

        // Create preview URL
        const reader = new FileReader();
        reader.onload = (event) => {
            const newImages = [...images];
            newImages[index] = {
                file,
                preview: event.target.result,
                name: file.name
            };
            setImages(newImages);
        };
        reader.readAsDataURL(file);
    };

    const handleRemove = (index, e) => {
        e.stopPropagation(); // Prevent triggering click on slot
        const newImages = [...images];
        newImages[index] = null;
        setImages(newImages);

        // Reset file input value so same file can be selected again if needed
        if (fileInputRefs.current[index]) {
            fileInputRefs.current[index].value = '';
        }
    };

    const handleSlotClick = (index) => {
        if (fileInputRefs.current[index]) {
            fileInputRefs.current[index].click();
        }
    };

    const handleGenerate = async () => {
        try {
            setIsGenerating(true);
            setError('');

            const filledImages = images.map(img => img ? img.file : null);
            if (filledImages.some(img => img === null)) {
                throw new Error('Please upload all images before generating PDF.');
            }

            await generatePDF(filledImages);

            // Success feedback could be improved, but download is the main feedback
            // Maybe show a success message or just reset?
            // For now, let's keep it simple.
        } catch (err) {
            setError(err.message || 'Failed to generate PDF');
        } finally {
            setIsGenerating(false);
        }
    };

    const uploadedCount = images.filter(img => img !== null).length;
    const isComplete = uploadedCount === totalImages;

    return (
        <div className="container">
            <div className="card">
                <div className="header">
                    <h1>Upload Your Images</h1>
                    <p>Uploading {uploadedCount} of {totalImages} images</p>
                </div>

                {error && (
                    <div className="error-msg" style={{ marginBottom: '1rem', textAlign: 'center' }}>
                        {error}
                    </div>
                )}

                <div className="image-grid">
                    {images.map((img, index) => (
                        <div
                            key={index}
                            className={`image-slot ${img ? 'filled' : ''}`}
                            onClick={() => !img && handleSlotClick(index)}
                            title={img ? img.name : "Click to upload"}
                        >
                            <input
                                type="file"
                                accept="image/png, image/jpeg"
                                onChange={(e) => handleFileSelect(index, e)}
                                style={{ display: 'none' }}
                                ref={el => fileInputRefs.current[index] = el}
                            />

                            <div className="image-number">{index + 1}</div>

                            {img ? (
                                <>
                                    <img src={img.preview} alt={`Upload ${index + 1}`} className="image-preview" />
                                    <button
                                        className="remove-btn"
                                        onClick={(e) => handleRemove(index, e)}
                                        title="Remove image"
                                    >
                                        ×
                                    </button>
                                </>
                            ) : (
                                <div style={{ color: '#ccc', fontSize: '2rem' }}>+</div>
                            )}
                        </div>
                    ))}
                </div>

                <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                    <button
                        className="btn btn-secondary"
                        onClick={onBack}
                        disabled={isGenerating}
                    >
                        Back
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={handleGenerate}
                        disabled={!isComplete || isGenerating}
                    >
                        {isGenerating ? 'Generating...' : 'Generate PDF'}
                    </button>
                </div>
            </div>

            {isGenerating && (
                <div className="loading-overlay">
                    <div className="spinner"></div>
                    <p>Generating your PDF...</p>
                </div>
            )}
        </div>
    );
};

export default ImageUploader;
