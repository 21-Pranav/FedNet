FROM python:3.10-slim

WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app code
COPY . .

# Expose Flask default port
EXPOSE 5000

# Set environment variables and run Flask
ENV FLASK_APP=app_flask.py
ENV FLASK_RUN_HOST=0.0.0.0
CMD ["flask", "run"]
