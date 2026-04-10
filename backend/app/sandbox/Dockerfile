FROM python:3.12-slim

# No pip cache, no extra packages — keep the image lean
RUN pip install --no-cache-dir pip --upgrade

# Create a non-root user for running user code
RUN useradd -m -u 1000 sandbox
USER sandbox

WORKDIR /home/sandbox

# Default command is overridden per-container by the runner service
CMD ["python"]
