import * as SecureStore from 'expo-secure-store';

const API_BASE_URL = __DEV__
    ? 'http://192.168.1.65:3001'
    : 'https://your-production-api.com';

type EventCallback = (data: any) => void;

interface SSEMessage {
    type: 'location' | 'status';
    data: any;
}

class SSEClient {
    private abortController: AbortController | null = null;
    private listeners: Map<string, EventCallback> = new Map();
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private reconnectDelay = 3000;
    private isConnected = false;
    private serviceRequestId: string | null = null;

    async connect(serviceRequestId: string): Promise<void> {
        this.serviceRequestId = serviceRequestId;
        this.reconnectAttempts = 0;
        await this.establishConnection();
    }

    private async establishConnection(): Promise<void> {
        try {
            const token = await SecureStore.getItemAsync('token');
            if (!token) {
                console.error('No auth token found');
                return;
            }

            this.abortController = new AbortController();

            const url = `${API_BASE_URL}/api/tracking/stream/${this.serviceRequestId}`;

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'text/event-stream',
                    'Cache-Control': 'no-cache',
                },
                signal: this.abortController.signal,
            });

            if (!response.ok) {
                throw new Error(`SSE connection failed: ${response.status}`);
            }

            this.isConnected = true;
            this.reconnectAttempts = 0;
            console.log('SSE connected successfully');

            const reader = response.body?.getReader();
            if (!reader) {
                throw new Error('No response body');
            }

            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();

                if (done) {
                    console.log('SSE stream ended');
                    break;
                }

                buffer += decoder.decode(value, { stream: true });

                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const jsonData = line.slice(6);
                            const parsed = JSON.parse(jsonData) as SSEMessage;
                            this.notifyListeners(parsed);
                        } catch (e) {
                            console.error('Failed to parse SSE data:', e);
                        }
                    }
                }
            }
        } catch (error: any) {
            if (error.name === 'AbortError') {
                console.log('SSE connection aborted');
                return;
            }

            console.error('SSE connection error:', error);
            this.isConnected = false;
            this.attemptReconnect();
        }
    }

    private attemptReconnect(): void {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error('Max reconnect attempts reached');
            this.notifyListeners({
                type: 'status',
                data: { error: 'connection_failed' },
            });
            return;
        }

        this.reconnectAttempts++;
        const delay = this.reconnectDelay * this.reconnectAttempts;

        console.log(`Attempting reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);

        setTimeout(() => {
            if (this.serviceRequestId) {
                this.establishConnection();
            }
        }, delay);
    }

    private notifyListeners(message: SSEMessage): void {
        this.listeners.forEach((callback) => {
            try {
                callback(message);
            } catch (e) {
                console.error('Error in SSE listener:', e);
            }
        });
    }

    addListener(id: string, callback: EventCallback): void {
        this.listeners.set(id, callback);
    }

    removeListener(id: string): void {
        this.listeners.delete(id);
    }

    disconnect(): void {
        console.log('Disconnecting SSE');
        this.isConnected = false;
        this.serviceRequestId = null;

        if (this.abortController) {
            this.abortController.abort();
            this.abortController = null;
        }

        this.listeners.clear();
    }

    getConnectionStatus(): boolean {
        return this.isConnected;
    }
}

export const sseClient = new SSEClient();

export async function fetchTrackingDetails(serviceRequestId: string): Promise<any> {
    const token = await SecureStore.getItemAsync('token');
    if (!token) {
        throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/api/tracking/request/${serviceRequestId}`, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch tracking details: ${response.status}`);
    }

    return response.json();
}
