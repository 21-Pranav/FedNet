FROM python:3.10

WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app code
COPY . .

# Expose your socket server port
EXPOSE 5001

# Start the socket server
CMD ["python", "app_socket.py"]
