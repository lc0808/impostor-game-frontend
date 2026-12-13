type Listener = (...args: unknown[]) => void;

/**
 * Socket falso que registra emissões e deixa o teste disparar eventos do servidor.
 */
export class FakeSocket {
  connected = false;
  active = true;
  auth: unknown;
  emitted: { event: string; payload: unknown }[] = [];
  ackResponse: unknown = { ok: true, data: null };
  ackDelayMs = 0;
  private listeners = new Map<string, Listener[]>();
  engineClosed = 0;
  readonly io = {
    on: (event: string, fn: Listener) => this.on(event, fn),
    engine: { close: () => (this.engineClosed += 1) },
  };

  /** Registra um listener. */
  on(event: string, fn: Listener): this {
    this.listeners.set(event, [...(this.listeners.get(event) ?? []), fn]);
    return this;
  }

  /** Remove todos os listeners. */
  removeAllListeners(): this {
    this.listeners.clear();
    return this;
  }

  /** Simula um evento vindo do servidor. */
  fire(event: string, ...args: unknown[]): void {
    (this.listeners.get(event) ?? []).forEach((fn) => fn(...args));
  }

  /** Pede a conexão; ela só se confirma com `open`. */
  connect(): this {
    this.active = true;
    return this;
  }

  /** Simula o servidor aceitando a conexão. */
  open(): this {
    this.connected = true;
    this.fire("connect");
    return this;
  }

  /** Marca como desconectado. */
  disconnect(): this {
    this.connected = false;
    this.active = false;
    return this;
  }

  /** Devolve um emissor com timeout que responde com `ackResponse`. */
  timeout(ms: number) {
    return {
      emitWithAck: (event: string, payload: unknown) => {
        this.emitted.push({ event, payload });
        return new Promise((resolve, reject) => {
          if (this.ackDelayMs > ms) {
            setTimeout(() => reject(new Error("operation has timed out")), ms);
            return;
          }
          setTimeout(() => resolve(this.ackResponse), this.ackDelayMs);
        });
      },
    };
  }
}
