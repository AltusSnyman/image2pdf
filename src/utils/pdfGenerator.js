import { jsPDF } from 'jspdf';

/**
 * Generates a PDF from an array of image files.
 * Each page in the PDF will match the dimensions of the corresponding image.
 * @param {File[]} images - Array of PNG image files
 * @returns {Promise<void>}
 */
export const generatePDF = async (images) => {
    if (!images || images.length === 0) {
        throw new Error('No images provided');
    }

    // Helper to load image and get dimensions
    const loadImage = (file) => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.src = URL.createObjectURL(file);
            img.onload = () => {
                resolve({
                    img,
                    width: img.width,
                    height: img.height,
                    format: file.type === 'image/jpeg' ? 'JPEG' : 'PNG'
                });
            };
            img.onerror = reject;
        });
    };

    try {
        // Load the first image to initialize the document
        const firstImage = await loadImage(images[0]);

        // Initialize PDF with the dimensions of the first image
        // Unit 'px' ensures 1:1 mapping with image pixels
        const doc = new jsPDF({
            orientation: firstImage.width > firstImage.height ? 'landscape' : 'portrait',
            unit: 'px',
            format: [firstImage.width, firstImage.height]
        });

        // Add first image
        doc.addImage(firstImage.img, firstImage.format, 0, 0, firstImage.width, firstImage.height);

        // Process remaining images
        for (let i = 1; i < images.length; i++) {
            const imageInfo = await loadImage(images[i]);

            // Add a new page with the specific dimensions of this image
            doc.addPage([imageInfo.width, imageInfo.height], imageInfo.width > imageInfo.height ? 'landscape' : 'portrait');

            // Add the image filling the entire page
            doc.addImage(imageInfo.img, imageInfo.format, 0, 0, imageInfo.width, imageInfo.height);
        }

        // Generate PDF as Blob
        const pdfBlob = doc.output('blob');
        const pdfUrl = URL.createObjectURL(pdfBlob);

        // Create temporary link and trigger download
        const link = document.createElement('a');
        link.href = pdfUrl;
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        link.download = `combined-images-${timestamp}.pdf`;
        document.body.appendChild(link);
        link.click();

        // Cleanup
        document.body.removeChild(link);
        URL.revokeObjectURL(pdfUrl);
    } catch (error) {
        console.error('Error generating PDF:', error);
        throw new Error('Failed to generate PDF. Please try again.');
    }
};
