# Real-Time Task Queue System with Rate Limiting

A distributed task queue system built with Node.js and Express.js using functional programming pattern.

## Features

- **Functional Programming** - No constructor classes, pure functions
- **Task Management** - Submit, monitor, and cancel tasks
- **Priority Queue** - High, medium, and low priority processing
- **Rate Limiting** - Per-task type rate limiting
- **Concurrent Processing** - Up to 5 tasks processed simultaneously
- **Retry Logic** - Automatic retry for failed tasks (max 3 attempts)
- **Real-time Monitoring** - Health checks and metrics endpoint
- **Docker Support** - Containerized deployment

## Quick Start

```bash
# Using Docker
docker-compose up -d

# Local Development
npm install
npm run dev



# API DOCS

GET http://localhost:3000/api/health

{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2023-10-01T12:00:00.000Z",
    "uptime": 5.123,
    "memory": {
      "rss": 12345678,
      "heapTotal": 8765432,
      "heapUsed": 5432109,
      "external": 1234567
    },
    "queue": {
      "high": 0,
      "medium": 0,
      "low": 0,
      "processing": 0,
      "total": 0
    },
    "processing": {
      "isProcessing": true,
      "concurrentTasks": 0,
      "maxConcurrent": 5
    }
  }
}


POST http://localhost:3000/api/tasks (submit task)

# body 

{
  "type": "email",
  "priority": "high",
  "payload": {
    "to": "user@example.com",
    "subject": "Welcome to Our Service",
    "body": "Thank you for joining our platform!",
    "from": "noreply@company.com",
    "template": "welcome"
  }
}

# response

{
    "success": true,
    "data": {
        "id": "task_1_1761559295054",
        "status": "pending",
        "type": "email",
        "priority": "high",
        "createdAt": "2025-10-27T10:01:35.054Z"
    }
}

POST http://localhost:3000/api/tasks
# body 

{
  "type": "sms",
  "priority": "medium",
  "payload": {
    "to": "+1234567890",
    "message": "Your verification code is 123456. Valid for 10 minutes.",
    "provider": "twilio"
  }
}

# response

{
  "success": true,
  "data": {
    "id": "task_2_1696150500000",
    "status": "pending",
    "type": "sms",
    "priority": "medium",
    "createdAt": "2023-10-01T12:01:00.000Z"
  }
}


POST http://localhost:3000/api/tasks

# body 

{
  "type": "webhook",
  "priority": "low",
  "payload": {
    "url": "https://webhook.site/test",
    "method": "POST",
    "headers": {
      "Content-Type": "application/json",
      "Authorization": "Bearer your-token-here"
    },
    "body": {
      "event": "user.registered",
      "userId": "12345",
      "timestamp": "2023-10-01T12:00:00Z",
      "data": {
        "email": "user@example.com",
        "name": "John Doe"
      }
    },
    "timeout": 5000
  }
}

# response
{
    "success": true,
    "data": {
        "id": "task_3_1761559465752",
        "status": "pending",
        "type": "webhook",
        "priority": "low",
        "createdAt": "2025-10-27T10:04:25.752Z"
    }
}


GET http://localhost:3000/api/tasks/task_1_1761559295054

# response

{
    "success": true,
    "data": {
        "id": "task_1_1761559295054",
        "type": "email",
        "payload": {
            "to": "user@example.com",
            "subject": "Welcome to Our Service",
            "body": "Thank you for joining our platform!",
            "from": "noreply@company.com",
            "template": "welcome"
        },
        "priority": "high",
        "status": "completed",
        "attempts": 1,
        "maxAttempts": 3,
        "createdAt": "2025-10-27T10:01:35.054Z",
        "updatedAt": "2025-10-27T10:01:37.913Z",
        "startedAt": "2025-10-27T10:01:35.080Z",
        "completedAt": "2025-10-27T10:01:37.913Z",
        "error": null
    }
}


GET http://localhost:3000/api/tasks?page=1&limit=2

# response

{
    "success": true,
    "data": [
        {
            "id": "task_2_1761559397057",
            "type": "sms",
            "payload": {
                "to": "+1234567890",
                "message": "Your verification code is 123456. Valid for 10 minutes.",
                "provider": "twilio"
            },
            "priority": "medium",
            "status": "completed",
            "attempts": 1,
            "maxAttempts": 3,
            "createdAt": "2025-10-27T10:03:17.057Z",
            "updatedAt": "2025-10-27T10:03:18.479Z",
            "startedAt": "2025-10-27T10:03:17.141Z",
            "completedAt": "2025-10-27T10:03:18.479Z",
            "error": null
        }
    ],
    "pagination": {
        "page": 2,
        "limit": 1,
        "total": 3,
        "totalPages": 3
    }
}


GET http://localhost:3000/api/tasks?status=completed&type=email&page=1&limit=5

# response

{
    "success": true,
    "data": [
        {
            "id": "task_1_1761559295054",
            "type": "email",
            "payload": {
                "to": "user@example.com",
                "subject": "Welcome to Our Service",
                "body": "Thank you for joining our platform!",
                "from": "noreply@company.com",
                "template": "welcome"
            },
            "priority": "high",
            "status": "completed",
            "attempts": 1,
            "maxAttempts": 3,
            "createdAt": "2025-10-27T10:01:35.054Z",
            "updatedAt": "2025-10-27T10:01:37.913Z",
            "startedAt": "2025-10-27T10:01:35.080Z",
            "completedAt": "2025-10-27T10:01:37.913Z",
            "error": null
        }
    ],
    "pagination": {
        "page": 1,
        "limit": 5,
        "total": 1,
        "totalPages": 1
    }
}


GET http://localhost:3000/api/tasks?priority=high&page=1&limit=10

# response

{
    "success": true,
    "data": [
        {
            "id": "task_1_1761559295054",
            "type": "email",
            "payload": {
                "to": "user@example.com",
                "subject": "Welcome to Our Service",
                "body": "Thank you for joining our platform!",
                "from": "noreply@company.com",
                "template": "welcome"
            },
            "priority": "high",
            "status": "completed",
            "attempts": 1,
            "maxAttempts": 3,
            "createdAt": "2025-10-27T10:01:35.054Z",
            "updatedAt": "2025-10-27T10:01:37.913Z",
            "startedAt": "2025-10-27T10:01:35.080Z",
            "completedAt": "2025-10-27T10:01:37.913Z",
            "error": null
        }
    ],
    "pagination": {
        "page": 1,
        "limit": 10,
        "total": 1,
        "totalPages": 1
    }
}


DELETE http://localhost:3000/api/tasks/task_3_1761559465752

# response

{
    "success": true,
    "data": {
        "id": "task_3_1761559465752",
        "status": "completed",
        "message": "Task cancelled successfully"
    }
}


GET http://localhost:3000/api/metrics

# response

{
    "success": true,
    "data": {
        "processed": 3,
        "byStatus": {
            "pending": 0,
            "processing": 0,
            "completed": 3,
            "failed": 0,
            "cancelled": 0
        },
        "byType": {
            "email": 1,
            "sms": 1,
            "webhook": 1
        },
        "avgProcessingTime": {
            "email": 2833,
            "sms": 1338,
            "webhook": 3231
        },
        "processingTimes": {
            "email": [
                2833
            ],
            "sms": [
                1338
            ],
            "webhook": [
                3231
            ]
        },
        "queueSize": {
            "high": 0,
            "medium": 0,
            "low": 0,
            "processing": 0,
            "total": 3
        },
        "rateLimit": {
            "email": {
                "limit": 10,
                "remaining": 9,
                "resetIn": 0,
                "current": 1,
                "resetTime": "2025-10-27T10:02:35.080Z"
            },
            "sms": {
                "limit": 20,
                "remaining": 19,
                "resetIn": 0,
                "current": 1,
                "resetTime": "2025-10-27T10:04:17.141Z"
            },
            "webhook": {
                "limit": 15,
                "remaining": 14,
                "resetIn": 0,
                "current": 1,
                "resetTime": "2025-10-27T10:05:25.755Z"
            }
        },
        "processing": {
            "isProcessing": true,
            "concurrentTasks": 0,
            "maxConcurrent": 5
        }
    }
}


# Root End Point
http://localhost:3000/

# response

{
    "message": "Task Queue System API",
    "version": "1.0.0",
    "timestamp": "2025-10-27T10:17:14.429Z",
    "endpoints": {
        "tasks": "/api/tasks",
        "health": "/api/health",
        "metrics": "/api/metrics"
    }
}