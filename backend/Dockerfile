FROM python:3.12-slim-bullseye

# Update package lists and install dependencies
RUN apt-get update && \
    apt-get install -y --no-install-recommends ca-certificates curl && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY Pipfile ./
ENV PYTHONPATH="${PYTHONPATH}:/app/src"
 
RUN echo $PYTHONPATH
RUN pip install pipenv --no-cache-dir --proxy ${http_proxy}
# Configure pipenv to use proxy and install packages
# Install packages with explicit trusted host configuration
RUN pipenv install --skip-lock --verbose --extra-pip-args="--trusted-host=pypi.org --trusted-host=pypi.python.org --trusted-host=files.pythonhosted.org"

COPY . .

CMD ["pipenv", "run", "uvicorn", "src.server:app", "--host", "0.0.0.0", "--port", "80"]


