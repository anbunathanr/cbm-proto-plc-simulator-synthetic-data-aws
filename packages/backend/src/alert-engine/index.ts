// Alert Engine Lambda functions
import { APIGatewayProxyEvent, APIGatewayProxyResult, EventBridgeEvent } from 'aws-lambda';
import { generateCorrelationId, createSuccessResponse, createErrorResponse } from '../../../shared/src/utils';

export const handler = async (
  event: APIGatewayProxyEvent | EventBridgeEvent<string, any>
): Promise<APIGatewayProxyResult | void> => {
  const correlationId = generateCorrelationId();
  
  try {
    // Check if this is an EventBridge event
    if ('source' in event) {
      // Handle EventBridge telemetry events
      console.log('Processing telemetry event:', JSON.stringify(event, null, 2));
      // Alert processing logic will be implemented in task 7
      return;
    }
    
    // Handle API Gateway requests
    const apiEvent = event as APIGatewayProxyEvent;
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
      },
      body: JSON.stringify(createSuccessResponse({ message: 'Alert engine service ready' }, correlationId))
    };
  } catch (error) {
    if ('source' in event) {
      console.error('Error processing telemetry event:', error);
      return;
    }
    
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify(createErrorResponse(error as Error, correlationId))
    };
  }
};