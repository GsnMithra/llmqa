# Use Python 3.10 full version base image
FROM python:3.10

# Update and install necessary system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    libc-dev \
    libffi-dev \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

# Set working directory inside the container
WORKDIR /server

# Copy requirements.txt first to leverage Docker cache
COPY requirements.txt .

# Install Python dependencies from requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Install PyMuPDF explicitly
RUN pip install PyMuPDF

# Install other required packages
RUN pip install chromadb
RUN pip install langchain
RUN pip install fitz

# Copy the entire current directory contents into the container
COPY . .

# Expose port 3001 for the application
EXPOSE 3001

# Set environment variables required for the application
ENV AWS_ACCESS_KEY_ID=$AWS_ACCESS_KEY_ID
ENV AWS_SECRET_ACCESS_KEY=$AWS_SECRET_ACCESS_KEY
ENV OPENAI_API_KEY=$OPENAI_API_KEY
ENV S3_BUCKET_NAME=$S3_BUCKET_NAME
ENV AWS_REGION=$AWS_REGION

# Command to run the application
CMD ["python", "server.py"]