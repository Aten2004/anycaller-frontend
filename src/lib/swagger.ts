/**
 * Swagger/OpenAPI Configuration
 * Generates OpenAPI 3.0 specification for AnyCaller API
 */

import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'AnyCaller API Documentation',
      version: '1.0.0',
      description: `
# AnyCaller API

Welcome to the AnyCaller API documentation. This API allows you to manage AI-powered voice agents, handle calls, track conversations, and manage user subscriptions.

## Authentication

Most endpoints require JWT authentication via HTTP-only cookies. Include the \`auth-token\` cookie in your requests.

### Cookie-based Authentication
- The API uses JWT tokens stored in HTTP-only cookies
- Token cookie name: \`auth-token\`
- Token is automatically included in requests when using the same domain

## Base URL
- Development: \`http://localhost:3000/api\`
- Production: \`https://your-domain.com/api\`

## Rate Limiting
- API requests are subject to rate limiting
- Default: 100 requests per minute per IP

## Error Responses

All errors follow this format:
\`\`\`json
{
  "error": "Error message here"
}
\`\`\`

Common HTTP status codes:
- \`200\` - Success
- \`201\` - Created
- \`400\` - Bad Request
- \`401\` - Unauthorized
- \`403\` - Forbidden
- \`404\` - Not Found
- \`500\` - Internal Server Error
- \`503\` - Service Unavailable
      `,
      contact: {
        name: 'AnyCaller Support',
        email: 'support@anycaller.com',
      },
      license: {
        name: 'Proprietary',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Development server',
      },
      {
        url: 'https://anycaller.com/api',
        description: 'Production server',
      },
    ],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and session management',
      },
      {
        name: 'Dashboard',
        description: 'Dashboard statistics and analytics',
      },
      {
        name: 'Agents',
        description: 'AI agent configuration management',
      },
      {
        name: 'Call Logs',
        description: 'Conversation logs and call history',
      },
      {
        name: 'Profile',
        description: 'User profile management',
      },
      {
        name: 'Payment',
        description: 'Stripe payment and subscription management',
      },
      {
        name: 'Integrations',
        description: 'Third-party integrations',
      },
      {
        name: 'Routes',
        description: 'Call routing configuration',
      },
      {
        name: 'Admin',
        description: 'Administrative functions',
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'auth-token',
          description: 'JWT token stored in HTTP-only cookie',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message',
            },
          },
          required: ['error'],
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'User ID',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
            },
            name: {
              type: 'string',
              description: 'User full name',
            },
            role: {
              type: 'string',
              enum: ['user', 'admin'],
              description: 'User role',
            },
            avatarUrl: {
              type: 'string',
              nullable: true,
              description: 'User avatar URL',
            },
            callCredits: {
              type: 'number',
              description: 'Available call credits',
            },
          },
        },
        AgentConfig: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Agent configuration ID',
            },
            name: {
              type: 'string',
              description: 'Agent name',
            },
            description: {
              type: 'string',
              nullable: true,
              description: 'Agent description',
            },
            type: {
              type: 'string',
              enum: ['inbound', 'outbound'],
              description: 'Call direction type',
            },
            isActive: {
              type: 'boolean',
              description: 'Whether agent is active',
            },
            model: {
              type: 'string',
              description: 'AI model name',
              example: 'gpt-4',
            },
            prompt: {
              type: 'string',
              description: 'System prompt for the agent',
            },
            temperature: {
              type: 'number',
              format: 'float',
              minimum: 0,
              maximum: 1,
              description: 'Response randomness (0-1)',
            },
            voice: {
              type: 'string',
              description: 'Voice ID',
              example: 'alloy',
            },
            greeting: {
              type: 'string',
              nullable: true,
              description: 'Initial greeting message',
            },
            language: {
              type: 'string',
              description: 'Language code',
              example: 'th',
            },
            maxDuration: {
              type: 'number',
              nullable: true,
              description: 'Maximum call duration in seconds',
            },
            tools: {
              type: 'object',
              description: 'Enabled tools/features',
            },
            dataCollection: {
              type: 'object',
              description: 'Data collection settings',
            },
            userId: {
              type: 'string',
              description: 'Owner user ID',
            },
            phoneNumberId: {
              type: 'string',
              nullable: true,
              description: 'Associated phone number ID',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
          required: ['name', 'prompt'],
        },
        ConversationLog: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Log ID',
            },
            callId: {
              type: 'string',
              description: 'Unique call identifier',
            },
            configId: {
              type: 'string',
              description: 'Agent config ID',
            },
            configName: {
              type: 'string',
              description: 'Agent name',
            },
            startTime: {
              type: 'string',
              format: 'date-time',
              description: 'Call start time',
            },
            endTime: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'Call end time',
            },
            duration: {
              type: 'number',
              nullable: true,
              description: 'Call duration in seconds',
            },
            messages: {
              type: 'array',
              items: {
                type: 'object',
              },
              description: 'Conversation messages',
            },
            metadata: {
              type: 'object',
              nullable: true,
              description: 'Additional metadata',
            },
          },
        },
        DashboardStats: {
          type: 'object',
          properties: {
            totalCalls: {
              type: 'number',
              description: 'Total number of calls',
            },
            activeCalls: {
              type: 'number',
              description: 'Currently active calls',
            },
            completedCalls: {
              type: 'number',
              description: 'Completed calls',
            },
            totalAgents: {
              type: 'number',
              description: 'Total agent configurations',
            },
            activeAgents: {
              type: 'number',
              description: 'Active agent configurations',
            },
            avgDuration: {
              type: 'string',
              description: 'Average call duration (MM:SS)',
              example: '5:30',
            },
            totalMessages: {
              type: 'number',
              description: 'Total messages exchanged',
            },
          },
        },
        Profile: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
            },
            email: {
              type: 'string',
              format: 'email',
            },
            name: {
              type: 'string',
              nullable: true,
            },
            companyName: {
              type: 'string',
              nullable: true,
            },
            phone: {
              type: 'string',
              nullable: true,
            },
            position: {
              type: 'string',
              nullable: true,
            },
            department: {
              type: 'string',
              nullable: true,
            },
            address: {
              type: 'string',
              nullable: true,
            },
            city: {
              type: 'string',
              nullable: true,
            },
            state: {
              type: 'string',
              nullable: true,
            },
            country: {
              type: 'string',
              nullable: true,
            },
            zipCode: {
              type: 'string',
              nullable: true,
            },
            timezone: {
              type: 'string',
              nullable: true,
            },
            callCredits: {
              type: 'number',
            },
            role: {
              type: 'string',
              enum: ['user', 'admin'],
            },
          },
        },
        StripeCheckoutSession: {
          type: 'object',
          properties: {
            sessionId: {
              type: 'string',
              description: 'Stripe checkout session ID',
            },
            url: {
              type: 'string',
              description: 'Checkout URL to redirect user to',
            },
          },
        },
      },
      responses: {
        UnauthorizedError: {
          description: 'Authentication required',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: 'Unauthorized - Authentication required',
              },
            },
          },
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: 'Resource not found',
              },
            },
          },
        },
        BadRequestError: {
          description: 'Invalid request',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: 'Invalid request parameters',
              },
            },
          },
        },
        InternalServerError: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: 'Internal server error',
              },
            },
          },
        },
      },
    },
    paths: {}, // Will be populated by route files
  },
  apis: [
    './src/app/api/**/*.ts',
    './src/lib/swagger-routes.ts', // Separate file for route definitions
  ],
};

export const swaggerSpec = swaggerJsdoc(options);
