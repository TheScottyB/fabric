import * as pdfjs from 'pdfjs-dist';

export class PdfConversionService {
  constructor() {
    if (typeof window !== 'undefined') {
      console.log('PDF.js version:', pdfjs.version);
      const workerUrl = new URL(
        'pdfjs-dist/build/pdf.worker.min.js',
        import.meta.url
      );
      console.log('Worker URL:', workerUrl.href);
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl.href;
      console.log('Worker configuration complete');
    }
  }

  async convertToMarkdown(file: File): Promise<string> {
    try {
      console.log('Starting PDF conversion:', {
        fileName: file.name,
        fileSize: file.size
      });

      const buffer = await file.arrayBuffer();
      console.log('Buffer created:', buffer.byteLength);

      // Load the PDF file
      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(buffer),
        cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.4.120/cmaps/',
        cMapPacked: true,
      });
      
      console.log('Loading PDF document');
      const pdf = await loadingTask.promise;
      console.log('PDF document loaded:', { numPages: pdf.numPages });

      // Array to store all page text content
      let allPageContent: string[] = [];

      // Process each page
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        console.log(`Processing page ${pageNum} of ${pdf.numPages}`);
        
        // Get the page
        const page = await pdf.getPage(pageNum);
        
        // Extract text content
        const textContent = await page.getTextContent();
        
        // Extract and process text items
        const pageText = textContent.items
          .filter((item: any) => 'str' in item)
          .map((item: any) => item.str)
          .join(' ');
        
        allPageContent.push(`## Page ${pageNum}\n\n${pageText}`);
      }

      // Combine all pages into a single markdown document
      const markdown = allPageContent.join('\n\n');
      
      console.log('Converted to markdown:', {
        length: markdown.length,
        preview: markdown.substring(0, 100)
      });

      return markdown;
    } catch (error) {
      console.error('Error converting PDF to markdown:', error);
      throw new Error(`Failed to convert PDF: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Helper method to format text as markdown (can be extended for more complex formatting)
  private formatAsMarkdown(text: string): string {
    // Basic markdown formatting
    // This could be expanded to detect headers, lists, etc.
    return text
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n') // Replace excessive newlines
      .trim();
  }
}
