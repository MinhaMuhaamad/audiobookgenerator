#!/usr/bin/env python3
"""
Professional Audiobook Generator
Converts PDF books to high-quality audiobooks using OpenAI's TTS API

Requirements:
- Python 3.9+
- PyMuPDF (fitz)
- pydub
- requests
- openai

Usage:
1. Set your OpenAI API key in the script
2. Place your PDF file in the same directory
3. Run: python audiobook_generator.py
"""

import os
import re
import sys
import time
import logging
from pathlib import Path
from typing import List, Optional
import fitz  # PyMuPDF
import requests
from pydub import AudioSegment
from openai import OpenAI

# Configuration - UPDATE THESE VALUES
OPENAI_API_KEY = "your-openai-api-key-here"  # Replace with your actual API key
VOICE_MODEL = "alloy"  # Options: alloy, echo, fable, onyx, nova, shimmer
SPEECH_SPEED = 1.0  # Range: 0.25 to 4.0
MAX_CHUNK_SIZE = 2000  # Maximum characters per TTS request
PDF_FILENAME = "book.pdf"  # Name of your PDF file

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('audiobook_generator.log'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

class AudiobookGenerator:
    def __init__(self, api_key: str, voice: str = "alloy", speed: float = 1.0):
        """Initialize the audiobook generator with OpenAI client."""
        self.client = OpenAI(api_key=api_key)
        self.voice = voice
        self.speed = speed
        self.output_dir = Path("audiobook_output")
        self.output_dir.mkdir(exist_ok=True)
        
    def extract_text_from_pdf(self, pdf_path: str) -> str:
        """Extract and clean text from PDF file."""
        logger.info(f"Extracting text from {pdf_path}")
        
        try:
            doc = fitz.open(pdf_path)
            full_text = ""
            
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                text = page.get_text()
                full_text += text + "\n"
                
                # Progress logging
                if (page_num + 1) % 10 == 0:
                    logger.info(f"Processed {page_num + 1}/{len(doc)} pages")
            
            doc.close()
            
            # Clean the extracted text
            cleaned_text = self.clean_text(full_text)
            
            # Save extracted text
            text_file = self.output_dir / "book.txt"
            with open(text_file, 'w', encoding='utf-8') as f:
                f.write(cleaned_text)
            
            logger.info(f"Text extracted and saved to {text_file}")
            logger.info(f"Total characters: {len(cleaned_text)}")
            
            return cleaned_text
            
        except Exception as e:
            logger.error(f"Error extracting text from PDF: {e}")
            raise
    
    def clean_text(self, text: str) -> str:
        """Clean and normalize extracted text."""
        logger.info("Cleaning extracted text")
        
        # Remove excessive whitespace
        text = re.sub(r'\n\s*\n', '\n\n', text)
        
        # Remove page numbers (simple pattern)
        text = re.sub(r'\n\s*\d+\s*\n', '\n', text)
        
        # Remove headers/footers (lines with very few words)
        lines = text.split('\n')
        cleaned_lines = []
        
        for line in lines:
            line = line.strip()
            if len(line) > 10 and len(line.split()) > 2:  # Keep substantial lines
                cleaned_lines.append(line)
        
        # Join lines and normalize spacing
        cleaned_text = '\n'.join(cleaned_lines)
        cleaned_text = re.sub(r'\s+', ' ', cleaned_text)
        cleaned_text = re.sub(r'\n\s*\n', '\n\n', cleaned_text)
        
        return cleaned_text.strip()
    
    def split_text_into_chunks(self, text: str, max_size: int = MAX_CHUNK_SIZE) -> List[str]:
        """Split text into chunks without breaking sentences."""
        logger.info(f"Splitting text into chunks (max {max_size} characters)")
        
        # Split by paragraphs first
        paragraphs = text.split('\n\n')
        chunks = []
        current_chunk = ""
        
        for paragraph in paragraphs:
            # If paragraph is too long, split by sentences
            if len(paragraph) > max_size:
                sentences = re.split(r'(?<=[.!?])\s+', paragraph)
                
                for sentence in sentences:
                    if len(current_chunk) + len(sentence) + 1 <= max_size:
                        current_chunk += sentence + " "
                    else:
                        if current_chunk.strip():
                            chunks.append(current_chunk.strip())
                        current_chunk = sentence + " "
            else:
                # Check if adding this paragraph exceeds limit
                if len(current_chunk) + len(paragraph) + 2 <= max_size:
                    current_chunk += paragraph + "\n\n"
                else:
                    if current_chunk.strip():
                        chunks.append(current_chunk.strip())
                    current_chunk = paragraph + "\n\n"
        
        # Add the last chunk
        if current_chunk.strip():
            chunks.append(current_chunk.strip())
        
        logger.info(f"Text split into {len(chunks)} chunks")
        return chunks
    
    def text_to_speech(self, text: str, output_file: str, retries: int = 3) -> bool:
        """Convert text to speech using OpenAI TTS API."""
        for attempt in range(retries):
            try:
                response = self.client.audio.speech.create(
                    model="tts-1",
                    voice=self.voice,
                    input=text,
                    speed=self.speed
                )
                
                with open(output_file, 'wb') as f:
                    f.write(response.content)
                
                return True
                
            except Exception as e:
                logger.warning(f"TTS attempt {attempt + 1} failed: {e}")
                if attempt < retries - 1:
                    time.sleep(2 ** attempt)  # Exponential backoff
                else:
                    logger.error(f"Failed to convert text to speech after {retries} attempts")
                    return False
        
        return False
    
    def convert_chunks_to_audio(self, chunks: List[str]) -> List[str]:
        """Convert all text chunks to audio files."""
        logger.info(f"Converting {len(chunks)} chunks to audio")
        
        audio_files = []
        
        for i, chunk in enumerate(chunks):
            output_file = self.output_dir / f"part_{i:03d}.mp3"
            
            logger.info(f"Processing chunk {i + 1}/{len(chunks)}")
            
            if self.text_to_speech(chunk, str(output_file)):
                audio_files.append(str(output_file))
                logger.info(f"✓ Chunk {i + 1} converted successfully")
            else:
                logger.error(f"✗ Failed to convert chunk {i + 1}")
                # Continue with other chunks rather than failing completely
        
        logger.info(f"Successfully converted {len(audio_files)}/{len(chunks)} chunks")
        return audio_files
    
    def merge_audio_files(self, audio_files: List[str], output_file: str) -> bool:
        """Merge multiple audio files into a single audiobook."""
        logger.info(f"Merging {len(audio_files)} audio files into {output_file}")
        
        try:
            combined = AudioSegment.empty()
            
            for i, audio_file in enumerate(audio_files):
                logger.info(f"Adding file {i + 1}/{len(audio_files)}: {audio_file}")
                
                audio = AudioSegment.from_mp3(audio_file)
                combined += audio
                
                # Add a small pause between chunks (0.5 seconds)
                combined += AudioSegment.silent(duration=500)
            
            # Export the final audiobook
            combined.export(output_file, format="mp3", bitrate="128k")
            
            # Calculate duration
            duration_seconds = len(combined) / 1000
            duration_minutes = duration_seconds / 60
            
            logger.info(f"✓ Audiobook created successfully!")
            logger.info(f"Duration: {duration_minutes:.1f} minutes ({duration_seconds:.0f} seconds)")
            logger.info(f"File size: {os.path.getsize(output_file) / (1024*1024):.1f} MB")
            
            return True
            
        except Exception as e:
            logger.error(f"Error merging audio files: {e}")
            return False
    
    def cleanup_temp_files(self, audio_files: List[str]):
        """Remove temporary audio chunk files."""
        logger.info("Cleaning up temporary files")
        
        for audio_file in audio_files:
            try:
                os.remove(audio_file)
            except Exception as e:
                logger.warning(f"Could not remove {audio_file}: {e}")
    
    def generate_audiobook(self, pdf_path: str, cleanup: bool = True) -> bool:
        """Main method to generate audiobook from PDF."""
        logger.info("=== Starting Audiobook Generation ===")
        
        try:
            # Step 1: Extract text from PDF
            text = self.extract_text_from_pdf(pdf_path)
            
            if not text.strip():
                logger.error("No text extracted from PDF")
                return False
            
            # Step 2: Split text into chunks
            chunks = self.split_text_into_chunks(text)
            
            # Step 3: Convert chunks to audio
            audio_files = self.convert_chunks_to_audio(chunks)
            
            if not audio_files:
                logger.error("No audio files were generated")
                return False
            
            # Step 4: Merge audio files
            output_file = "audiobook.mp3"
            success = self.merge_audio_files(audio_files, output_file)
            
            # Step 5: Cleanup temporary files
            if cleanup:
                self.cleanup_temp_files(audio_files)
            
            if success:
                logger.info("=== Audiobook Generation Complete ===")
                logger.info(f"Your audiobook is ready: {output_file}")
                return True
            else:
                logger.error("=== Audiobook Generation Failed ===")
                return False
                
        except Exception as e:
            logger.error(f"Unexpected error during audiobook generation: {e}")
            return False

def main():
    """Main function to run the audiobook generator."""
    print("🎧 Professional Audiobook Generator")
    print("=" * 50)
    
    # Validate configuration
    if OPENAI_API_KEY == "your-openai-api-key-here":
        print("❌ Please set your OpenAI API key in the script")
        print("   Edit the OPENAI_API_KEY variable at the top of this file")
        return
    
    if not os.path.exists(PDF_FILENAME):
        print(f"❌ PDF file not found: {PDF_FILENAME}")
        print(f"   Please place your PDF file in the current directory")
        print(f"   Or update the PDF_FILENAME variable in the script")
        return
    
    # Initialize generator
    generator = AudiobookGenerator(
        api_key=OPENAI_API_KEY,
        voice=VOICE_MODEL,
        speed=SPEECH_SPEED
    )
    
    # Generate audiobook
    success = generator.generate_audiobook(PDF_FILENAME)
    
    if success:
        print("\n🎉 Success! Your audiobook has been generated.")
        print("📁 Files created:")
        print("   - audiobook.mp3 (your final audiobook)")
        print("   - audiobook_output/book.txt (extracted text)")
        print("   - audiobook_generator.log (conversion log)")
    else:
        print("\n❌ Audiobook generation failed. Check the log for details.")

if __name__ == "__main__":
    main()
