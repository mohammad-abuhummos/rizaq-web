import * as signalR from '@microsoft/signalr';

/**
 * Creates a SignalR connection for real-time chat functionality
 * @param hubUrl - The SignalR hub URL (e.g., '/chatHub')
 * @param accessToken - Optional access token for authentication
 * @returns SignalR HubConnection instance
 */
export function createSignalRConnection(hubUrl: string, accessToken?: string) {
    console.log('🔌 [Socket] Creating SignalR connection...', {
        hubUrl,
        hasToken: !!accessToken
    });
    
    const options: signalR.IHttpConnectionOptions = {};
    
    if (accessToken) {
        options.accessTokenFactory = () => accessToken;
    }

    const connection = new signalR.HubConnectionBuilder()
        .withUrl(hubUrl, options)
        .withAutomaticReconnect()
        .build();

    console.log('✅ [Socket] SignalR connection created', {
        hubUrl,
        state: connection.state
    });

    return connection;
}

/**
 * Starts a SignalR connection with error handling
 * @param connection - The SignalR HubConnection instance
 */
export async function startConnection(connection: signalR.HubConnection): Promise<void> {
    try {
        console.log('🚀 [Socket] Starting SignalR connection...', {
            state: connection.state,
            hubUrl: (connection as any).connection?.url || 'unknown'
        });
        await connection.start();
        console.log('✅ [Socket] SignalR connection established', {
            state: connection.state,
            connectionId: (connection as any).connectionId
        });
    } catch (error: any) {
        console.error('❌ [Socket] Error starting SignalR connection:', {
            error: error.message || error,
            stack: error.stack,
            state: connection.state
        });
        throw error;
    }
}

/**
 * Stops a SignalR connection
 * @param connection - The SignalR HubConnection instance
 */
export async function stopConnection(connection: signalR.HubConnection): Promise<void> {
    try {
        console.log('🔌 [Socket] Stopping SignalR connection...', {
            state: connection.state
        });
        await connection.stop();
        console.log('✅ [Socket] SignalR connection stopped successfully');
    } catch (error: any) {
        console.error('❌ [Socket] Error stopping SignalR connection:', {
            error: error.message || error,
            stack: error.stack,
            state: connection.state
        });
    }
}

