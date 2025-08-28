# 🎧 Professional Audiobook Generator

Convert any PDF book into a high-quality audiobook using advanced text-to-speech technology.

## Features

- **PDF Text Extraction**: Automatically extracts and cleans text from PDF files
- **Smart Text Processing**: Intelligently chunks text without breaking sentences
- **High-Quality TTS**: Uses OpenAI's advanced text-to-speech models
- **Multiple Voices**: Choose from 6 different voice options
- **Customizable Speed**: Adjust speech speed from 0.25x to 4.0x
- **Professional Output**: Generates broadcast-quality MP3 audiobooks
- **Progress Tracking**: Real-time conversion progress with detailed logging
- **Error Handling**: Robust error handling with automatic retries

## Quick Start

### 1. Frontend Interface

The web interface provides an intuitive way to convert your PDFs:

1. **Upload**: Drag and drop your PDF file
2. **Configure**: Set your API key and voice preferences
3. **Convert**: Click "Convert to Audiobook" and wait for processing
4. **Download**: Get your finished audiobook file

### 2. Python Script (Advanced Users)

For batch processing or automation, use the Python script directly.

## Installation & Setup

### Prerequisites

- Python 3.9 or higher
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Step-by-Step Installation

#### Option 1: Using the Web Interface

1. **Clone or download this project**
2. **Install dependencies**:
   \`\`\`bash
   npm install
   \`\`\`
3. **Start the development server**:
   \`\`\`bash
   npm run dev
   \`\`\`
4. **Open your browser** to `http://localhost:3000`
5. **Upload your PDF** and enter your OpenAI API key
6. **Convert and download** your audiobook

#### Option 2: Using the Python Script

1. **Install Python dependencies**:
   \`\`\`bash
   pip install -r requirements.txt
   \`\`\`

2. **Configure the script**:
   - Open `scripts/audiobook_generator.py`
   - Replace `"your-openai-api-key-here"` with your actual OpenAI API key
   - Optionally adjust voice model and speed settings

3. **Add your PDF**:
   - Place your PDF file in the project directory
   - Name it `book.pdf` or update the `PDF_FILENAME` variable

4. **Run the generator**:
   \`\`\`bash
   python scripts/audiobook_generator.py
   \`\`\`

## Configuration Options

### Voice Models
- **alloy**: Neutral, balanced voice
- **echo**: Clear male voice
- **fable**: British male accent
- **onyx**: Deep, rich male voice
- **nova**: Warm female voice
- **shimmer**: Soft, gentle female voice

### Speed Settings
- **0.25x - 0.75x**: Slow, good for learning
- **1.0x**: Normal speaking pace
- **1.25x - 2.0x**: Faster, good for familiar content
- **2.0x - 4.0x**: Very fast, for experienced listeners

## Output Files

After conversion, you'll get:
- `audiobook.mp3` - Your final audiobook
- `audiobook_output/book.txt` - Extracted and cleaned text
- `audiobook_generator.log` - Detailed conversion log

## Troubleshooting

### Common Issues

**"No text extracted from PDF"**
- Ensure your PDF contains selectable text (not just images)
- Try a different PDF file to test

**"API key invalid"**
- Verify your OpenAI API key is correct
- Check that your account has sufficient credits

**"Conversion failed"**
- Check your internet connection
- Verify the PDF file isn't corrupted
- Review the log file for specific error details

### Performance Tips

- **Large books**: May take 30-60 minutes for full-length novels
- **API limits**: OpenAI has rate limits; the script includes automatic retries
- **File size**: Expect ~1MB per hour of audio content

## Cost Estimation

OpenAI TTS pricing (as of 2024):
- **$15 per 1 million characters**
- **Average book**: 300-500 pages ≈ $3-8 per audiobook
- **Short book**: 100-200 pages ≈ $1-3 per audiobook

## Support

If you encounter issues:
1. Check the `audiobook_generator.log` file for detailed error information
2. Ensure all dependencies are properly installed
3. Verify your OpenAI API key has sufficient credits
4. Try with a smaller PDF file first to test your setup

## License

This project is open source and available under the MIT License.
