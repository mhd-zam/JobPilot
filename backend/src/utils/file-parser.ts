
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');
import mammoth from 'mammoth';

export async function parseFile(buffer: Buffer, mimeType: string): Promise<string> {
    try {
        if (mimeType === 'application/pdf') {
            const data = await pdf(buffer);
            return data.text;
        } else if (
            mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
            mimeType === 'application/msword'
        ) {
            // Mammoth works best with .docx. For .doc (application/msword), it might not work well without external tools,
            // but we'll try it or assume docx for now as standard modern format.
            const result = await mammoth.extractRawText({ buffer });
            return result.value;
        }
        throw new Error(`Unsupported file type: ${mimeType}`);
    } catch (error) {
        console.error("File Parsing Error:", error);
        throw new Error("Failed to extract text from file");
    }
}
