// WebSocket Disconnect Handler
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { generateCorrelationId } from '../../../shared/src/utils';

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  const correlationId = generateCorrelationId();
  const connectionId = event.requestContext.connectionId;
  
  try {
    console.log(`WebSocket connection closed: ${connectionId}`, { correlationId });
    
    // WebSocket disconnection logic will be implemented in task 6
    
    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Disconnected', correlationId })
    };
  } catch (error) {
    console.error('WebSocket disconnection error:', error, { correlationId });
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Disconnection failed', correlationId })
    };
  }
};