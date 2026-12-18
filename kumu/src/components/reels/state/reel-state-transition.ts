export class ReelStateTransition {
  protected fromName: string;
  protected eventName: string;
  protected toName: string;

  constructor(from: string, event: string, to: string) {
    this.fromName = from;
    this.eventName = event;
    this.toName = to;
  }

  public get from(): string {
    return this.fromName;
  }

  public get event(): string {
    return this.eventName;
  }

  public get to(): string {
    return this.toName;
  }
}
