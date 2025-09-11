#!/bin/sh

if [ "$STAGE" == "prod" ]; then
    echo "Running in production mode"
    npm run start-prod
else
    echo "Running in development mode"
    npm run start 
fi

