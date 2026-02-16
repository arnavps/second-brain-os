import * as pdfjsLib from 'pdfjs-dist';
import { createWorker } from 'tesseract.js';

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.js`;

export class TextExtractionService {
    /**
     * Extract text from a PDF buffer
     * @param pdfBuffer Buffer containing PDF data
     * @returns Extracted text content
     */
    public async extractTextFromPdf(pdfBuffer: Buffer): Promise<string> {
        try {
            // Create a Uint8Array from the buffer
            const uint8Array = new Uint8Array(pdfBuffer);

            // Load the PDF document
            const pdfDoc = await pdfjsLib.getDocument(uint8Array).promise;

            let fullText = '';

            // Loop through all pages and extract text
            for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
                const page = await pdfDoc.getPage(pageNum);
                const textContent = await page.getTextContent();

                // Concatenate text items
                const pageText = textContent.items
                    .map(item => ('str' in item ? item.str : ''))
                    .join(' ');

                fullText += pageText + '\n';
            }

            return fullText.trim();
        } catch (error) {
            console.error('Error extracting text from PDF:', error);
            throw new Error(`Failed to extract text from PDF: ${error}`);
        }
    }

    /**
     * Extract text from an image using OCR
     * @param imagePath Path to the image file
     * @returns Extracted text content
     */
    public async extractTextFromImage(imagePath: string): Promise<string> {
        try {
            // Create Tesseract worker
            const worker = await createWorker();

            // Perform OCR
            const { data: { text } } = await worker.recognize(imagePath);

            // Free up worker resources
            await worker.terminate();

            return text.trim();
        } catch (error) {
            console.error('Error extracting text from image:', error);
            throw new Error(`Failed to extract text from image: ${error}`);
        }
    }

    /**
     * Extract text from an image buffer using OCR
     * @param imageBuffer Buffer containing image data
     * @returns Extracted text content
     */
    public async extractTextFromImageBuffer(imageBuffer: Buffer): Promise<string> {
        try {
            // Create Tesseract worker
            const worker = await createWorker();

            // Perform OCR on buffer
            const { data: { text } } = await worker.recognize(imageBuffer);

            // Free up worker resources
            await worker.terminate();

            return text.trim();
        } catch (error) {
            console.error('Error extracting text from image buffer:', error);
            throw new Error(`Failed to extract text from image buffer: ${error}`);
        }
    }

    /**
     * Extract text content from HTML content
     * @param htmlContent String containing HTML
     * @returns Plain text extracted from HTML
     */
    public extractTextFromHtml(htmlContent: string): string {
        // Simple regex to extract text from HTML
        // In production, you might want to use a proper HTML parser like jsdom
        return htmlContent
            .replace(/<[^>]*>/g, ' ') // Remove HTML tags
            .replace(/\s+/g, ' ') // Replace multiple whitespaces with single space
            .trim();
    }

    /**
     * Extract text from various file types based on extension
     * @param fileBuffer Buffer containing file data
     * @param fileType File extension/type
     * @returns Extracted text content
     */
    public async extractTextFromFile(fileBuffer: Buffer, fileType: string): Promise<string> {
        switch (fileType.toLowerCase()) {
            case 'pdf':
                return this.extractTextFromPdf(fileBuffer);
            case 'jpg':
            case 'jpeg':
            case 'png':
            case 'gif':
            case 'bmp':
                return this.extractTextFromImageBuffer(fileBuffer);
            case 'html':
            case 'htm':
                return this.extractTextFromHtml(fileBuffer.toString('utf-8'));
            case 'txt':
            case 'md':
                return fileBuffer.toString('utf-8');
            default:
                // For unknown types, try to read as text
                return fileBuffer.toString('utf-8');
        }
    }
}

// Export a singleton instance
export const textExtractionService = new TextExtractionService();