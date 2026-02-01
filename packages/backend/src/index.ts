// Backend entry point - individual Lambda function exports
export { handler as authHandler } from './auth';
export { handler as simulatorHandler } from './simulator';
export { handler as alertEngineHandler } from './alert-engine';
export { handler as qmsHandler } from './qms';
export { handler as bedrockAssistHandler } from './bedrock-assist';
export { handler as wsConnectHandler } from './websocket/connect';
export { handler as wsDisconnectHandler } from './websocket/disconnect';